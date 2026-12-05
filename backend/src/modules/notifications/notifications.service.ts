import { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { NotificationDoc, NotificationRelatedEntity, NotificationType } from "../../db/models";
import { getActiveTermId } from "../../lib/academic";
import { notFound } from "../../lib/errors";
import { parseObjectId } from "../../lib/http";
import { io } from "../../ws/socket";
import { type NotificationDto, toNotificationDto } from "./notifications.mapper";
import { filterUsersByNotificationPref, type NotificationPrefKey } from "./notifications.prefs";

const DEFAULT_LIST_LIMIT = 30;
const CRITICAL_WEEK_THRESHOLD = 4;

export interface NotificationListResult {
  items: NotificationDto[];
  unreadCount: number;
}

export interface CreateNotificationInput {
  userIds: string[];
  prefKey?: NotificationPrefKey;
  type: NotificationType;
  title: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
  relatedEntity?: NotificationRelatedEntity;
}

export interface NotifyEnrolledInput extends Omit<CreateNotificationInput, "userIds"> {
  courseUnitId: ObjectId;
  classScope: string;
  excludeUserId?: string;
}

export async function listMyNotifications(
  userId: string,
  limit = DEFAULT_LIST_LIMIT
): Promise<NotificationListResult> {
  const c = getCollections();
  const safeLimit = Math.min(Math.max(1, limit), 100);

  const [docs, unreadCount] = await Promise.all([
    c.notifications.find({ userId }).sort({ createdAt: -1 }).limit(safeLimit).toArray(),
    c.notifications.countDocuments({ userId, isRead: false }),
  ]);

  return {
    items: docs.map(toNotificationDto),
    unreadCount,
  };
}

export async function markNotificationRead(userId: string, id: string): Promise<NotificationDto> {
  const objectId = parseObjectId(id);
  if (!objectId) throw notFound("Notificação não encontrada.");

  const now = new Date();
  const updated = await getCollections().notifications.findOneAndUpdate(
    { _id: objectId, userId },
    { $set: { isRead: true, readAt: now } },
    { returnDocument: "after" }
  );
  if (!updated) throw notFound("Notificação não encontrada.");

  return toNotificationDto(updated);
}

export async function markAllNotificationsRead(userId: string): Promise<{ updatedCount: number }> {
  const now = new Date();
  const result = await getCollections().notifications.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true, readAt: now } }
  );

  return { updatedCount: result.modifiedCount };
}

/** Cria notificações para os destinatários elegíveis e emite em tempo real via Socket.IO. */
export async function notifyUsers(input: CreateNotificationInput): Promise<void> {
  const uniqueIds = Array.from(new Set(input.userIds.filter(Boolean)));
  if (uniqueIds.length === 0) return;

  const recipients = input.prefKey
    ? await filterUsersByNotificationPref(uniqueIds, input.prefKey)
    : uniqueIds;
  if (recipients.length === 0) return;

  const now = new Date();
  const docs: NotificationDoc[] = recipients.map((userId) => ({
    _id: new ObjectId(),
    userId,
    type: input.type,
    title: input.title,
    body: input.body,
    ...(input.actionLabel ? { actionLabel: input.actionLabel } : {}),
    ...(input.actionUrl ? { actionUrl: input.actionUrl } : {}),
    ...(input.relatedEntity ? { relatedEntity: input.relatedEntity } : {}),
    isRead: false,
    createdAt: now,
  }));

  await getCollections().notifications.insertMany(docs);

  for (const doc of docs) {
    io.to(`user:${doc.userId}`).emit("notification:new", toNotificationDto(doc));
  }
}

/** Encontra os alunos inscritos numa UC e turma (ou todas as turmas) no semestre ativo. */
export async function findEnrolledUserIds(
  courseUnitId: ObjectId,
  classScope: string,
  excludeUserId?: string
): Promise<string[]> {
  const termId = await getActiveTermId();
  const filter: Record<string, unknown> = { courseUnitId, academicTermId: termId };
  if (classScope !== "all") {
    filter.className = classScope;
  }

  const enrollments = await getCollections()
    .enrollments.find(filter, { projection: { userId: 1 } })
    .toArray();

  return Array.from(
    new Set(enrollments.map((item) => item.userId).filter((id) => id !== excludeUserId))
  );
}

/** Notifica os alunos inscritos numa UC e turma, ignorando o autor da ação. */
export async function notifyEnrolledUsers(input: NotifyEnrolledInput): Promise<void> {
  const userIds = await findEnrolledUserIds(
    input.courseUnitId,
    input.classScope,
    input.excludeUserId
  );
  await notifyUsers({ ...input, userIds });
}

/** Verifica se algum aluno atingiu semana sobrecarregada (>= 4 avaliações) e avisa sem duplicar. */
export async function checkAndNotifyCriticalWeek(
  courseUnitId: ObjectId,
  classScope: string,
  weekNumber: number
): Promise<void> {
  const userIds = await findEnrolledUserIds(courseUnitId, classScope);
  const eligibleIds = await filterUsersByNotificationPref(userIds, "heavyWeeks");
  if (eligibleIds.length === 0) return;

  const c = getCollections();
  const termId = await getActiveTermId();
  const weekKey = `${termId.toHexString()}:w${weekNumber}`;

  for (const userId of eligibleIds) {
    const alreadyAlerted = await c.notifications.findOne({
      userId,
      type: "critical_week",
      "relatedEntity.id": weekKey,
    });
    if (alreadyAlerted) continue;

    const enrollments = await c.enrollments.find({ userId, academicTermId: termId }).toArray();
    if (enrollments.length === 0) continue;

    const count = await c.assessments.countDocuments({
      academicTermId: termId,
      weekNumber,
      $or: enrollments.map((e) => ({
        courseUnitId: e.courseUnitId,
        classScope: { $in: ["all", e.className] },
      })),
    });

    if (count >= CRITICAL_WEEK_THRESHOLD) {
      await notifyUsers({
        userIds: [userId],
        type: "critical_week",
        title: `Semana ${weekNumber} sobrecarregada: ${count} avaliações`,
        body: `Tens ${count} avaliações marcadas na semana ${weekNumber}. Consulta a carga do semestre para te organizares.`,
        actionLabel: "Ver carga",
        actionUrl: "/avaliacoes",
        relatedEntity: { kind: "assessment", id: weekKey },
      });
    }
  }
}

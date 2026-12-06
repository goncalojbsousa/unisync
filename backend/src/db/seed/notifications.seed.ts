import { ObjectId } from "mongodb";
import { getCollections } from "../collections";
import type { NotificationDoc } from "../models";

const SEED_NOTIFICATION_EMAILS = ["aluno@ipvc.pt", "delegado@ipvc.pt", "admin@ipvc.pt"] as const;

// Cria notificações iniciais (não lidas + lidas) e preferências padrão para as contas principais
export async function seedNotifications(
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const c = getCollections();
  let insertedTotal = 0;

  for (const email of SEED_NOTIFICATION_EMAILS) {
    const userId = userIdByEmail.get(email);
    if (!userId) continue;

    await c.notificationPreferences.updateOne(
      { userId },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          userId,
          newAssessments: true,
          classVotes: true,
          heavyWeeks: true,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    const existingCount = await c.notifications.countDocuments({ userId });
    if (existingCount > 0) continue;

    const docs: NotificationDoc[] = [
      {
        _id: new ObjectId(),
        userId,
        type: "proposal_opened",
        title: "Nova votação aberta em MD",
        body: "A turma está a votar mover o teste escrito de MD da semana 9 para a semana 10.",
        actionLabel: "Ver proposta",
        actionUrl: "/avaliacoes",
        isRead: false,
        createdAt: new Date(now.getTime() - 18 * 60_000),
      },
      {
        _id: new ObjectId(),
        userId,
        type: "critical_week",
        title: "Semana 9 sobrecarregada: 4 avaliações",
        body: "AM, AED, ASC e MD concentram-se entre 10 e 14 de novembro. Consulta a carga do semestre.",
        actionLabel: "Ver carga",
        actionUrl: "/avaliacoes",
        isRead: false,
        createdAt: new Date(now.getTime() - 3 * 3_600_000),
      },
      {
        _id: new ObjectId(),
        userId,
        type: "assessment_contested",
        title: "Data de PI contestada",
        body: "Um colega reportou uma possível alteração de hora no teste prático de PI.",
        actionLabel: "Ver calendário",
        actionUrl: "/",
        isRead: false,
        createdAt: new Date(now.getTime() - 5 * 3_600_000),
      },
      {
        _id: new ObjectId(),
        userId,
        type: "assessment_official",
        title: "Data de AM confirmada como oficial",
        body: "O docente confirmou oficialmente o teste escrito de AM para 10 de novembro às 10:00.",
        actionLabel: "Ver calendário",
        actionUrl: "/",
        isRead: true,
        readAt: new Date(now.getTime() - 20 * 3_600_000),
        createdAt: new Date(now.getTime() - 24 * 3_600_000),
      },
      {
        _id: new ObjectId(),
        userId,
        type: "election_closed",
        title: "Eleição do delegado encerrada",
        body: "Delegada Teste foi eleita representante do 1.º ano de Engenharia Informática.",
        actionLabel: "Ver turma",
        actionUrl: "/turma",
        isRead: true,
        readAt: new Date(now.getTime() - 72 * 3_600_000),
        createdAt: new Date(now.getTime() - 96 * 3_600_000),
      },
    ];

    await c.notifications.insertMany(docs);
    insertedTotal += docs.length;
  }

  if (insertedTotal > 0) {
    console.log(`[seed] ${insertedTotal} notificações iniciais criadas.`);
  }
}

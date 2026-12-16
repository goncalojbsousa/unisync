import { getSemesterWeekStartDate } from "@unisync/shared/semester";
import { ObjectId } from "mongodb";
import { getCollections } from "../collections";
import type { NotificationDoc } from "../models";
import { ELECTION_CLOSED_AT } from "./elections.seed";

const SEED_NOTIFICATION_EMAILS = ["aluno@ipvc.pt", "delegado@ipvc.pt", "admin@ipvc.pt"] as const;

// Semana com quatro avaliações de exemplo do 1.º ano
const CRITICAL_WEEK = 15;

type SampleNotification = Omit<NotificationDoc, "_id" | "userId">;

// Notificações que correspondem às propostas, avaliações e eleição de exemplo
async function buildSampleNotifications(
  termId: ObjectId,
  now: Date
): Promise<SampleNotification[]> {
  const c = getCollections();
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000);
  const proposals = await c.proposals.find({ academicTermId: termId }).toArray();
  const open = proposals.find((item) => item.status === "open");
  const approved = proposals.find((item) => item.status === "approved");
  const samples: SampleNotification[] = [];

  if (open) {
    samples.push({
      type: "proposal_opened",
      title: "Nova votação aberta em MD",
      body: "A turma está a votar mover o 2.º teste escrito de MD da semana 15 para a semana 16.",
      actionLabel: "Ver proposta",
      actionUrl: "/avaliacoes",
      relatedEntity: { kind: "proposal", id: open._id.toHexString() },
      isRead: false,
      createdAt: open.createdAt,
    });
  }
  if (approved) {
    samples.push({
      type: "proposal_closed",
      title: `Votação encerrada: ${approved.title}`,
      body: "A proposta foi aprovada pela turma.",
      actionLabel: "Ver resultado",
      actionUrl: "/avaliacoes",
      relatedEntity: { kind: "proposal", id: approved._id.toHexString() },
      isRead: false,
      createdAt: approved.deadlineAt,
    });
  }
  if (now < new Date(getSemesterWeekStartDate(CRITICAL_WEEK))) {
    samples.push({
      type: "critical_week",
      title: `Semana ${CRITICAL_WEEK} sobrecarregada: 4 avaliações`,
      body: "AM, AED, ASC e MD concentram-se entre 5 e 8 de janeiro. Consulta a carga do semestre.",
      actionLabel: "Ver carga",
      actionUrl: "/avaliacoes",
      // a mesma chave que a API usa, para este aviso não se repetir
      relatedEntity: { kind: "assessment", id: `${termId.toHexString()}:w${CRITICAL_WEEK}` },
      isRead: true,
      readAt: hoursAgo(40),
      createdAt: hoursAgo(48),
    });
  }
  samples.push(
    {
      type: "assessment_contested",
      title: "Data de ALGA contestada",
      body: "Um colega reportou uma possível alteração de hora no 2.º teste escrito de ALGA.",
      actionLabel: "Ver calendário",
      actionUrl: "/",
      isRead: false,
      createdAt: hoursAgo(5),
    },
    {
      type: "assessment_official",
      title: "Data de AM confirmada como oficial",
      body: "O docente confirmou oficialmente o 2.º teste escrito de AM para 5 de janeiro às 10:00.",
      actionLabel: "Ver calendário",
      actionUrl: "/",
      isRead: true,
      readAt: hoursAgo(68),
      createdAt: hoursAgo(72),
    },
    {
      type: "election_closed",
      title: "Eleição do delegado encerrada",
      body: "Delegada Teste foi eleita representante do 1.º ano de Engenharia Informática.",
      actionLabel: "Ver turma",
      actionUrl: "/turma",
      isRead: true,
      readAt: ELECTION_CLOSED_AT,
      createdAt: ELECTION_CLOSED_AT,
    }
  );
  return samples;
}

// Cria notificações iniciais (não lidas + lidas) e preferências padrão para as contas principais
export async function seedNotifications(
  termId: ObjectId,
  userIdByEmail: Map<string, string>,
  now: Date
): Promise<void> {
  const c = getCollections();
  const samples = await buildSampleNotifications(termId, now);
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

    const docs = samples
      // quem abriu a votação não recebe o aviso de que ela abriu
      .filter((sample) => !(sample.type === "proposal_opened" && email === "delegado@ipvc.pt"))
      .map((sample) => ({ ...sample, _id: new ObjectId(), userId }));
    await c.notifications.insertMany(docs);
    insertedTotal += docs.length;
  }

  if (insertedTotal > 0) {
    console.log(`[seed] ${insertedTotal} notificações iniciais criadas.`);
  }
}

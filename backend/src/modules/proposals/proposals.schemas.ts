import { t } from "elysia";
import { DATE_PATTERN, OPTIONAL_TIME_PATTERN, TIME_PATTERN } from "../../lib/date";

export const createProposalBodySchema = t.Object({
  assessmentId: t.String({ minLength: 1 }),
  title: t.Optional(t.String()),
  justification: t.String({ minLength: 1 }),
  proposedDate: t.String({ pattern: DATE_PATTERN }),
  proposedTime: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
  deadlineDate: t.String({ pattern: DATE_PATTERN }),
  deadlineTime: t.String({ pattern: TIME_PATTERN }),
  quorumPercent: t.Optional(t.Number({ minimum: 10, maximum: 100 })),
});

export const voteProposalBodySchema = t.Object({
  choice: t.Union([t.Literal("for"), t.Literal("against"), t.Literal("abstain")]),
});

export const decideProposalBodySchema = t.Object({
  approved: t.Boolean(),
  note: t.Optional(t.String()),
});

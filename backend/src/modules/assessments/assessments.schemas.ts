import { t } from "elysia";
import { DATE_PATTERN, OPTIONAL_TIME_PATTERN } from "../../lib/date";

export const assessmentTypeSchema = t.Union([
  t.Literal("Teste escrito"),
  t.Literal("Teste prático"),
  t.Literal("Mini-teste"),
  t.Literal("Entrega de projeto"),
  t.Literal("Apresentação"),
  t.Literal("Exame"),
]);

export const assessmentStatusSchema = t.Union([
  t.Literal("official"),
  t.Literal("confirmed"),
  t.Literal("pending"),
  t.Literal("contested"),
]);

export const sourceKindSchema = t.Union([
  t.Literal("moodle"),
  t.Literal("photo"),
  t.Literal("class"),
]);

export const createAssessmentBodySchema = t.Object({
  unitId: t.String({ minLength: 3 }),
  type: assessmentTypeSchema,
  title: t.Optional(t.String()),
  classScope: t.String({ minLength: 1 }),
  date: t.String({ pattern: DATE_PATTERN }),
  time: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
  weight: t.Number({ minimum: 1, maximum: 100 }),
  sourceKind: sourceKindSchema,
  sourceValue: t.String({ minLength: 1 }),
});

export const updateAssessmentBodySchema = t.Object({
  type: t.Optional(assessmentTypeSchema),
  title: t.Optional(t.String()),
  classScope: t.Optional(t.String({ minLength: 1 })),
  date: t.Optional(t.String({ pattern: DATE_PATTERN })),
  time: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
  weight: t.Optional(t.Number({ minimum: 1, maximum: 100 })),
  status: t.Optional(assessmentStatusSchema),
});

export const contestAssessmentBodySchema = t.Optional(
  t.Object({
    reason: t.Optional(t.String()),
  })
);

export const officialAssessmentBodySchema = t.Optional(
  t.Object({
    date: t.Optional(t.String({ pattern: DATE_PATTERN })),
    time: t.Optional(t.String({ pattern: OPTIONAL_TIME_PATTERN })),
  })
);

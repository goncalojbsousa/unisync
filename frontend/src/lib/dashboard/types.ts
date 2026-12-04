export type WeekLoadLevel = "low" | "medium" | "high";

export interface PreviewWeek {
  week: number;
  count: number;
  level: WeekLoadLevel;
}

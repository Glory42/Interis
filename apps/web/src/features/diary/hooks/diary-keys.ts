import { localizedKey } from "@/features/locale/query-key";

export const diaryKeys = {
  all: ["diary"] as const,
  myLogs: () => localizedKey("diary", "my-logs"),
  // The owner-only note and tags of one log.
  privateFields: (kind: "film" | "tv", logId: string) =>
    localizedKey("diary", "private", kind, logId),
};

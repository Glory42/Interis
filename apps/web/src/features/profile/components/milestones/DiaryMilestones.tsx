import { useTranslation } from "react-i18next";
import { Ticket } from "lucide-react";
import type { DiaryItem } from "@/features/profile/api";
import { formatNumber } from "@/lib/format-locale";
import { toDiaryMilestones } from "./diary-milestones";

type DiaryMilestonesProps = {
  items: DiaryItem[];
  totalLogs: number;
};

// The earned diary milestones, shown as a little marquee strip above the diary months.
export const DiaryMilestones = ({ items, totalLogs }: DiaryMilestonesProps) => {
  const { t } = useTranslation();
  const milestones = toDiaryMilestones(
    items.map((item) => item.watchedDate),
    totalLogs,
  );

  if (milestones.length === 0) {
    return null;
  }

  return (
    <section aria-label={t("profile.diary.milestones.aria")} className="mb-4">
      <div className="slate mono-meta uppercase">
        <span>{t("profile.diary.milestones.marquee")}</span>
        <span>{t("profile.diary.milestones.earned", { formatted: formatNumber(milestones.length) })}</span>
      </div>
      <ul className="flex flex-wrap gap-2 rounded-b-[3px] border border-t-0 border-[color:var(--line)] p-3">
        {milestones.map((milestone) => (
          <li
            key={milestone.id}
            className="flex items-center gap-2 rounded-[3px] border border-[color:var(--line)] px-2.5 py-1.5"
          >
            <Ticket aria-hidden className="size-3.5 shrink-0 text-[color:var(--film)]" />
            <span>
              <span className="kicker block text-[9px] text-primary">{milestone.label}</span>
              <span className="body-s text-muted-foreground">{milestone.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

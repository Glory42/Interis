import { Ticket } from "lucide-react";
import type { DiaryItem } from "@/features/profile/api";
import { toDiaryMilestones } from "./diary-milestones";

type DiaryMilestonesProps = {
  items: DiaryItem[];
  totalLogs: number;
};

// The earned diary milestones, shown as a little marquee strip above the diary months.
export const DiaryMilestones = ({ items, totalLogs }: DiaryMilestonesProps) => {
  const milestones = toDiaryMilestones(
    items.map((item) => item.watchedDate),
    totalLogs,
  );

  if (milestones.length === 0) {
    return null;
  }

  return (
    <section aria-label="Diary milestones" className="mb-4">
      <div className="slate mono-meta uppercase">
        <span>Marquee</span>
        <span>{milestones.length === 1 ? "1 earned" : `${milestones.length} earned`}</span>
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

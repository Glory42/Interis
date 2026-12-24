import { Globe, Layers, Lock, TrendingUp } from "lucide-react";
import { AnimatedToggleTabs } from "@/features/lists/components/AnimatedToggleTabs";
import { LIST_DESCRIPTION_MAX_LENGTH, LIST_TITLE_MAX_LENGTH } from "@/types/api";

type ListMetadataFieldsProps = {
  title: string;
  onTitleChange: (value: string) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  isPublic: boolean;
  onIsPublicChange: (value: boolean) => void;
  isRanked: boolean;
  onIsRankedChange: (value: boolean) => void;
};

const visibilityOptions = [
  { value: "public", label: "Public", icon: Globe },
  { value: "private", label: "Private", icon: Lock },
] as const;

const rankingOptions = [
  { value: "ranked", label: "Ranked", icon: TrendingUp },
  { value: "unranked", label: "Unranked", icon: Layers },
] as const;

export const ListMetadataFields = ({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  isPublic,
  onIsPublicChange,
  isRanked,
  onIsRankedChange,
}: ListMetadataFieldsProps) => {
  return (
    <div className="mb-7 grid grid-cols-1 gap-x-7 gap-y-[18px] md:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-[17px]">
        <div>
          <label
            htmlFor="list-title"
            className="mb-1.5 block font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase"
          >
            Title
          </label>
          <input
            id="list-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value.slice(0, LIST_TITLE_MAX_LENGTH))}
            placeholder="Give your list a name..."
            className="w-full rounded-[2px] border border-[color:var(--line)] bg-card/15 px-3 py-2 font-display text-[22px] leading-[1.15] font-bold tracking-[-0.01em] text-foreground transition-colors placeholder:text-[color:var(--faint)] hover:border-[color:var(--line-strong)] focus:border-primary/60 focus:bg-card/25 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
          <div className="min-w-0">
            <p className="mb-1.5 font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase">
              Visibility
            </p>
            <AnimatedToggleTabs
              ariaLabel="Visibility"
              options={visibilityOptions}
              value={isPublic ? "public" : "private"}
              onChange={(value) => onIsPublicChange(value === "public")}
            />
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase">
              Ranking
            </p>
            <AnimatedToggleTabs
              ariaLabel="Ranking"
              options={rankingOptions}
              value={isRanked ? "ranked" : "unranked"}
              onChange={(value) => onIsRankedChange(value === "ranked")}
            />
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <label
          htmlFor="list-description"
          className="mb-1.5 block font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase"
        >
          List description{" "}
          <span className="font-medium tracking-[0.08em] text-[color:var(--faint)] opacity-80">
            (optional)
          </span>
        </label>
        <textarea
          id="list-description"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value.slice(0, LIST_DESCRIPTION_MAX_LENGTH))}
          placeholder="What's this list about?"
          rows={4}
          className="block min-h-[98px] w-full resize-y rounded-[2px] border border-[color:var(--line)] bg-card/15 px-3 py-2.5 text-[13px] leading-[1.5] text-foreground transition-colors placeholder:text-[color:var(--faint)] hover:border-[color:var(--line-strong)] focus:border-primary/60 focus:bg-card/25 focus:outline-none"
        />
        <p className="mt-1.5 text-[11px] leading-[1.4] text-[color:var(--faint)]">
          Shown at the top of the list. Each title has its own description below.
        </p>
        <p className="mt-1.5 text-right font-mono text-[9px] tracking-[0.04em] text-[color:var(--faint)]">
          {description.length}/{LIST_DESCRIPTION_MAX_LENGTH}
        </p>
      </div>
    </div>
  );
};

import { useTranslation } from "react-i18next";
import { Globe, Layers, Lock, TrendingUp } from "lucide-react";
import { AnimatedToggleTabs } from "@/features/lists/components/AnimatedToggleTabs";
import { formatNumber } from "@/lib/format-locale";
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
  const { t } = useTranslation();
  const visibilityOptions = [
    { value: "public", label: t("lists.form.public"), icon: Globe },
    { value: "private", label: t("lists.form.private"), icon: Lock },
  ] as const;

  const rankingOptions = [
    { value: "ranked", label: t("lists.form.ranked"), icon: TrendingUp },
    { value: "unranked", label: t("lists.form.unranked"), icon: Layers },
  ] as const;

  return (
    <div className="mb-7 grid grid-cols-1 gap-x-7 gap-y-[18px] md:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-[17px]">
        <div>
          <label
            htmlFor="list-title"
            className="mb-1.5 block font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase"
          >
            {t("lists.form.titleLabel")}
          </label>
          <input
            id="list-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value.slice(0, LIST_TITLE_MAX_LENGTH))}
            placeholder={t("lists.form.titlePlaceholder")}
            className="w-full rounded-[2px] border border-[color:var(--line)] bg-card/15 px-3 py-2 font-display text-[22px] leading-[1.15] font-bold tracking-[-0.01em] text-foreground transition-colors placeholder:text-[color:var(--faint)] hover:border-[color:var(--line-strong)] focus:border-primary/60 focus:bg-card/25 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
          <div className="min-w-0">
            <p className="mb-1.5 font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase">
              {t("lists.form.visibilityLabel")}
            </p>
            <AnimatedToggleTabs
              ariaLabel={t("lists.form.visibilityAria")}
              options={visibilityOptions}
              value={isPublic ? "public" : "private"}
              onChange={(value) => onIsPublicChange(value === "public")}
            />
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase">
              {t("lists.form.rankingLabel")}
            </p>
            <AnimatedToggleTabs
              ariaLabel={t("lists.form.rankingAria")}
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
          {t("lists.form.listDescriptionLabel")}{" "}
          <span className="font-medium tracking-[0.08em] text-[color:var(--faint)] opacity-80">
            {t("lists.form.optional")}
          </span>
        </label>
        <textarea
          id="list-description"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value.slice(0, LIST_DESCRIPTION_MAX_LENGTH))}
          placeholder={t("lists.form.descriptionPlaceholder")}
          rows={4}
          className="block min-h-[98px] w-full resize-y rounded-[2px] border border-[color:var(--line)] bg-card/15 px-3 py-2.5 text-[13px] leading-[1.5] text-foreground transition-colors placeholder:text-[color:var(--faint)] hover:border-[color:var(--line-strong)] focus:border-primary/60 focus:bg-card/25 focus:outline-none"
        />
        <p className="mt-1.5 text-[11px] leading-[1.4] text-[color:var(--faint)]">
          {t("lists.form.descriptionHelper")}
        </p>
        <p className="mt-1.5 text-right font-mono text-[9px] tracking-[0.04em] text-[color:var(--faint)]">
          {formatNumber(description.length)}/{formatNumber(LIST_DESCRIPTION_MAX_LENGTH)}
        </p>
      </div>
    </div>
  );
};

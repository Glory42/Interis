import { useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format-locale";
import { LIST_NOTE_MAX_LENGTH } from "@/types/api";

type ListEntryNoteFieldProps = {
  id: string;
  value: string;
  title: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

// The per-title description, styled like the italic note on the finished list.
export const ListEntryNoteField = ({ id, value, title, onChange, onBlur }: ListEntryNoteFieldProps) => {
  const { t } = useTranslation();
  return (
    <div className="mt-2.5">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="font-mono text-[8px] font-semibold tracking-[0.13em] text-[color:var(--faint)] uppercase"
        >
          {t("lists.entryNote.label")}{" "}
          <span className="font-normal tracking-[0.06em]">{t("lists.entryNote.optional")}</span>
        </label>
        <span className="font-mono text-[8px] tracking-[0.04em] text-[color:var(--faint)]">
          {formatNumber(value.length)}/{formatNumber(LIST_NOTE_MAX_LENGTH)}
        </span>
      </div>
      <textarea
        id={id}
        aria-label={t("lists.entryNote.inputAria", { title })}
        value={value}
        maxLength={LIST_NOTE_MAX_LENGTH}
        rows={2}
        placeholder={t("lists.entryNote.placeholder")}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className="user-text block min-h-[46px] w-full resize-y rounded-t-[2px] border border-transparent border-b border-dashed border-[color:var(--line-strong)] bg-card/15 px-2 py-1.5 font-serif text-[15px] leading-[1.3] text-foreground italic transition-colors placeholder:text-[color:var(--faint)] hover:border-b-primary hover:bg-card/25 focus:border-primary focus:border-solid focus:bg-card/30 focus:outline-none sm:text-base"
      />
    </div>
  );
};

import { useState, type InputHTMLAttributes } from "react";
import { useTranslation } from "react-i18next";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/password";
import { cn } from "@/lib/utils";

type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "prefix"> & {
  id: string;
  label: string;
  onValueChange: (value: string) => void;
  isPassword?: boolean;
  // Fixed text shown inside the field before the value, e.g. "/profile/".
  prefix?: string;
  error?: string | null;
};

export const fieldInput =
  "w-full rounded-[3px] border border-transparent bg-[color-mix(in_srgb,var(--surface)_58%,var(--background))] px-3 py-2.5 text-[13px] text-foreground transition-colors placeholder:text-[color:var(--faint)] hover:bg-[color-mix(in_srgb,var(--surface)_68%,var(--background))] focus:border-[color:color-mix(in_srgb,var(--primary)_55%,transparent)] focus:bg-[color-mix(in_srgb,var(--surface)_68%,var(--background))] focus:outline-none";

// A labelled input; password fields get a SHOW toggle instead of a confirm field.
export const FormField = ({ id, label, onValueChange, isPassword = false, prefix, error, className, ...props }: FormFieldProps) => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const normalizedLabel = label.toLowerCase();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs text-muted-foreground">{prefix}</span>
        ) : null}
        <input
          id={id}
          {...props}
          type={isPassword && !isVisible ? "password" : props.type ?? "text"}
          onChange={(event) => onValueChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(fieldInput, isPassword && "pr-14", prefix && "pl-[4.6rem]", error && "border-[color:var(--danger)]")}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={
              isVisible
                ? t("auth.fields.hideAria", { label: normalizedLabel })
                : t("auth.fields.showAria", { label: normalizedLabel })
            }
            className="absolute top-1/2 right-3 -translate-y-1/2 font-mono text-[9px] tracking-[0.08em] text-muted-foreground uppercase hover:text-foreground"
          >
            {isVisible ? t("auth.fields.hide") : t("auth.fields.show")}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-[color:var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
};

// Eight ticks fill up to the minimum length, like a reel counting in.
export const PasswordLengthHint = ({ length }: { length: number }) => {
  const { t } = useTranslation();
  const remaining = PASSWORD_MIN - length;
  return (
    <p className="mt-1.5 flex items-center gap-2 font-mono text-[9px] text-muted-foreground">
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: PASSWORD_MIN }, (_, index) => (
          <i key={index} className={cn("block h-1.5 w-2.5 rounded-[1px]", index < length ? "bg-primary" : "bg-foreground/15")} />
        ))}
      </span>
      {remaining > 0
        ? t("auth.fields.lengthRemaining", {
            length,
            max: PASSWORD_MAX,
            remaining,
          })
        : t("auth.fields.lengthOk", { length, max: PASSWORD_MAX })}
    </p>
  );
};

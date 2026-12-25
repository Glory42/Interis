import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";

type DesktopSearchButtonProps = {
  isSearchDialogOpen: boolean;
  onOpen: () => void;
};

export const DesktopSearchButton = ({
  isSearchDialogOpen,
  onOpen,
}: DesktopSearchButtonProps) => {
  const { t } = useTranslation();

  return (
    <div className="relative hidden w-40 min-w-20 shrink items-center sm:flex">
      <Search className="pointer-events-none relative z-10 ml-3 -mr-6 h-3 w-3 text-muted-foreground/70" />
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={isSearchDialogOpen}
        aria-label={t("nav.search.openGlobalAria")}
        className="surface-card flex w-full min-w-0 cursor-pointer items-center py-1.5 pr-3 pl-8 text-left font-mono text-[11px] text-foreground/80 transition-colors hover:border-[color:var(--surface-card-border-hover)] focus:border-[color:var(--surface-card-border-hover)] focus:outline-none"
      >
        <span className="truncate text-muted-foreground">{t("nav.search.placeholder")}</span>
      </button>
    </div>
  );
};

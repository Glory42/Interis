import { useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

type UserAvatarProps = {
  avatarUrl: string | null;
  username: string;
  initial: string;
  className?: string;
  style?: CSSProperties;
  shape?: "square" | "circle";
};

export const UserAvatar = ({
  avatarUrl,
  username,
  initial,
  className,
  style,
  shape = "circle",
}: UserAvatarProps) => {
  const { t } = useTranslation();
  const [isFailed, setIsFailed] = useState(false);
  const shouldShowImage = Boolean(avatarUrl && !isFailed);

  const baseClassName =
    className ?? "flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden border";

  return (
    <div
      className={cn(baseClassName, shape === "circle" && "rounded-full")}
      style={style}
    >
      {shouldShowImage ? (
        <img
          src={avatarUrl ?? undefined}
          alt={t("media.avatarAlt", { username })}
          className="h-full w-full object-cover"
          onError={() => {
            setIsFailed(true);
          }}
        />
      ) : (
        <span
          className="text-xs font-bold"
          style={{ fontFamily: "var(--theme-display-font)" }}
        >
          {initial}
        </span>
      )}
    </div>
  );
};

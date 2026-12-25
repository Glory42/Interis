import { useTranslation } from "react-i18next";
import { LineRowsSkeleton, LoadingRegion } from "@/components/ui/PageSkeletons";
import { Switch } from "@/components/ui/switch";
import type { PushCategory } from "@/features/push/api";
import { usePushPreferences, useUpdatePushPreferences } from "@/features/push/hooks/usePush";
import type { TranslationKey } from "@/features/locale/i18n";

const CATEGORY_IDS: PushCategory[] = ["follows", "likes", "comments", "moderation"];

const CATEGORY_KEYS: Record<PushCategory, { label: TranslationKey; hint: TranslationKey }> = {
  follows: {
    label: "push.preferences.categories.follows.label",
    hint: "push.preferences.categories.follows.hint",
  },
  likes: {
    label: "push.preferences.categories.likes.label",
    hint: "push.preferences.categories.likes.hint",
  },
  comments: {
    label: "push.preferences.categories.comments.label",
    hint: "push.preferences.categories.comments.hint",
  },
  moderation: {
    label: "push.preferences.categories.moderation.label",
    hint: "push.preferences.categories.moderation.hint",
  },
};

// Which notifications are pushed, on every device. The bell always shows them all.
export const PushPreferencesList = () => {
  const { t } = useTranslation();
  const preferencesQuery = usePushPreferences(true);
  const updateMutation = useUpdatePushPreferences();
  const preferences = preferencesQuery.data;

  if (!preferences) {
    return preferencesQuery.isError ? (
      <p role="alert" className="body-s text-[color:var(--danger)]">{t("push.preferences.loadError")}</p>
    ) : (
      <LoadingRegion label={t("push.preferences.loading")}>
        <LineRowsSkeleton count={4} withAvatar={false} />
      </LoadingRegion>
    );
  }

  return (
    <div>
      <h3 className="kicker mb-1 text-muted-foreground">{t("push.preferences.heading")}</h3>
      <ul>
        {CATEGORY_IDS.map((id) => {
          const keys = CATEGORY_KEYS[id];
          return (
            <li key={id} className="border-b border-[color:var(--line)] py-2">
              <Switch
                label={t(keys.label)}
                checked={preferences[id]}
                onCheckedChange={(checked) => updateMutation.mutate({ [id]: checked })}
              />
              <p className="body-s pl-9 text-muted-foreground">{t(keys.hint)}</p>
            </li>
          );
        })}
      </ul>
      {updateMutation.isError ? (
        <p role="alert" className="body-s mt-2 text-[color:var(--danger)]">{t("push.preferences.saveError")}</p>
      ) : null}
    </div>
  );
};

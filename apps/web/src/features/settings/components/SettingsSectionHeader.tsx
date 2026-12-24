type SettingsSectionHeaderProps = {
  title: string;
  description?: string;
};

export const SettingsSectionHeader = ({ title, description }: SettingsSectionHeaderProps) => (
  <header className="mb-6">
    <h2 className="font-display text-[26px] leading-[1.1] font-bold">{title}</h2>
    {description ? (
      <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-[1.55] text-muted-foreground">
        {description}
      </p>
    ) : null}
  </header>
);

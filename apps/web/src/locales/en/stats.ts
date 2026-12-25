export const enStats = {
  loading: "Loading stats",
  logs: {
    one: "{{formatted}} log",
    many: "{{formatted}} logs",
  },
  charts: {
    average: "Avg {{value}}",
    monthBarsAria: "{{month}}: {{logs}}",
    ratingBarsAria: "{{rating}}: {{logs}}",
  },
  heatmap: {
    summary: "{{year}} in reels: {{logs}}",
    dayLabel: "{{logs}} on {{weekday}}, {{month}} {{day}}",
    less: "Less",
    more: "More",
  },
  goal: {
    progressAria: "{{label}}: {{watched}} of {{target}}",
  },
} as const;

export type EnStats = typeof enStats;

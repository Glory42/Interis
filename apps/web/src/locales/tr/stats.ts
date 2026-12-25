import type { WidenStrings } from "../types";
import type { enStats } from "../en/stats";

export const trStats = {
  loading: "İstatistikler yükleniyor",
  logs: {
    one: "{{formatted}} kayıt",
    many: "{{formatted}} kayıt",
  },
  charts: {
    average: "Ort. {{value}}",
    monthBarsAria: "{{month}}: {{logs}}",
    ratingBarsAria: "{{rating}}: {{logs}}",
  },
  heatmap: {
    summary: "{{year}} makaralarda: {{logs}}",
    dayLabel: "{{weekday}}, {{day}} {{month}}: {{logs}}",
    less: "Az",
    more: "Çok",
  },
  goal: {
    progressAria: "{{label}}: {{target}} hedefinden {{watched}}",
  },
} as const satisfies WidenStrings<typeof enStats>;

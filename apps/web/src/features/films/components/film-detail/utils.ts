import { formatNumber } from "@/lib/format-locale";

export const formatMoneyLabel = (value: number | null): string | null => {
  if (value === null || !Number.isFinite(value) || value <= 0) {
    return null;
  }

  return formatNumber(value, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  });
};

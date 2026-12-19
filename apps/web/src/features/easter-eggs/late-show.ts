// Late show hours, local time: midnight until 5am.
export const LATE_SHOW_START_HOUR = 0;
export const LATE_SHOW_END_HOUR = 5;

export const isLateShow = (now: Date = new Date()): boolean => {
  const hour = now.getHours();
  return hour >= LATE_SHOW_START_HOUR && hour < LATE_SHOW_END_HOUR;
};

export const landingKicker = (now: Date = new Date()): string =>
  isLateShow(now) ? "Late show · the projector's still warm" : "A diary for films and TV";

export const footerMotto = (now: Date = new Date()): string =>
  isLateShow(now) ? "Late show · back tomorrow" : "Logged, not filtered";

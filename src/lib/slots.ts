// Consultation slot rules (PRD F2): Australian business hours, hourly booking
// slots (30-min consult + buffer within each hour). Slots are generated as UTC
// instants from Sydney wall-clock times so every client sees the same absolute
// times.

export const BUSINESS_TZ = "Australia/Sydney";
export const SLOT_START_HOUR = 10; // 10:00 Sydney
export const SLOT_END_HOUR = 18; // last slot starts before 18:00 Sydney
export const SLOT_STEP_MIN = 60; // hourly slots
export const BOOKING_WINDOW_DAYS = 21;
export const MIN_NOTICE_HOURS = 12;

function tzOffsetMs(date: Date, tz: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const p: Record<string, string> = {};
  for (const part of dtf.formatToParts(date)) p[part.type] = part.value;
  const asUTC = Date.UTC(
    +p.year,
    +p.month - 1,
    +p.day,
    p.hour === "24" ? 0 : +p.hour,
    +p.minute,
    +p.second
  );
  return asUTC - date.getTime();
}

/** Convert a wall-clock time in `tz` to the corresponding UTC instant. */
export function zonedToUtc(
  y: number,
  m: number,
  d: number,
  h: number,
  min: number,
  tz: string
): Date {
  const guess = Date.UTC(y, m - 1, d, h, min);
  let offset = tzOffsetMs(new Date(guess), tz);
  let ts = guess - offset;
  const offset2 = tzOffsetMs(new Date(ts), tz);
  if (offset2 !== offset) ts = guess - offset2;
  return new Date(ts);
}

export interface DaySlots {
  /** YYYY-MM-DD in Sydney time */
  dateKey: string;
  /** UTC ISO instants of each slot start */
  slots: string[];
}

/** Generate bookable days (Sydney weekdays) with slot instants for the booking window. */
export function generateSlotDays(now = new Date()): DaySlots[] {
  const days: DaySlots[] = [];
  const minStart = now.getTime() + MIN_NOTICE_HOURS * 3600_000;

  // find "today" in Sydney
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const [y0, m0, d0] = fmt.format(now).split("-").map(Number);

  for (let i = 0; i < BOOKING_WINDOW_DAYS; i++) {
    // walk forward in calendar days using UTC noon to avoid DST edge cases
    const cursor = new Date(Date.UTC(y0, m0 - 1, d0 + i, 12));
    const [y, m, d] = fmt.format(cursor).split("-").map(Number);
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: BUSINESS_TZ,
      weekday: "short",
    }).format(cursor);
    if (weekday === "Sat" || weekday === "Sun") continue;

    const slots: string[] = [];
    for (
      let minutes = SLOT_START_HOUR * 60;
      minutes < SLOT_END_HOUR * 60;
      minutes += SLOT_STEP_MIN
    ) {
      const slot = zonedToUtc(y, m, d, Math.floor(minutes / 60), minutes % 60, BUSINESS_TZ);
      if (slot.getTime() >= minStart) slots.push(slot.toISOString());
    }
    if (slots.length > 0) {
      days.push({
        dateKey: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
        slots,
      });
    }
  }
  return days;
}

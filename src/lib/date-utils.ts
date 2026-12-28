const IST_OFFSET_MS = 330 * 60 * 1000;

const WEEKDAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Returns a Date shifted into IST so UTC getters return IST wall-clock components. */
export function getIstParts(date: Date = new Date()) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(), // 0-indexed
    day: shifted.getUTCDate(),
    weekdayIdx: shifted.getUTCDay(), // 0=Sun
    weekdayLong: WEEKDAYS_LONG[shifted.getUTCDay()],
  };
}

export function getIstTodayWeekday(): string {
  return getIstParts().weekdayLong;
}

export interface DayDateMeta {
  date: string; // YYYY-MM-DD
  weekday: string; // "Today" | "Thu"
  dayOfMonth: string; // "9"
  short: string; // "Thu 9 Oct"
  long: string; // "Thursday, 9 October 2026"
}

export function buildNextDaysMeta(count = 7): DayDateMeta[] {
  const base = getIstParts();
  const baseUtcMs = Date.UTC(base.year, base.month, base.day);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(baseUtcMs + i * 86_400_000);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    const day = d.getUTCDate();
    const wd = d.getUTCDay();
    return {
      date: `${y}-${pad2(m + 1)}-${pad2(day)}`,
      weekday: i === 0 ? "Today" : WEEKDAYS_SHORT[wd],
      dayOfMonth: String(day),
      short: `${WEEKDAYS_SHORT[wd]} ${day} ${MONTHS_SHORT[m]}`,
      long: `${WEEKDAYS_LONG[wd]}, ${day} ${MONTHS_LONG[m]} ${y}`,
    };
  });
}

export function formatIsoDateShort(iso: string): string {
  const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return iso;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(Date.UTC(y, m, day));
  return `${WEEKDAYS_SHORT[d.getUTCDay()]} ${day} ${MONTHS_SHORT[m]}`;
}

export function formatIsoDateDayLong(iso: string): string {
  const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return iso;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(Date.UTC(y, m, day));
  return `${WEEKDAYS_SHORT[d.getUTCDay()]}, ${day} ${MONTHS_SHORT[m]} ${y}`;
}

/** Parses "09:00 AM", "09:00:00", or "09:00" and returns "9:00 AM". */
export function formatTime12(timeStr?: string): string {
  const raw = String(timeStr || "").trim();
  if (!raw) return "";

  const m12 = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m12) {
    const h = Number(m12[1]);
    const min = m12[2];
    const ap = m12[3].toUpperCase();
    return `${h}:${min} ${ap}`;
  }

  const m24 = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (m24) {
    const h24 = Number(m24[1]);
    const min = m24[2];
    if (h24 >= 0 && h24 <= 23) {
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      return `${h12}:${min} ${h24 < 12 ? "AM" : "PM"}`;
    }
  }

  return raw;
}

/** Converts "09:30 AM" or "09:30" to "09:30" (24-hour HH:mm) for Schema.org openingHours. */
export function formatTime24(timeStr?: string): string {
  const raw = String(timeStr || "").trim();
  const m12 = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m12) {
    let h = Number(m12[1]) % 12;
    if (m12[3].toUpperCase() === "PM") h += 12;
    return `${pad2(h)}:${m12[2]}`;
  }
  const m24 = raw.match(/^(\d{1,2}):(\d{2})/);
  if (m24) {
    return `${pad2(Number(m24[1]))}:${m24[2]}`;
  }
  return raw;
}

/** Parses DD/MM/YYYY + hh:mm A in IST (+05:30) into a UTC Date. */
export function parseIstAppointmentDate(
  ddmmyyyy?: string,
  timeSlot?: string
): Date | null {
  const dm = String(ddmmyyyy || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const tm = String(timeSlot || "").match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!dm || !tm) return null;
  const day = Number(dm[1]);
  const month = Number(dm[2]) - 1;
  const year = Number(dm[3]);
  let hour = Number(tm[1]) % 12;
  if (tm[3].toUpperCase() === "PM") hour += 12;
  const minute = Number(tm[2]);
  const utcMs = Date.UTC(year, month, day, hour, minute) - IST_OFFSET_MS;
  return new Date(utcMs);
}

export function toIcsUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

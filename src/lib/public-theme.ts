/**
 * Theme and booking helpers shared by the public patient pages.
 *
 * `templateKey` (on the hospital) owns surfaces, shape and typography — that
 * lives in public-kit.scss. `themeColor` (on the doctor/owner) owns only the
 * accent, and everything derived from it is computed here so no stored hex can
 * produce an unreadable button.
 */

type Rgb = [number, number, number];

export const ACCENT_PRESETS: Array<{ name: string; hex: string }> = [
  { name: "Teal", hex: "#0E6E6E" },
  { name: "Ocean", hex: "#15607A" },
  { name: "Indigo", hex: "#2E4A8A" },
  { name: "Forest", hex: "#2C6A4A" },
  { name: "Terracotta", hex: "#A9542F" },
  { name: "Gold", hex: "#8A6420" },
  { name: "Rose", hex: "#A33E6A" },
  { name: "Crimson", hex: "#A82B36" },
  // Split Rail's own burgundy; only that design offers it.
  { name: "Wine", hex: "#7A2E3E" },
];

export interface PublicTemplate {
  key: string;
  name: string;
  note: string;
  defaultAccent: string;
  accents: string[];
}

const CORE_ACCENTS = ACCENT_PRESETS.filter((p) => p.name !== "Wine").map(
  (p) => p.hex
);

export const PUBLIC_TEMPLATES: PublicTemplate[] = [
  {
    key: "calm-clinical",
    name: "Calm Clinical",
    note: "Airy tints, full-width bands and wave dividers.",
    defaultAccent: "#0E6E6E",
    accents: CORE_ACCENTS,
  },
  {
    key: "warm-natural",
    name: "Warm Natural",
    note: "Cream paper, a round portrait and serif headings.",
    defaultAccent: "#2C6A4A",
    accents: ["#2C6A4A", "#0E6E6E", "#A9542F", "#8A6420", "#A33E6A", "#A82B36"],
  },
  {
    key: "refined-premium",
    name: "Refined Premium",
    note: "Formal deep bands, gold hairlines and a book serif.",
    defaultAccent: "#0E6E6E",
    accents: ["#0E6E6E", "#15607A", "#2E4A8A", "#2C6A4A", "#8A6420", "#A82B36"],
  },
  {
    key: "bento-canvas",
    name: "Bento Canvas",
    note: "Every section a floating card on a soft canvas.",
    defaultAccent: "#2E4A8A",
    accents: ["#2E4A8A", "#15607A", "#0E6E6E", "#2C6A4A", "#A33E6A", "#A82B36"],
  },
  {
    key: "split-rail",
    name: "Split Rail",
    note: "Your details in a fixed side rail; the page scrolls beside it.",
    defaultAccent: "#7A2E3E",
    accents: ["#7A2E3E", "#0E6E6E", "#15607A", "#2E4A8A", "#2C6A4A", "#8A6420"],
  },
];

export const DEFAULT_TEMPLATE_KEY = "calm-clinical";

export function publicTemplate(key: unknown): PublicTemplate {
  return PUBLIC_TEMPLATES.find((t) => t.key === key) ?? PUBLIC_TEMPLATES[0];
}

const INK = "#0C2A35";

const PAPER: Record<string, string> = {
  "warm-natural": "#FDF9F3",
  "split-rail": "#FBF8F5",
};

export function normaliseHex(value: unknown): string | null {
  const v = String(value ?? "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
}

const toRgb = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

const toHex = (rgb: Rgb): string =>
  "#" +
  rgb
    .map((c) =>
      Math.max(0, Math.min(255, Math.round(c)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")
    .toUpperCase();

const mix = (hex: string, target: string, amount: number): string => {
  const a = toRgb(hex);
  const b = toRgb(target);
  return toHex(a.map((c, i) => c + (b[i] - c) * amount) as Rgb);
};

/** WCAG relative luminance. */
function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Walks the colour darker until it clears 4.5:1 as text on `bg`. */
function darkenUntilReadable(hex: string, bg: string): string {
  let rgb = toRgb(hex);
  for (let i = 0; i < 24 && contrast(toHex(rgb), bg) < 4.5; i++) {
    rgb = rgb.map((c) => c * 0.88) as Rgb;
  }
  return toHex(rgb);
}

export function accentTokens(
  themeColor: unknown,
  templateKey: string = DEFAULT_TEMPLATE_KEY
): Record<string, string> {
  const template = publicTemplate(templateKey);
  const chosen = normaliseHex(themeColor);
  const accent =
    chosen && template.accents.includes(chosen)
      ? chosen
      : template.defaultAccent;
  const soft = mix(accent, "#FFFFFF", 0.9);
  const [r, g, b] = toRgb(accent);
  const ink = darkenUntilReadable(accent, soft);
  const tokens: Record<string, string> = {
    "--pt-accent": accent,
    "--pt-accent-d": mix(accent, "#000000", 0.16),
    "--pt-on-accent":
      contrast(accent, "#FFFFFF") >= contrast(accent, INK) ? "#FFFFFF" : INK,
    "--pt-accent-ink": ink,
    "--pt-accent-soft": soft,
    "--pt-accent-ring": `rgba(${r}, ${g}, ${b}, .18)`,
    "--pt-deep": mix(accent, "#000000", 0.55),
    "--pt-deep-2": mix(accent, "#000000", 0.32),
    "--pt-on-deep-2": mix(accent, "#FFFFFF", 0.86),
    "--pt-on-deep-3": mix(accent, "#FFFFFF", 0.72),
    "--pt-eyebrow": ink,
    "--pt-second": mix(accent, "#FFFFFF", 0.3),
  };

  const paper = PAPER[template.key] ?? "#FFFFFF";
  const tint3 = mix(accent, paper, 0.86);
  Object.assign(tokens, {
    "--pt-tint": mix(accent, paper, 0.95),
    "--pt-tint-2": mix(accent, paper, 0.91),
    "--pt-tint-3": tint3,
    "--pt-line": mix(accent, paper, 0.84),
    "--pt-line-2": mix(accent, paper, 0.76),
    "--pt-ink": mix(accent, "#121212", 0.86),
    "--pt-ink-2": darkenUntilReadable(mix(accent, "#444444", 0.84), tint3),
    "--pt-ink-3": darkenUntilReadable(mix(accent, "#5A5A5A", 0.84), tint3),
    "--pt-mute": mix(accent, "#8C8C8C", 0.84),
  });

  if (template.key === "bento-canvas") {
    tokens["--pt-page"] = mix(accent, "#FFFFFF", 0.9);
  }
  if (template.key === "refined-premium") {
    tokens["--pt-ivory"] = mix(accent, "#FBF8F2", 0.95);
  }
  return tokens;
}

// ---------------------------------------------------------------------------
// Item icons (matched against service / condition / facility text)
// ---------------------------------------------------------------------------

const ICON_RULES: Array<[RegExp, string]> = [
  // facilities first — "car parking" must not match a clinical rule below
  [/parking|\bcar\b|valet/, "car"],
  [/wheelchair|ramp|lift\b|elevator|accessib|step-?free/, "ramp"],
  [/air.?condition|\ba\/?c\b/, "snow"],
  [/wi-?fi|internet/, "wifi"],
  [/\bupi\b|\bcards?\b|payment|cashless|insurance|mediclaim/, "card"],
  [/waiting|lounge|seating/, "lounge"],
  [/pharmacy|chemist|medicine|dispensar/, "plus"],
  // clinical
  [
    /tooth|teeth|dental|dentur|root canal|braces|align|implant|gum|crown|scaling|filling/,
    "tooth",
  ],
  [/\beye|vision|cataract|retina|glaucoma|lasik|spectacle/, "eye"],
  [/bone|joint|ortho|fracture|spine|knee|hip\b|arthritis|physio/, "bone"],
  [/vaccin|immuni[sz]|inject|\bshot/, "syringe"],
  [
    /echo|ultrasound|sonograph|doppler|x-?ray|imaging|\bmri\b|\bct\b|scan/,
    "scan",
  ],
  [/\becg\b|\bekg\b|holter|monitor|\btmt\b|stress test/, "monitor"],
  [/pressure|hypertens|\bbp\b/, "gauge"],
  [
    /blood|lipid|cholesterol|diabet|sugar|thyroid|patholog|\blab|urine|sample/,
    "droplet",
  ],
  [/heart|cardiac|cardio|coronary|angio/, "heart"],
  [/check-?up|screening|prevent|wellness|consult|follow-?up|review/, "stetho"],
];

export function itemIcon(text: unknown): string {
  const t = String(text ?? "").toLowerCase();
  for (const [pattern, icon] of ICON_RULES) {
    if (pattern.test(t)) return icon;
  }
  return "plus";
}

// ---------------------------------------------------------------------------
// Booking: reading one day's slots response
// ---------------------------------------------------------------------------

export type DayStatus =
  | "loading"
  | "open"
  | "full"
  | "closed"
  | "leave"
  | "paused"
  | "error";

export interface SlotItem {
  time: string;
  slotMinutes: number;
  isAvailable: boolean;
  reason?: string;
}

export interface PodSummary {
  key: "morning" | "afternoon" | "evening";
  label: string;
  icon: string;
  slots: SlotItem[];
  free: number;
  range: string;
  why: string;
}

export interface DaySummary {
  status: DayStatus;
  free: number;
  label: string;
  reason: string;
  pods: PodSummary[];
}

const clock = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`;
};

function rangeLabel(slots: SlotItem[], slotDuration: number): string {
  if (!slots.length) return "";
  const from = clock(slots[0].slotMinutes);
  const to = clock(slots[slots.length - 1].slotMinutes + slotDuration);
  return from.slice(-2) === to.slice(-2)
    ? `${from.slice(0, -3)} – ${to}`
    : `${from} – ${to}`;
}

const POD_DEFS: Array<
  Pick<PodSummary, "key" | "label" | "icon"> & { field: string }
> = [
  { key: "morning", label: "Morning", icon: "sunrise", field: "morningSlots" },
  { key: "afternoon", label: "Afternoon", icon: "sun", field: "afternoonSlots" },
  { key: "evening", label: "Evening", icon: "moon", field: "eveningSlots" },
];

export function summariseDay(
  res: Record<string, unknown> | null,
  isToday: boolean
): DaySummary {
  if (!res) {
    return {
      status: "error",
      free: 0,
      label: "Retry",
      reason: "We could not load times for this date.",
      pods: [],
    };
  }

  const duration = Number(res.slotDuration) || 15;
  const pods: PodSummary[] = POD_DEFS.map((def) => {
    const slots: SlotItem[] = Array.isArray(res[def.field])
      ? (res[def.field] as SlotItem[])
      : [];
    const free = slots.filter((s) => s.isAvailable).length;
    let why = "";
    if (!slots.length) why = "No session";
    else if (!free) {
      why = slots.some((s) => s.reason === "Fully Booked")
        ? "Fully booked"
        : "Finished";
    }
    return {
      key: def.key,
      label: def.label,
      icon: def.icon,
      slots,
      free,
      range: rangeLabel(slots, duration),
      why,
    };
  });

  if (!res.isAvailable) {
    const byCode: Record<string, [DayStatus, string]> = {
      BOOKING_PAUSED: ["paused", "Paused"],
      NOT_WORKING_DAY: ["closed", "Closed"],
      ON_LEAVE: ["leave", "Leave"],
      DAILY_CAP: ["full", "Full"],
    };
    const reasonCode =
      typeof res.reasonCode === "string" ? res.reasonCode : "";
    const [status, label] =
      byCode[reasonCode] ??
      (res.isLeave ? byCode.ON_LEAVE : ["closed", "Closed"]);
    return {
      status,
      free: 0,
      label,
      reason:
        typeof res.reason === "string" && res.reason
          ? res.reason
          : "No appointments on this date.",
      pods,
    };
  }

  const free = Number(res.totalAvailableSlots) || 0;
  if (free > 0) {
    return {
      status: "open",
      free,
      label: `${free} ${free === 1 ? "slot" : "slots"}`,
      reason: "",
      pods,
    };
  }

  const finished =
    isToday && pods.every((p) => !p.slots.length || p.why === "Finished");
  return {
    status: "full",
    free: 0,
    label: finished ? "Over" : "Full",
    reason: finished
      ? "Online booking has finished for today."
      : "Every slot on this date is booked.",
    pods,
  };
}

// ---------------------------------------------------------------------------
// Google Maps location
// ---------------------------------------------------------------------------

export interface MapLocation {
  embedUrl: string | null;
  link: string | null;
  lat: number | null;
  lng: number | null;
}

const GOOGLE_MAPS_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "maps.google.com",
  "google.co.in",
  "www.google.co.in",
  "maps.google.co.in",
]);
const GOOGLE_SHARE_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

export function extractMapSrc(raw: unknown): string {
  const text = String(raw ?? "").trim();
  const m = text.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  return (m ? m[1] : text).replace(/&amp;/g, "&").trim();
}

export function parseMapLocation(raw: unknown): MapLocation {
  const src = extractMapSrc(raw);
  let url: URL | null = null;
  try {
    url = new URL(src);
  } catch {
    url = null;
  }
  const https = !!url && url.protocol === "https:";
  const googleHost = https && GOOGLE_MAPS_HOSTS.has(url!.hostname);
  const link =
    https && (googleHost || GOOGLE_SHARE_HOSTS.has(url!.hostname))
      ? url!.toString()
      : null;

  let lat: number | null = null;
  let lng: number | null = null;
  const pbLat = src.match(/!3d(-?\d+(?:\.\d+)?)/);
  const pbLng = src.match(/!2d(-?\d+(?:\.\d+)?)/);
  const at = src.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (pbLat && pbLng) {
    lat = Number(pbLat[1]);
    lng = Number(pbLng[1]);
  } else if (at) {
    lat = Number(at[1]);
    lng = Number(at[2]);
  }
  if (
    lat === null ||
    lng === null ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    lat = null;
    lng = null;
  }

  const isEmbed =
    googleHost &&
    !!url &&
    (url.pathname.startsWith("/maps/embed") ||
      url.searchParams.get("output") === "embed");
  if (isEmbed) return { embedUrl: url!.toString(), link, lat, lng };
  if (lat !== null && lng !== null) {
    return {
      embedUrl: `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`,
      link,
      lat,
      lng,
    };
  }
  return { embedUrl: null, link, lat: null, lng: null };
}

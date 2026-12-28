/* eslint-disable @typescript-eslint/no-explicit-any */
import { ENV } from "@/config/env";
import { parseMapLocation } from "@/lib/public-theme";
import type {
  HospitalDirectoryResponse,
  HospitalFetchResult,
  PublicHospital,
} from "@/types/hospital-portal";
import {
  ApiRequestError,
  type DoctorFetchResult,
  type PublicDoctorProfile,
} from "@/types/public-booking";

async function postJson<T = any>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${ENV.apiBaseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiRequestError(
      0,
      "No connection. Check your internet and try again."
    );
  }

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json?.message || "Request failed",
      json?.data
    );
  }

  return json as T;
}

export async function fetchPublicHospitalDirectory(
  identifier: string
): Promise<HospitalFetchResult> {
  if (!identifier) {
    return { data: null, status: 404, loadFailed: false };
  }

  try {
    const res = await fetch(
      `${ENV.apiBaseUrl}/public-booking/hospital/${encodeURIComponent(identifier)}`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (res.status === 404) {
      return { data: null, status: 404, loadFailed: false };
    }

    if (!res.ok) {
      return { data: null, status: res.status, loadFailed: true };
    }

    const json = (await res.json()) as HospitalDirectoryResponse;
    if (!json?.success || !json?.data) {
      return { data: null, status: 404, loadFailed: false };
    }

    return { data: json.data, status: res.status, loadFailed: false };
  } catch {
    return { data: null, status: 0, loadFailed: true };
  }
}

export function normalizeDoctorData(data: any): PublicDoctorProfile {
  const parseIfString = (val: any) => {
    if (typeof val === "string") {
      try {
        return JSON.parse(val);
      } catch {
        return [];
      }
    }
    return val || [];
  };
  const splitIfString = (val: any) =>
    typeof val === "string"
      ? val
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : val || [];

  const copy = { ...data };
  copy.educationTimeline = parseIfString(copy.educationTimeline);
  copy.awards = parseIfString(copy.awards);
  for (const key of [
    "languagesSpoken",
    "memberships",
    "acceptedInsurances",
    "hospitalAccreditations",
  ]) {
    copy[key] = splitIfString(copy[key]);
  }
  return copy as PublicDoctorProfile;
}

export async function fetchPublicDoctorProfile(
  identifier: string
): Promise<DoctorFetchResult> {
  if (!identifier) {
    return {
      data: null,
      status: 404,
      loadFailed: false,
      errorMessage: "Doctor identifier not provided.",
    };
  }

  try {
    const res = await fetch(
      `${ENV.apiBaseUrl}/public-booking/doctor/${encodeURIComponent(identifier)}`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    let json: any = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (res.status === 404) {
      return {
        data: null,
        status: 404,
        loadFailed: false,
        errorMessage:
          json?.message || "We could not load this page. Please check the link.",
      };
    }

    if (!res.ok) {
      return {
        data: null,
        status: res.status,
        loadFailed: true,
        errorMessage:
          json?.message || "We could not load this page. Please check the link.",
      };
    }

    if (!json?.success || !json?.data) {
      return {
        data: null,
        status: 404,
        loadFailed: false,
        errorMessage: json?.message || "Doctor profile not found.",
      };
    }

    return {
      data: normalizeDoctorData(json.data),
      status: res.status,
      loadFailed: false,
      errorMessage: "",
    };
  } catch {
    return {
      data: null,
      status: 0,
      loadFailed: true,
      errorMessage: "We could not load this page. Please check the link.",
    };
  }
}

export async function recordDoctorPageEvent(
  identifier: string,
  type: "view" | "open"
): Promise<void> {
  try {
    await fetch(
      `${ENV.apiBaseUrl}/public-booking/doctor/${encodeURIComponent(identifier)}/event`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      }
    );
  } catch {
    // Non-blocking analytics counter
  }
}

export async function fetchAvailableSlots(
  identifier: string,
  date: string,
  visitType = "First Visit",
  days?: number
): Promise<any[]> {
  const params = new URLSearchParams({ date, visitType });
  if (days) params.set("days", String(days));

  try {
    const res = await fetch(
      `${ENV.apiBaseUrl}/public-booking/doctor/${encodeURIComponent(identifier)}/slots?${params.toString()}`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      }
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export function sendBookingOtp(mobile: string, doctorID?: string) {
  return postJson("/public-booking/send-otp", {
    mobile,
    ...(doctorID ? { doctorID } : {}),
  });
}

export function verifyOtpAndGetProfiles(payload: {
  mobile: string;
  otpCode: string;
  doctorID?: string;
  hospitalID?: string;
}) {
  return postJson("/public-booking/verify-otp-profiles", payload);
}

export function verifyAndBookAppointment(payload: {
  doctorID: string;
  patientID?: string;
  patientName?: string;
  mobile: string;
  gender?: string;
  age?: number;
  dob?: string;
  date: string;
  timeSlot: string;
  visitType?: string;
  symptoms?: string;
  otpCode: string;
}) {
  return postJson("/public-booking/verify-and-book", payload);
}

export function requestCancellationOtp(payload: {
  mobile: string;
  appointmentUniqueID: string;
}) {
  return postJson("/public-booking/cancel/request-otp", payload);
}

export function cancelBooking(payload: {
  mobile: string;
  appointmentUniqueID: string;
  otpCode: string;
  reason?: string;
}) {
  return postJson("/public-booking/cancel", payload);
}

export function formatDoctorName(rawName: string | null | undefined): string {
  const clean = String(rawName || "")
    .replace(/^(dr\b\.?\s*)+/i, "")
    .trim();
  return clean ? `Dr. ${clean}` : "Doctor";
}

export function getDoctorInitials(name: string | null | undefined): string {
  return String(name || "D")
    .replace(/^(dr\b\.?\s*)+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();
}

export function resolveImageUrl(path: string | null | undefined): string {
  const trimmed = String(path ?? "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("data:image/")) return trimmed;
  if (
    /^https?:\/\//.test(trimmed) &&
    !trimmed.includes("localhost:4200/assets/")
  ) {
    return trimmed;
  }
  if (trimmed.includes("/assets/") || trimmed.startsWith("assets/")) {
    return `${ENV.cloudFrontUrl}/hospital/sample_doctor/${trimmed.split("/").pop()}`;
  }
  return `${ENV.cloudFrontUrl}/${trimmed.replace(/^\/+/, "")}`;
}

export function extractPhone10(value: string | null | undefined): string {
  return String(value || "")
    .replace(/\D/g, "")
    .slice(-10);
}

export function buildAddressLine(hospital: PublicHospital): string {
  const city = [hospital.cityName, hospital.pinCode]
    .filter(Boolean)
    .join(" — ");
  return [hospital.address, city].filter(Boolean).join(", ");
}

export function buildWhatsappHref(hospital: PublicHospital): string {
  const num = extractPhone10(hospital.whatsappNumber);
  if (!num) return "";
  const text = encodeURIComponent(
    `Hello ${hospital.name}, I would like to book an appointment.`
  );
  return `https://wa.me/91${num}?text=${text}`;
}

export function buildMapEmbedUrl(hospital: PublicHospital): string {
  const location = parseMapLocation(hospital.googleMapsUrl);
  const query = [hospital.name, hospital.address, hospital.cityName]
    .filter(Boolean)
    .join(", ");
  return (
    location.embedUrl ??
    `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`
  );
}

export function buildDirectionsHref(hospital: PublicHospital): string {
  const location = parseMapLocation(hospital.googleMapsUrl);
  if (location.lat !== null && location.lng !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
  }
  if (location.link && !location.embedUrl) {
    return location.link;
  }
  const addressLine = buildAddressLine(hospital);
  const query = encodeURIComponent(
    [hospital.name, addressLine].filter(Boolean).join(", ")
  );
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export interface ScheduleRun {
  label: string;
  hours: string;
  open: boolean;
}

export function buildScheduleRuns(hospital: PublicHospital): ScheduleRun[] {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const hours = [hospital.startTime, hospital.endTime]
    .filter(Boolean)
    .join(" – ");
  if (!hospital.workingDays?.length || !hours) return [];

  const runs: Array<{ from: string; to: string; open: boolean }> = [];
  for (const d of days) {
    const open = hospital.workingDays.includes(d);
    const last = runs[runs.length - 1];
    if (last && last.open === open) {
      last.to = d.slice(0, 3);
    } else {
      runs.push({ from: d.slice(0, 3), to: d.slice(0, 3), open });
    }
  }
  return runs.map((r) => ({
    label: r.from === r.to ? r.from : `${r.from} – ${r.to}`,
    hours: r.open ? hours : "Closed",
    open: r.open,
  }));
}

export function buildDoctorBookingHref(
  slug: string,
  openBooking: boolean
): string {
  return `/care/${encodeURIComponent(slug)}${openBooking ? "?book=1" : ""}`;
}

export function buildCancelBookingHref(from?: string, ref?: string): string {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (ref) params.set("ref", ref);
  const qs = params.toString();
  return `/booking/cancel${qs ? `?${qs}` : ""}`;
}

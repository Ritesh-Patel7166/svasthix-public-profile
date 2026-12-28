"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  DaySummary,
  PodSummary,
  summariseDay,
} from "@/lib/public-theme";
import {
  buildNextDaysMeta,
  DayDateMeta,
  formatIsoDateDayLong,
  parseIstAppointmentDate,
  toIcsUtcStamp,
} from "@/lib/date-utils";
import {
  fetchAvailableSlots,
  sendBookingOtp,
  verifyAndBookAppointment,
  verifyOtpAndGetProfiles,
} from "@/lib/public-booking";
import { bookingSlipPdf } from "@/lib/booking-pdf";
import {
  ApiRequestError,
  type BookingConfirmation,
  type PublicDoctorProfile,
  type SavedPatientProfile,
  type VisitType,
} from "@/types/public-booking";

interface BookingDay extends DaySummary, DayDateMeta {}
type Step = 1 | 2 | 3 | 4 | 5;

const MOBILE_RE = /^[6-9]\d{9}$/;

const VISIT_TYPES: Array<{ key: VisitType; label: string }> = [
  { key: "First Visit", label: "First visit" },
  { key: "Follow-up", label: "Follow-up" },
];

const TITLES: Record<Step, string> = {
  1: "When would you like to come?",
  2: "Pick a time",
  3: "Verify your number",
  4: "Who is this for?",
  5: "",
};

function formatAge(age: any): string {
  const num = Number(age);
  if (isNaN(num) || num < 0) return "";
  if (num === 0) return "0d";
  const str = num.toFixed(2);
  const [yearsStr, monthStr] = str.split(".");
  const years = parseInt(yearsStr, 10);
  const months = parseInt(monthStr, 10);
  if (years === 0 && months > 0) return `${months}m`;
  if (years > 0 && months > 0) return `${years}y ${months}m`;
  return `${years}y`;
}

function profileMeta(p: { gender?: string; age?: any }): string {
  const ageStr =
    p?.age !== null && p?.age !== undefined && p?.age !== ""
      ? formatAge(p.age)
      : "";
  return [p?.gender, ageStr].filter(Boolean).join(" · ");
}

function getInitials(name: string): string {
  return (name || "")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export interface PublicBookingFlowHandle {
  open: () => void;
  close: () => void;
}

interface PublicBookingFlowProps {
  doctor: PublicDoctorProfile | null;
  identifier: string;
  openSignal?: number;
  onNextFree?: (label: string) => void;
}

export const PublicBookingFlow = forwardRef<
  PublicBookingFlowHandle,
  PublicBookingFlowProps
>(function PublicBookingFlow(
  { doctor, identifier, openSignal = 0, onNextFree },
  ref
) {
  const dlgRef = useRef<HTMLDialogElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const weekLoadedAtRef = useRef(0);
  const lastOpenSignalRef = useRef(0);
  const weekReqIdRef = useRef(0);
  const verifiedKeyRef = useRef("");
  const lockedScrollYRef = useRef(0);
  const resendTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef<Step>(1);
  const dayIdxRef = useRef(0);
  const podKeyRef = useRef<PodSummary["key"] | null>(null);
  const slotRef = useRef<any>(null);

  const [step, setStep] = useState<Step>(1);
  const [visitType, setVisitType] = useState<VisitType>("First Visit");
  const [days, setDays] = useState<BookingDay[]>([]);
  const [dayIdx, setDayIdx] = useState(0);
  const [podKey, setPodKey] = useState<PodSummary["key"] | null>(null);
  const [slot, setSlot] = useState<any>(null);
  const [weekLoading, setWeekLoading] = useState(false);

  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [devOtp, setDevOtp] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [profiles, setProfiles] = useState<SavedPatientProfile[]>([]);
  const [who, setWho] = useState<string | null>(null);
  const [patientName, setPatientName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState<string>("");
  const [reason, setReason] = useState("");
  const [reasonOpen, setReasonOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const [booking, setBooking] = useState<BookingConfirmation | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [duplicate, setDuplicate] = useState(false);
  const [makingPdf, setMakingPdf] = useState(false);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);
  useEffect(() => {
    dayIdxRef.current = dayIdx;
  }, [dayIdx]);
  useEffect(() => {
    podKeyRef.current = podKey;
  }, [podKey]);
  useEffect(() => {
    slotRef.current = slot;
  }, [slot]);

  const stopResendTimer = useCallback(() => {
    if (resendTimerRef.current) {
      clearInterval(resendTimerRef.current);
      resendTimerRef.current = null;
    }
  }, []);

  const startResend = useCallback(
    (seconds: number) => {
      stopResendTimer();
      setResendIn(seconds);
      resendTimerRef.current = setInterval(() => {
        setResendIn((prev) => {
          if (prev <= 1) {
            stopResendTimer();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    [stopResendTimer]
  );

  const revealFocused = useCallback(() => {
    const el = dlgRef.current;
    const active = document.activeElement as HTMLElement | null;
    if (
      el?.classList.contains("is-kbd") &&
      active &&
      active !== el &&
      el.contains(active)
    ) {
      active.scrollIntoView({ block: "center" });
    }
  }, []);

  const syncViewport = useCallback(() => {
    const el = dlgRef.current;
    if (!el) return;
    const vv = window.visualViewport;
    const height = vv?.height ?? window.innerHeight;
    el.style.setProperty("--bk-vvh", `${height}px`);
    el.style.setProperty("--bk-vvb", `${(vv?.offsetTop ?? 0) + height}px`);
    el.classList.toggle("is-kbd", window.innerHeight - height > 140);
    revealFocused();
  }, [revealFocused]);

  const trackViewport = useCallback(
    (on: boolean) => {
      const targets: Array<EventTarget | null | undefined> = [
        window.visualViewport,
        window,
      ];
      for (const t of targets) {
        t?.removeEventListener("resize", syncViewport);
        t?.removeEventListener("scroll", syncViewport);
        if (on) {
          t?.addEventListener("resize", syncViewport);
          t?.addEventListener("scroll", syncViewport);
        }
      }
      if (on) syncViewport();
    },
    [syncViewport]
  );

  const lockPage = useCallback(() => {
    const body = document.body;
    lockedScrollYRef.current = window.scrollY || 0;
    body.style.position = "fixed";
    body.style.top = `-${lockedScrollYRef.current}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.dataset.bkLocked = "1";
  }, []);

  const unlockPage = useCallback(() => {
    const body = document.body;
    if (!body.dataset.bkLocked) return;
    delete body.dataset.bkLocked;
    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    window.scrollTo(0, lockedScrollYRef.current);
  }, []);

  const focusTitle = useCallback(() => {
    setTimeout(() => titleRef.current?.focus({ preventScroll: true }));
  }, []);

  const focusById = useCallback(
    (id: string) => {
      setTimeout(() => {
        document.getElementById(id)?.focus({ preventScroll: true });
        revealFocused();
      });
    },
    [revealFocused]
  );

  const revealError = useCallback(() => {
    setTimeout(
      () =>
        dlgRef.current
          ?.querySelector(".pt-err")
          ?.scrollIntoView({ block: "nearest" }),
      60
    );
  }, []);

  const loadWeek = useCallback(
    async (
      requestedVisitType?: VisitType,
      after?: (loadedDays: BookingDay[]) => void
    ) => {
      if (!identifier || !doctor) return;
      const vt = requestedVisitType ?? visitType;
      const meta = buildNextDaysMeta(7);
      const reqId = ++weekReqIdRef.current;

      setDays((prev) =>
        prev.length
          ? prev
          : meta.map((m) => ({
              ...m,
              status: "loading",
              free: 0,
              label: "…",
              reason: "",
              pods: [],
            }))
      );
      setWeekLoading(true);

      const results = await fetchAvailableSlots(identifier, meta[0].date, vt, 7);
      if (reqId !== weekReqIdRef.current) return;

      const loaded: BookingDay[] = meta.map((m, i) => ({
        ...m,
        ...summariseDay(results[i] ?? null, i === 0),
      }));

      setDays(loaded);
      setWeekLoading(false);
      weekLoadedAtRef.current = Date.now();

      // Reconcile selection against fresh grid
      if (stepRef.current !== 5) {
        const curDay = loaded[dayIdxRef.current];
        const dayOpen = curDay?.status === "open";
        const curPod = curDay?.pods.find((p) => p.key === podKeyRef.current);
        const nextPodKey =
          !dayOpen || (podKeyRef.current && !curPod?.free)
            ? null
            : podKeyRef.current;
        const validPod = curDay?.pods.find((p) => p.key === nextPodKey);
        const nextSlot =
          slotRef.current &&
          validPod?.slots.find(
            (s) => s.time === slotRef.current.time && s.isAvailable
          );

        setPodKey(nextPodKey);
        setSlot(nextSlot || null);

        if (
          (stepRef.current >= 3 && !nextSlot) ||
          (stepRef.current === 2 && !validPod)
        ) {
          const target: Step = validPod ? 2 : 1;
          setErrors((prev) => ({
            ...prev,
            [target]:
              prev[target] ??
              "That time is no longer available. Please pick another.",
          }));
          setStep(target);
        }
        if (stepRef.current === 1 && !dayOpen) {
          const firstOpen = loaded.findIndex((d) => d.status === "open");
          setDayIdx(Math.max(0, firstOpen));
        }
      }

      // Emit next free slot label
      let nextLabel = "";
      for (let i = 0; i < loaded.length && !nextLabel; i++) {
        for (const pod of loaded[i].pods) {
          const s = pod.slots.find((x) => x.isAvailable);
          if (s) {
            nextLabel = `${i === 0 ? "Today" : loaded[i].short}, ${s.time}`;
            break;
          }
        }
      }
      onNextFree?.(nextLabel);

      after?.(loaded);
    },
    [identifier, doctor, visitType, onNextFree]
  );

  // Initial week load when doctor & identifier become available
  useEffect(() => {
    if (identifier && doctor) {
      void loadWeek();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identifier, doctor?.doctorID]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      trackViewport(false);
      stopResendTimer();
      unlockPage();
    };
  }, [trackViewport, stopResendTimer, unlockPage]);

  const reset = useCallback(() => {
    stopResendTimer();
    verifiedKeyRef.current = "";
    setStep(1);
    setPodKey(null);
    setSlot(null);
    setMobile("");
    setOtp("");
    setOtpSent(false);
    setResendIn(0);
    setDevOtp("");
    setProfiles([]);
    setWho(null);
    setPatientName("");
    setGender("");
    setAge("");
    setReason("");
    setReasonOpen(false);
    setBooking(null);
    setErrors({});
    setDuplicate(false);
    setDays((cur) => {
      const firstOpen = cur.findIndex((d) => d.status === "open");
      setDayIdx(Math.max(0, firstOpen));
      return cur;
    });
  }, [stopResendTimer]);

  const open = useCallback(() => {
    const el = dlgRef.current;
    if (!el || el.open) return;
    if (stepRef.current === 5) reset();
    if (Date.now() - weekLoadedAtRef.current > 60_000) {
      void loadWeek();
    }
    lockPage();
    trackViewport(true);
    el.showModal();
    focusTitle();
  }, [reset, loadWeek, lockPage, trackViewport, focusTitle]);

  const close = useCallback(() => {
    dlgRef.current?.close();
  }, []);

  useImperativeHandle(ref, () => ({ open, close }), [open, close]);

  useEffect(() => {
    if (openSignal > 0 && openSignal !== lastOpenSignalRef.current) {
      lastOpenSignalRef.current = openSignal;
      open();
    }
  }, [openSignal, open]);

  const handleClosed = () => {
    trackViewport(false);
    unlockPage();
    if (stepRef.current === 5) reset();
  };

  const day = days[dayIdx];
  const pod = day?.pods.find((p) => p.key === podKey);
  const paused = days.length > 0 && days.every((d) => d.status === "paused");
  const nextOpenIdx = days.findIndex((d) => d.status === "open");
  const today = days[0];
  const todayNote =
    today &&
    dayIdx !== 0 &&
    day?.status === "open" &&
    !["open", "loading"].includes(day.status === "open" ? today.status : "")
      ? today.reason
      : "";

  const clinicPhone = doctor?.hospital?.mobile || doctor?.whatsappNumber || "";

  const minutesFor = (type: VisitType) =>
    Number(
      type === "Follow-up"
        ? doctor?.followUpDuration
        : doctor?.firstVisitDuration
    ) ||
    Number(doctor?.slotDuration) ||
    15;

  const feeFor = (type: VisitType) =>
    Number(
      type === "Follow-up" ? doctor?.followUpCharge : doctor?.firstVisitCharge
    ) || 0;

  const clearError = (stepNum: number) => {
    setErrors((prev) => {
      if (!(stepNum in prev)) return prev;
      const copy = { ...prev };
      delete copy[stepNum];
      return copy;
    });
  };

  const readError = (
    err: unknown,
    fallback: string
  ): { code: string; message: string; retryAfter: number } => {
    if (!(err instanceof ApiRequestError) || err.status === 0) {
      return {
        code: "NETWORK",
        message: "No connection. Check your internet and try again.",
        retryAfter: 0,
      };
    }
    const code =
      err.data?.code ||
      (err.status === 409
        ? "SLOT_UNAVAILABLE"
        : err.status === 429
          ? "RATE_LIMITED"
          : "");
    const serverFault = err.status >= 500;
    revealError();
    return {
      code,
      message:
        (!serverFault && typeof err.message === "string" && err.message) ||
        fallback,
      retryAfter: Number(err.data?.retryAfterSeconds) || 0,
    };
  };

  const go = (nextStep: Step) => {
    setStep(nextStep);
    focusTitle();
  };

  const backToWhen = (message: string) => {
    setSlot(null);
    void loadWeek(undefined, (loaded) => {
      const curDay = loaded[dayIdxRef.current];
      const curPod = curDay?.pods.find((p) => p.key === podKeyRef.current);
      const target: Step = curDay?.status === "open" && curPod?.free ? 2 : 1;
      setErrors((prev) => ({ ...prev, [target]: message }));
      go(target);
    });
  };

  const setVisitTypeHandler = (type: VisitType) => {
    if (visitType === type) return;
    setVisitType(type);
    setPodKey(null);
    setSlot(null);
    void loadWeek(type);
  };

  const selectDay = (i: number) => {
    if (days[i]?.status === "error") {
      void loadWeek();
      return;
    }
    setDayIdx(i);
    setPodKey(null);
    setSlot(null);
    clearError(1);
  };

  const selectPod = (p: PodSummary) => {
    if (!p.free) return;
    setPodKey(p.key);
    setSlot(null);
  };

  const selectSlot = (s: any) => {
    if (!s.isAvailable) return;
    setSlot(s);
    clearError(2);
  };

  const slotCaption = (s: any) => {
    if (s.isAvailable) return "Available";
    return s.reason === "Fully Booked" ? "Booked" : "Past";
  };

  const onMobileInput = (value: string) => {
    const clean = (value || "").replace(/\D/g, "").slice(0, 10);
    if (clean === mobile) return;
    setMobile(clean);
    setOtpSent(false);
    setOtp("");
    setDevOtp("");
    verifiedKeyRef.current = "";
    stopResendTimer();
    setResendIn(0);
    clearError(3);
  };

  const onOtpInput = (value: string) => {
    setOtp((value || "").replace(/\D/g, "").slice(0, 6));
    clearError(3);
  };

  const sendCode = async () => {
    if (sendingOtp) return;
    if (!MOBILE_RE.test(mobile)) {
      setErrors((prev) => ({
        ...prev,
        3: "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.",
      }));
      focusById("bk-tel");
      return;
    }
    setSendingOtp(true);
    clearError(3);

    try {
      const res = await sendBookingOtp(mobile, doctor?.doctorID);
      setOtpSent(true);
      setOtp("");
      verifiedKeyRef.current = "";
      setDevOtp(res?.data?.devOtp || "");
      startResend(60);
      focusById("bk-otp");
    } catch (err) {
      const { code, message, retryAfter } = readError(
        err,
        "We could not send the code. Please try again."
      );
      if (code === "BOOKING_PAUSED") {
        backToWhen(message);
        return;
      }
      if (code === "OTP_COOLDOWN") {
        const wait = retryAfter || 60;
        setOtpSent(true);
        startResend(wait);
        setErrors((prev) => ({
          ...prev,
          3: `A code was sent to this number moments ago. Enter it below, or resend in ${wait}s.`,
        }));
        focusById("bk-otp");
        return;
      }
      setErrors((prev) => ({ ...prev, 3: message }));
    } finally {
      setSendingOtp(false);
    }
  };

  const onOtpRejected = (code: string, message: string) => {
    verifiedKeyRef.current = "";
    setErrors((prev) => ({ ...prev, 3: message }));
    if (code === "OTP_EXPIRED") {
      setOtp("");
      stopResendTimer();
      setResendIn(0);
    }
    focusById("bk-otp");
  };

  const verify = async () => {
    if (otp.length !== 6) {
      setErrors((prev) => ({ ...prev, 3: "Enter the 6-digit code we sent." }));
      focusById("bk-otp");
      return;
    }
    if (verifiedKeyRef.current === mobile + otp) {
      go(4);
      return;
    }

    setVerifying(true);
    clearError(3);
    try {
      const res = await verifyOtpAndGetProfiles({
        mobile,
        otpCode: otp,
        doctorID: doctor?.doctorID,
      });
      verifiedKeyRef.current = mobile + otp;
      const list: SavedPatientProfile[] = res?.data?.profiles || [];
      setProfiles(list);
      setWho(list.length ? list[0].patientID : "new");
      go(4);
    } catch (err) {
      const { code, message } = readError(
        err,
        "That code could not be verified. Please try again."
      );
      onOtpRejected(code, message);
    } finally {
      setVerifying(false);
    }
  };

  const selectWho = (id: string) => {
    setWho(id);
    setDuplicate(false);
    clearError(4);
    if (id === "new") focusById("bk-name");
  };

  const selectedProfile = profiles.find((p) => p.patientID === who) || null;

  const confirm = async () => {
    if (!doctor || !day || !slot) return;
    const isNew = who === "new";
    if (isNew && patientName.trim().length < 2) {
      setErrors((prev) => ({
        ...prev,
        4: "Please enter the patient's full name.",
      }));
      revealError();
      focusById("bk-name");
      return;
    }
    if (isNew && !gender) {
      setErrors((prev) => ({
        ...prev,
        4: "Please select the patient's gender.",
      }));
      revealError();
      focusById("bk-gender");
      return;
    }

    const parsedAge = age.trim() === "" ? undefined : Number(age);
    const payload = {
      doctorID: doctor.doctorID,
      mobile,
      date: day.date,
      timeSlot: slot.time,
      visitType,
      symptoms: reason.trim(),
      otpCode: otp,
      ...(selectedProfile
        ? {
            patientID: selectedProfile.patientID,
            patientName: selectedProfile.fullName,
            gender: selectedProfile.gender,
            age:
              selectedProfile.age !== null && selectedProfile.age !== undefined
                ? Number(selectedProfile.age)
                : undefined,
          }
        : {
            patientName: patientName.trim(),
            gender,
            age:
              parsedAge !== undefined && !isNaN(parsedAge)
                ? parsedAge
                : undefined,
          }),
    };

    setConfirming(true);
    setDuplicate(false);
    clearError(4);

    try {
      const res = await verifyAndBookAppointment(payload);
      setBooking({
        ...res.data,
        dayLong: formatIsoDateDayLong(day.date),
        visitType,
        patientMeta: selectedProfile
          ? profileMeta(selectedProfile)
          : profileMeta({ gender, age: parsedAge }),
      });
      stopResendTimer();
      go(5);
      void loadWeek();
    } catch (err) {
      const { code, message } = readError(
        err,
        "We could not complete the booking. Please try again."
      );
      if (code.startsWith("OTP_")) {
        onOtpRejected(code, message);
        go(3);
        return;
      }
      if (code === "DUPLICATE_BOOKING") {
        setDuplicate(true);
        setErrors((prev) => ({ ...prev, 4: message }));
        return;
      }
      const slotGone = [
        "SLOT_UNAVAILABLE",
        "DAILY_CAP",
        "BOOKING_PAUSED",
        "NOT_WORKING_DAY",
        "ON_LEAVE",
        "DAY_UNAVAILABLE",
      ];
      if (slotGone.includes(code)) {
        backToWhen(message);
        return;
      }
      setErrors((prev) => ({ ...prev, 4: message }));
    } finally {
      setConfirming(false);
    }
  };

  const awaitingApproval = booking?.appointmentStatus !== "Pending";
  const title =
    step === 5
      ? awaitingApproval
        ? "Appointment requested"
        : "Appointment confirmed"
      : step === 1 && paused
        ? "Online booking is paused"
        : TITLES[step];

  const canContinue = (() => {
    switch (step) {
      case 1:
        return Boolean(pod?.free);
      case 2:
        return Boolean(slot);
      case 3:
        return otpSent && otp.length === 6 && !verifying;
      case 4:
        return Boolean(who) && Boolean(slot) && !confirming;
      default:
        return false;
    }
  })();

  const next = () => {
    if (!canContinue) return;
    if (step === 1) go(2);
    else if (step === 2) go(3);
    else if (step === 3) void verify();
    else if (step === 4) void confirm();
  };

  const back = () => {
    if (step > 1 && step < 5) go((step - 1) as Step);
  };

  const summary: Array<{ icon: string; text: string }> =
    step === 5 || (step === 1 && !podKey)
      ? []
      : [
          {
            icon: "user",
            text: visitType === "Follow-up" ? "Follow-up" : "First visit",
          },
          { icon: "cal", text: dayIdx === 0 ? "Today" : day?.short || "" },
          ...(slot
            ? [{ icon: "clock", text: slot.time }]
            : pod
              ? [{ icon: "clock", text: pod.label }]
              : []),
        ];

  const getOrigin = () =>
    typeof window !== "undefined" ? window.location.origin : "";

  const whatsappHref = (() => {
    if (!booking) return "";
    const origin = getOrigin();
    const lines = [
      awaitingApproval ? "*Appointment requested*" : "*Appointment confirmed*",
      "",
      `Token: *#${booking.tokenNumber}*`,
      `Reference: ${booking.appointmentUniqueID || "—"}`,
      `Patient: ${booking.patientName}`,
      `Doctor: ${booking.doctorName}`,
      `When: ${booking.dayLong}, ${booking.timeSlot}`,
      `Where: ${[booking.hospitalName, booking.hospitalAddress].filter(Boolean).join(", ")}`,
      ...(Number(booking.visitingCharge) > 0
        ? [`Fee: ₹${booking.visitingCharge} (pay at reception)`]
        : []),
      ...(awaitingApproval
        ? [
            "Awaiting confirmation — you will hear from reception shortly.",
          ]
        : []),
      "",
      `Cancel online: ${origin}/booking/cancel?from=${encodeURIComponent(identifier)}&ref=${encodeURIComponent(booking.appointmentUniqueID || "")}`,
      ...(clinicPhone ? [`Phone: +91 ${clinicPhone}`] : []),
    ];
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join("\n"))}`;
  })();

  const downloadIcs = () => {
    if (!booking) return;
    const start = parseIstAppointmentDate(
      booking.appointmentDate,
      booking.timeSlot
    );
    if (!start) return;
    const end = new Date(start.getTime() + minutesFor(booking.visitType) * 60_000);
    const esc = (s: string) =>
      String(s || "")
        .replace(/([,;\\])/g, "\\$1")
        .replace(/\n/g, "\\n");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Svasthix//Appointment//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${booking.appointmentUniqueID || Date.now()}@svasthix.com`,
      `DTSTAMP:${toIcsUtcStamp(new Date())}`,
      `DTSTART:${toIcsUtcStamp(start)}`,
      `DTEND:${toIcsUtcStamp(end)}`,
      `SUMMARY:${esc(`Appointment — ${booking.doctorName}`)}`,
      `DESCRIPTION:${esc(`Token #${booking.tokenNumber}\nReference ${booking.appointmentUniqueID || ""}\nPatient ${booking.patientName}`)}`,
      `LOCATION:${esc([booking.hospitalName, booking.hospitalAddress].filter(Boolean).join(", "))}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `appointment-${booking.appointmentUniqueID || booking.tokenNumber}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const downloadPdf = async () => {
    if (!booking || makingPdf || !dlgRef.current) return;
    setMakingPdf(true);
    try {
      const css = getComputedStyle(dlgRef.current);
      const visit =
        booking.visitType === "Follow-up" ? "Follow-up" : "First visit";
      const origin = getOrigin();
      const pdf = await bookingSlipPdf(document, {
        hospitalName: booking.hospitalName || "",
        hospitalAddress: booking.hospitalAddress || "",
        phone: clinicPhone,
        heading: title,
        status: awaitingApproval ? "Awaiting confirmation" : "Confirmed",
        token: String(booking.tokenNumber),
        reference: booking.appointmentUniqueID || "—",
        rows: [
          {
            label: "Patient",
            value: booking.patientName || "",
            sub: booking.patientMeta,
          },
          {
            label: "Doctor",
            value: booking.doctorName || "",
            sub: doctor?.specialty,
          },
          {
            label: "Date & time",
            value: `${booking.dayLong}, ${booking.timeSlot}`,
            sub: `${minutesFor(booking.visitType)} minutes`,
          },
          Number(booking.visitingCharge) > 0
            ? {
                label: "Fee",
                value: `₹${booking.visitingCharge}`,
                sub: `${visit} · pay at reception`,
              }
            : { label: "Visit", value: visit },
          { label: "Mobile", value: `+91 ${booking.mobile || mobile}` },
        ],
        notes: [
          awaitingApproval
            ? "This is a booking request. Reception will confirm it shortly."
            : "Please show this slip at reception when you arrive.",
          `To cancel, visit ${origin}/booking/cancel?from=${identifier}&ref=${booking.appointmentUniqueID || ""}`,
        ],
        accent: css.getPropertyValue("--pt-accent").trim() || "#0E6E6E",
        onAccent: css.getPropertyValue("--pt-on-accent").trim() || "#FFFFFF",
      });
      const url = URL.createObjectURL(pdf);
      const a = document.createElement("a");
      a.href = url;
      a.download = `appointment-${booking.appointmentUniqueID || booking.tokenNumber}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      clearError(5);
    } catch {
      setErrors((prev) => ({
        ...prev,
        5: "Could not create the PDF. Please take a screenshot of this slip instead.",
      }));
    } finally {
      setMakingPdf(false);
    }
  };

  const dayShort = (d: BookingDay) => {
    if (d.status === "open") return String(d.free);
    return d.status === "closed" || d.status === "paused" ? "Off" : d.label;
  };

  return (
    <div className="bk-root">
      <dialog
        ref={dlgRef}
        className="bk"
        aria-labelledby="bk-title"
        onClose={handleClosed}
        onClick={(e) => {
          if (e.target === dlgRef.current) close();
        }}
        onFocus={revealFocused}
      >
        <div className="bk-hd">
          <div className="bk-hdt">
            <div className="bk-step">
              {step === 5
                ? "Done"
                : paused
                  ? "Booking"
                  : `Step ${step} of 4`}
            </div>
            <h2 id="bk-title" ref={titleRef} tabIndex={-1}>
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="bk-x"
            onClick={close}
            aria-label="Close booking"
          >
            <svg className="i" aria-hidden="true">
              <use href="#ic-x" />
            </svg>
          </button>
        </div>

        <div className="bk-bars" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <i
              key={n}
              className={step === 5 || n <= step ? "on" : undefined}
            />
          ))}
        </div>

        <div
          className={`bk-sum${summary.length ? " on" : ""}`}
          aria-live="polite"
        >
          {summary.map((bit, i) => (
            <span className="bk-chip" key={`${bit.icon}-${i}`}>
              <svg className="i" aria-hidden="true">
                <use href={`#ic-${bit.icon}`} />
              </svg>
              {bit.text}
            </span>
          ))}
        </div>

        <div className="bk-bd">
          {/* STEP 1 — when */}
          {step === 1 &&
            (paused ? (
              <div className="bk-stop">
                <span className="bk-stop-disc" aria-hidden="true">
                  <svg className="i i-lg">
                    <use href="#ic-info" />
                  </svg>
                </span>
                <p className="bk-stop-msg">{days[0]?.reason}</p>
                {clinicPhone && (
                  <div className="bk-stop-acts">
                    <a
                      className="pt-btn pt-btn--pri"
                      href={`tel:+91${clinicPhone}`}
                    >
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-phone" />
                      </svg>
                      Call {clinicPhone}
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <>
                {errors[1] && (
                  <p className="pt-err" role="alert">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-info" />
                    </svg>
                    <span>{errors[1]}</span>
                  </p>
                )}

                <div className="bk-grp">
                  <div className="pt-lbl" id="bk-l-visit">
                    Visit type
                  </div>
                  <div
                    className="bk-vts"
                    role="group"
                    aria-labelledby="bk-l-visit"
                  >
                    {VISIT_TYPES.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        className="bk-vt"
                        aria-pressed={visitType === t.key}
                        onClick={() => setVisitTypeHandler(t.key)}
                      >
                        <b>{t.label}</b>
                        <span>
                          {feeFor(t.key) > 0 && `₹${feeFor(t.key)} · `}
                          {minutesFor(t.key)} min
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bk-grp">
                  <div className="pt-lbl" id="bk-l-day">
                    Date{" "}
                    <span className="pt-hint">
                      <span className="bk-wide">Next 7 days</span>
                      <span className="bk-narrow">Slots per day</span>
                    </span>
                  </div>
                  <div
                    className="bk-days"
                    role="group"
                    aria-labelledby="bk-l-day"
                    aria-busy={weekLoading}
                  >
                    {days.map((d, i) => (
                      <button
                        key={d.date}
                        type="button"
                        className={`bk-day${d.status !== "open" && d.status !== "loading" ? " is-off" : ""}`}
                        aria-pressed={i === dayIdx}
                        onClick={() => selectDay(i)}
                        aria-label={`${d.long}, ${
                          d.status === "open"
                            ? `${d.free} ${d.free === 1 ? "slot" : "slots"} available`
                            : d.status === "loading"
                              ? "loading"
                              : d.label
                        }`}
                      >
                        <em>{d.weekday}</em>
                        <b>{d.dayOfMonth}</b>
                        <i>
                          <span className="bk-wide">{d.label}</span>
                          <span className="bk-narrow">{dayShort(d)}</span>
                        </i>
                      </button>
                    ))}
                  </div>
                  {todayNote && (
                    <p className="bk-today">
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-info" />
                      </svg>
                      <span>
                        <b>Today:</b> {todayNote}
                      </span>
                    </p>
                  )}
                </div>

                {day && (
                  <div className="bk-grp">
                    <div className="pt-lbl" id="bk-l-pod">
                      Time of day
                    </div>

                    {day.status === "open" || day.status === "loading" ? (
                      <div
                        className="bk-pods"
                        role="group"
                        aria-labelledby="bk-l-pod"
                      >
                        {day.status === "open"
                          ? day.pods.map((p) => (
                              <button
                                key={p.key}
                                type="button"
                                className="bk-pod"
                                disabled={!p.free}
                                aria-pressed={p.key === podKey}
                                onClick={() => selectPod(p)}
                                aria-label={`${p.label}${p.range ? ` ${p.range}` : ""}, ${
                                  p.free
                                    ? `${p.free} ${p.free === 1 ? "slot" : "slots"} available`
                                    : p.why
                                }`}
                              >
                                <svg className="i" aria-hidden="true">
                                  <use href={`#ic-${p.icon}`} />
                                </svg>
                                <b>{p.label}</b>
                                <em>{p.range || "—"}</em>
                                <i>
                                  {p.free
                                    ? `${p.free} ${p.free === 1 ? "slot" : "slots"}`
                                    : p.why}
                                </i>
                              </button>
                            ))
                          : [1, 2, 3].map((n) => (
                              <span
                                key={n}
                                className="bk-pod bk-pod--ghost"
                                aria-hidden="true"
                              />
                            ))}
                      </div>
                    ) : (
                      <div className="bk-off" role="status">
                        <svg className="i" aria-hidden="true">
                          <use href="#ic-info" />
                        </svg>
                        <div>
                          <p className="bk-off-msg">{day.reason}</p>
                          {nextOpenIdx < 0 && day.status !== "error" && (
                            <p className="bk-off-sub">
                              No online slots are open in the next 7 days.
                            </p>
                          )}
                          <div className="bk-off-acts">
                            {nextOpenIdx >= 0 && (
                              <button
                                type="button"
                                className="pt-lnk bk-off-next"
                                onClick={() => selectDay(nextOpenIdx)}
                              >
                                Next available:{" "}
                                {nextOpenIdx === 0
                                  ? "Today"
                                  : days[nextOpenIdx].short}
                                <svg className="i i-sm" aria-hidden="true">
                                  <use href="#ic-arrow-r" />
                                </svg>
                              </button>
                            )}
                            {day.status === "error" && (
                              <button
                                type="button"
                                className="pt-lnk bk-off-next"
                                onClick={() => void loadWeek()}
                              >
                                Try again
                              </button>
                            )}
                            {clinicPhone && (
                              <a
                                className="pt-lnk"
                                href={`tel:+91${clinicPhone}`}
                              >
                                <svg className="i i-sm" aria-hidden="true">
                                  <use href="#ic-phone" />
                                </svg>
                                Call us
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ))}

          {/* STEP 2 — pick a time */}
          {step === 2 && pod && (
            <>
              {errors[2] && (
                <p className="pt-err" role="alert">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>{errors[2]}</span>
                </p>
              )}
              <div className="pt-lbl" id="bk-l-slot">
                <span>
                  {pod.label} · {pod.range}
                </span>
                <button
                  type="button"
                  className="pt-lnk bk-lnk-sm"
                  onClick={() => go(1)}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-chev-l" />
                  </svg>
                  Change
                </button>
              </div>
              <div className="bk-slots" role="group" aria-labelledby="bk-l-slot">
                {pod.slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    className="bk-slot"
                    disabled={!s.isAvailable}
                    aria-pressed={slot?.time === s.time}
                    onClick={() => selectSlot(s)}
                    aria-label={`${s.time}, ${slotCaption(s)}`}
                  >
                    <b>{s.time}</b>
                    <em>{slotCaption(s)}</em>
                  </button>
                ))}
              </div>
              <p className="pt-note">
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-info" />
                </svg>
                <span>Each slot is {minutesFor(visitType)} minutes.</span>
              </p>
            </>
          )}

          {/* STEP 3 — verify the number */}
          {step === 3 && (
            <>
              <div className="bk-grp">
                <label className="pt-lbl" htmlFor="bk-tel">
                  Mobile number{" "}
                  <span className="pt-hint">We send a one-time code</span>
                </label>
                <div className="bk-tel-row">
                  <div className="pt-tel">
                    <span aria-hidden="true">+91</span>
                    <input
                      id="bk-tel"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder="10-digit mobile"
                      aria-describedby="bk-tel-help"
                      value={mobile}
                      onChange={(e) => onMobileInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void sendCode();
                        }
                      }}
                    />
                  </div>
                  {!otpSent && (
                    <button
                      type="button"
                      className="pt-btn pt-btn--pri bk-send"
                      disabled={sendingOtp}
                      onClick={() => void sendCode()}
                    >
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-send" />
                      </svg>
                      {sendingOtp ? "Sending…" : "Send code"}
                    </button>
                  )}
                </div>
                {!otpSent && (
                  <p className="pt-note" id="bk-tel-help">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-lock" />
                    </svg>
                    <span>
                      The code arrives on WhatsApp. Your number is used only for
                      this appointment.
                    </span>
                  </p>
                )}
              </div>

              {otpSent && (
                <div className="bk-otp">
                  <p className="bk-otp-sent">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-check-c" />
                    </svg>
                    <span>
                      Code sent on WhatsApp to <b>+91 {mobile}</b>
                    </span>
                  </p>
                  <label className="pt-lbl" htmlFor="bk-otp">
                    6-digit code
                  </label>
                  <input
                    id="bk-otp"
                    className="pt-fld pt-fld--otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="······"
                    value={otp}
                    onChange={(e) => onOtpInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        next();
                      }
                    }}
                  />
                  <div className="bk-otp-row">
                    <button
                      type="button"
                      className="pt-lnk"
                      disabled={resendIn > 0 || sendingOtp}
                      onClick={() => void sendCode()}
                    >
                      {resendIn > 0
                        ? `Resend code in ${resendIn}s`
                        : sendingOtp
                          ? "Sending…"
                          : "Resend code"}
                    </button>
                    <span className="bk-spacer" />
                    {devOtp && (
                      <button
                        type="button"
                        className="pt-lnk bk-dev"
                        onClick={() => onOtpInput(devOtp)}
                      >
                        Dev: fill {devOtp}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {errors[3] && (
                <p className="pt-err" role="alert">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>{errors[3]}</span>
                </p>
              )}
            </>
          )}

          {/* STEP 4 — who */}
          {step === 4 && (
            <>
              {errors[4] && (
                <p className="pt-err" role="alert">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>
                    {errors[4]}{" "}
                    {duplicate && (
                      <Link
                        className="bk-err-link"
                        href={`/booking/cancel?from=${encodeURIComponent(identifier)}`}
                        onClick={close}
                      >
                        Cancel the existing booking
                      </Link>
                    )}
                  </span>
                </p>
              )}

              {profiles.length > 0 && (
                <>
                  <div className="pt-lbl" id="bk-l-who">
                    Patient{" "}
                    <span className="pt-hint">
                      {profiles.length} saved on +91 {mobile}
                    </span>
                  </div>
                  <div
                    className="bk-profs"
                    role="group"
                    aria-labelledby="bk-l-who"
                  >
                    {profiles.map((p) => (
                      <button
                        key={p.patientID}
                        type="button"
                        className="bk-prof"
                        aria-pressed={who === p.patientID}
                        onClick={() => selectWho(p.patientID)}
                      >
                        <span className="bk-prof-av" aria-hidden="true">
                          {getInitials(p.fullName)}
                        </span>
                        <span className="bk-prof-txt">
                          <b>{p.fullName}</b>
                          <span>{profileMeta(p) || "Saved patient"}</span>
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      className="bk-prof"
                      aria-pressed={who === "new"}
                      onClick={() => selectWho("new")}
                    >
                      <span className="bk-prof-av" aria-hidden="true">
                        <svg className="i">
                          <use href="#ic-plus-u" />
                        </svg>
                      </span>
                      <span className="bk-prof-txt">
                        <b>Someone else</b>
                        <span>New patient</span>
                      </span>
                    </button>
                  </div>
                </>
              )}

              {who === "new" && (
                <div className="bk-new">
                  <div className="bk-grp">
                    <label className="pt-lbl" htmlFor="bk-name">
                      <span>
                        Patient name{" "}
                        <span className="pt-req" aria-hidden="true">
                          *
                        </span>
                      </span>
                    </label>
                    <input
                      id="bk-name"
                      className="pt-fld"
                      type="text"
                      autoComplete="name"
                      placeholder="Full name"
                      maxLength={100}
                      required
                      aria-required="true"
                      value={patientName}
                      onChange={(e) => {
                        setPatientName(e.target.value);
                        clearError(4);
                      }}
                    />
                  </div>
                  <div className="bk-row2">
                    <div>
                      <label className="pt-lbl" htmlFor="bk-gender">
                        <span>
                          Gender{" "}
                          <span className="pt-req" aria-hidden="true">
                            *
                          </span>
                        </span>
                      </label>
                      <select
                        id="bk-gender"
                        className="pt-fld"
                        required
                        aria-required="true"
                        value={gender}
                        onChange={(e) => {
                          setGender(e.target.value);
                          clearError(4);
                        }}
                      >
                        <option value="" disabled>
                          Select
                        </option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="pt-lbl" htmlFor="bk-age">
                        Age
                      </label>
                      <input
                        id="bk-age"
                        className="pt-fld"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="e.g. 25, 0.8"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {!reasonOpen ? (
                <button
                  type="button"
                  className="bk-reveal"
                  onClick={() => setReasonOpen(true)}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-plus-u" />
                  </svg>
                  Add a reason for visit <span>(optional)</span>
                </button>
              ) : (
                <div className="bk-grp bk-reason">
                  <label className="pt-lbl" htmlFor="bk-reason">
                    Reason for visit <span className="pt-hint">Optional</span>
                  </label>
                  <textarea
                    id="bk-reason"
                    className="pt-fld"
                    rows={2}
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
              )}
            </>
          )}

          {/* STEP 5 — done */}
          {step === 5 && booking && (
            <div className="bk-done">
              <div className="bk-done-top">
                <span className="bk-token" aria-hidden="true">
                  <em>Token</em>
                  <b>{booking.tokenNumber}</b>
                </span>
                <span className="bk-ref">
                  <em>Booking reference</em>
                  <b>{booking.appointmentUniqueID}</b>
                  <span
                    className={`bk-badge${awaitingApproval ? " is-pending" : ""}`}
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use
                        href={
                          awaitingApproval ? "#ic-clock" : "#ic-check-c"
                        }
                      />
                    </svg>
                    <span>
                      {awaitingApproval
                        ? "Awaiting confirmation"
                        : "Confirmed"}
                    </span>
                  </span>
                </span>
              </div>

              {awaitingApproval && (
                <p className="bk-done-msg">
                  {booking.hospitalName || "Reception"} will confirm your
                  booking shortly.
                </p>
              )}

              <dl className="bk-recap">
                <div>
                  <dt>Patient</dt>
                  <dd>
                    {booking.patientName}
                    {booking.patientMeta && (
                      <small>{booking.patientMeta}</small>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Doctor</dt>
                  <dd>
                    {booking.doctorName}
                    {doctor?.specialty && <small>{doctor.specialty}</small>}
                  </dd>
                </div>
                <div>
                  <dt>Date &amp; time</dt>
                  <dd>
                    {booking.dayLong}
                    <small>
                      {booking.timeSlot} · {minutesFor(booking.visitType)} min
                    </small>
                  </dd>
                </div>
                <div>
                  <dt>{Number(booking.visitingCharge) > 0 ? "Fee" : "Visit"}</dt>
                  <dd>
                    {Number(booking.visitingCharge) > 0 ? (
                      <>
                        ₹{booking.visitingCharge}
                        <small>
                          {booking.visitType === "Follow-up"
                            ? "Follow-up"
                            : "First visit"}{" "}
                          · pay at reception
                        </small>
                      </>
                    ) : booking.visitType === "Follow-up" ? (
                      "Follow-up"
                    ) : (
                      "First visit"
                    )}
                  </dd>
                </div>
                <div className="bk-full">
                  <dt>Where</dt>
                  <dd>
                    {booking.hospitalName}
                    <small>
                      {booking.hospitalAddress}
                      {clinicPhone ? ` · Phone ${clinicPhone}` : ""}
                    </small>
                  </dd>
                </div>
              </dl>

              {errors[5] && (
                <p className="pt-err" role="alert">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>{errors[5]}</span>
                </p>
              )}

              <div className="bk-acts">
                <a
                  className="bk-act bk-act--wa"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-wa" />
                  </svg>
                  WhatsApp
                </a>
                <button type="button" className="bk-act" onClick={downloadIcs}>
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-cal" />
                  </svg>
                  Calendar
                </button>
                <button
                  type="button"
                  className="bk-act"
                  disabled={makingPdf}
                  onClick={() => void downloadPdf()}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-download" />
                  </svg>
                  {makingPdf ? "Preparing…" : "Download PDF"}
                </button>
                <button
                  type="button"
                  className="bk-act bk-act--pri"
                  onClick={close}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-check" />
                  </svg>
                  Done
                </button>
              </div>

              <p className="bk-done-foot">
                Can&apos;t make it?{" "}
                <Link
                  href={`/booking/cancel?from=${encodeURIComponent(identifier)}&ref=${encodeURIComponent(booking.appointmentUniqueID || "")}`}
                  onClick={close}
                >
                  Cancel this booking
                </Link>
              </p>
            </div>
          )}
        </div>

        {step !== 5 && !(step === 1 && paused) && (
          <div className="bk-ft">
            {step > 1 && (
              <button type="button" className="bk-back" onClick={back}>
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-chev-l" />
                </svg>
                Back
              </button>
            )}
            <span className="bk-spacer" />
            <button
              type="button"
              className="pt-btn pt-btn--pri"
              disabled={!canContinue}
              onClick={next}
            >
              {step < 4 ? (
                <>
                  {verifying ? "Checking…" : "Continue"}
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-chev-r" />
                  </svg>
                </>
              ) : (
                <>
                  {confirming ? "Booking…" : "Confirm appointment"}
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-check" />
                  </svg>
                </>
              )}
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
});

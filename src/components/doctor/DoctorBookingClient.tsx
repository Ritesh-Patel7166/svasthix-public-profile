"use client";

import "@/styles/public-doctor.scss";
import "@/styles/booking-flow.scss";
import "@/styles/tpl-warm-natural.scss";
import "@/styles/tpl-refined-premium.scss";
import "@/styles/tpl-bento-canvas.scss";
import "@/styles/tpl-split-rail.scss";

import {
  CSSProperties,
  SyntheticEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  accentTokens,
  itemIcon,
  parseMapLocation,
  publicTemplate,
} from "@/lib/public-theme";
import {
  fetchPublicDoctorProfile,
  recordDoctorPageEvent,
  resolveImageUrl,
} from "@/lib/public-booking";
import {
  formatIsoDateShort,
  formatTime12,
  getIstTodayWeekday,
} from "@/lib/date-utils";
import type {
  LiveTokenMirror,
  PublicDoctorProfile,
} from "@/types/public-booking";
import { PublicIcons } from "@/components/PublicIcons";
import {
  PublicBookingFlow,
} from "@/components/PublicBookingFlow";
import { PortalError, PortalNotFound } from "@/components/PortalStates";
import type {
  DoctorViewModel,
  FactItem,
  HoursRun,
  NavItem,
  SocialEntry,
  TrustCard,
} from "./doctor-view-model";
import { CalmClinicalTemplate } from "./templates/CalmClinicalTemplate";
import { WarmNaturalTemplate } from "./templates/WarmNaturalTemplate";
import { RefinedPremiumTemplate } from "./templates/RefinedPremiumTemplate";
import { BentoCanvasTemplate } from "./templates/BentoCanvasTemplate";
import { SplitRailTemplate } from "./templates/SplitRailTemplate";

const WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

interface DoctorBookingClientProps {
  slug: string;
  initialDoctor: PublicDoctorProfile | null;
  initialLoadFailed: boolean;
  previewTemplate?: string;
  initialSection?: string;
  autoOpenBooking?: boolean;
}

export function DoctorBookingClient({
  slug,
  initialDoctor,
  initialLoadFailed,
  previewTemplate,
  initialSection,
  autoOpenBooking = false,
}: DoctorBookingClientProps) {
  const [doctor, setDoctor] = useState<PublicDoctorProfile | null>(
    initialDoctor
  );
  const [liveTokenMirror, setLiveTokenMirror] =
    useState<LiveTokenMirror | null>(initialDoctor?.liveTokenMirror ?? null);
  const [loadFailed, setLoadFailed] = useState(initialLoadFailed);
  const [isRetrying, setIsRetrying] = useState(false);

  const [activeSection, setActiveSection] = useState("");
  const [isStuck, setIsStuck] = useState(false);
  const [nextFree, setNextFree] = useState("");
  const [nextFreeKnown, setNextFreeKnown] = useState(false);

  const [logoFailed, setLogoFailed] = useState(false);
  const [doctorPhotoFailed, setDoctorPhotoFailed] = useState(false);
  const [failedGalleryImages, setFailedGalleryImages] = useState<Set<string>>(
    () => new Set()
  );
  const [failedServiceImages, setFailedServiceImages] = useState<Set<number>>(
    () => new Set()
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [bookingOpenSignal, setBookingOpenSignal] = useState(0);

  const countOnce = useCallback(
    (type: "view" | "open") => {
      if (previewTemplate || !slug) return;
      const key = `sv-${type}:${slug}`;
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch {
        // storage blocked: still record event
      }
      void recordDoctorPageEvent(slug, type);
    },
    [previewTemplate, slug]
  );

  // Record view once on mount
  useEffect(() => {
    if (doctor && !previewTemplate) {
      countOnce("view");
    }
  }, [doctor, previewTemplate, countOnce]);

  // Handle ?section= and ?book=1 on initial load
  useEffect(() => {
    if (!doctor) return;
    if (initialSection) {
      const t = setTimeout(() => {
        const reduce = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        document
          .getElementById(initialSection)
          ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }, 400);
      return () => clearTimeout(t);
    }
  }, [doctor, initialSection]);

  useEffect(() => {
    if (!doctor || !autoOpenBooking) return;
    const t = setTimeout(() => {
      setBookingOpenSignal((n) => n + 1);
      countOnce("open");
    }, 400);
    return () => clearTimeout(t);
  }, [doctor, autoOpenBooking, countOnce]);

  // Poll live token mirror every 25s while clinic is open and tab is visible
  useEffect(() => {
    if (!doctor?.isClinicOpenNow || !slug) return;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const res = await fetchPublicDoctorProfile(slug);
      if (res.data) {
        setLiveTokenMirror(res.data.liveTokenMirror ?? null);
      }
    }, 25_000);
    return () => clearInterval(timer);
  }, [doctor?.isClinicOpenNow, slug]);

  // Sticky header shadow + reset active section near top
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setIsStuck(y > 8);
      if (y < 80) setActiveSection("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy for section nav
  useEffect(() => {
    if (!doctor || typeof IntersectionObserver === "undefined") return;
    const sections = rootRef.current?.querySelectorAll<HTMLElement>(
      "section[id]"
    );
    if (!sections?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!hit) return;
        setActiveSection(hit.target.id);
        setTimeout(() => {
          const nav = rootRef.current?.querySelector<HTMLElement>(".pg-nav");
          const chip = nav?.querySelector<HTMLElement>("[aria-current]");
          if (!nav || !chip || nav.scrollWidth <= nav.clientWidth) return;
          nav.scrollTo({
            left: chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2,
            behavior: "smooth",
          });
        });
      },
      { rootMargin: "-30% 0px -65% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [doctor, failedGalleryImages]);

  const handleRetry = async () => {
    setIsRetrying(true);
    const result = await fetchPublicDoctorProfile(slug);
    setDoctor(result.data);
    setLiveTokenMirror(result.data?.liveTokenMirror ?? null);
    setLoadFailed(result.loadFailed);
    setIsRetrying(false);
  };

  const scrollTo = useCallback((id: string) => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  const openBooking = useCallback(() => {
    setBookingOpenSignal((n) => n + 1);
    countOnce("open");
  }, [countOnce]);

  const onNextFree = useCallback((label: string) => {
    setNextFree(label);
    setNextFreeKnown(true);
  }, []);

  const onServiceImageLoad = useCallback(
    (event: SyntheticEvent<HTMLImageElement>, index: number) => {
      const img = event.currentTarget;
      if (img.naturalWidth > 0 && img.naturalWidth < 120) {
        setFailedServiceImages((prev) => {
          const next = new Set(prev);
          next.add(index);
          return next;
        });
      }
    },
    []
  );

  const onServiceImageError = useCallback((index: number) => {
    setFailedServiceImages((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const onGalleryImageError = useCallback((src: string) => {
    setFailedGalleryImages((prev) => {
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  }, []);

  const viewModel: DoctorViewModel | null = useMemo(() => {
    if (!doctor) return null;
    const hospital = doctor.hospital ?? null;
    const cleanName = String(doctor.fullName || "Doctor")
      .replace(/^(dr\b\.?\s*)+/i, "")
      .trim();
    const doctorDisplayName = `Dr. ${cleanName}`;
    const reviewCountNum = Math.floor(Number(doctor.googleReviewCount) || 0);
    const reviewCountLabel =
      reviewCountNum > 0
        ? `${reviewCountNum.toLocaleString("en-IN")}+ reviews`
        : "";

    const phone = String(hospital?.mobile || "")
      .replace(/\D/g, "")
      .slice(-10);
    const waDigits = String(doctor.whatsappNumber || "").replace(/\D/g, "");
    const whatsappHref = waDigits
      ? `https://wa.me/${waDigits.length === 10 ? "91" + waDigits : waDigits}`
      : "";

    const degrees = String(doctor.degrees || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const addressLine = [
      hospital?.address,
      [hospital?.cityName, hospital?.pinCode].filter(Boolean).join(" "),
    ]
      .filter(Boolean)
      .join(", ");

    const hoursLine = `${formatTime12(doctor.startTime)} – ${formatTime12(doctor.endTime)}`;

    const openDays = WEEK.filter((d) => (doctor.workingDays || []).includes(d));
    let workingDaysLine = "";
    if (openDays.length) {
      const idx = openDays.map((d) => WEEK.indexOf(d));
      const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
      const short = (d: string) => d.slice(0, 3);
      workingDaysLine =
        contiguous && openDays.length > 2
          ? `${short(openDays[0])} – ${short(openDays[openDays.length - 1])}`
          : openDays.map(short).join(", ");
    }

    const today = getIstTodayWeekday();
    const runsAcc: Array<{
      from: string;
      to: string;
      open: boolean;
      today: boolean;
    }> = [];
    for (const day of WEEK) {
      const open = (doctor.workingDays || []).includes(day);
      const last = runsAcc[runsAcc.length - 1];
      if (last && last.open === open) {
        last.to = day;
        last.today = last.today || day === today;
      } else {
        runsAcc.push({ from: day, to: day, open, today: day === today });
      }
    }
    const hoursRuns: HoursRun[] = runsAcc.map((r) => ({
      label:
        r.from === r.to
          ? r.from
          : `${r.from.slice(0, 3)} – ${r.to.slice(0, 3)}`,
      hours: r.open ? hoursLine : "Closed",
      open: r.open,
      today: r.today,
    }));

    const trustCards: TrustCard[] = [];
    if (doctor.registrationNumber) {
      trustCards.push({
        icon: "shield",
        key: "Registration",
        value: doctor.registrationNumber,
        sub: doctor.registrationCouncil || undefined,
      });
    }
    if (doctor.experienceYears) {
      trustCards.push({
        icon: "award",
        key: "Experience",
        value: `${doctor.experienceYears} ${doctor.experienceYears === 1 ? "year" : "years"}`,
      });
    }
    if (Number(doctor.firstVisitCharge) > 0) {
      trustCards.push({
        icon: "rupee",
        key: "Consultation fee",
        value: `₹${doctor.firstVisitCharge}`,
        sub:
          Number(doctor.followUpCharge) > 0
            ? `Follow-up ₹${doctor.followUpCharge}`
            : undefined,
      });
    }
    if (workingDaysLine) {
      trustCards.push({
        icon: "clock",
        key: "Opening hours",
        value: workingDaysLine,
        sub: hoursLine,
      });
    }
    if (doctor.systemOfMedicine) {
      trustCards.push({
        icon: "flask",
        key: "System of medicine",
        value: doctor.systemOfMedicine,
      });
    }
    if (doctor.languagesSpoken?.length) {
      trustCards.push({
        icon: "lang",
        key: "Languages",
        value: doctor.languagesSpoken.join(", "),
      });
    }

    const facts: FactItem[] = [];
    for (const e of doctor.educationTimeline || []) {
      const title = e?.degree || e?.title;
      if (title) {
        facts.push({
          icon: "cap",
          title,
          detail: [e.institution || e.college, e.year]
            .filter(Boolean)
            .join(" · "),
        });
      }
    }
    if (!facts.length && doctor.degrees) {
      facts.push({ icon: "cap", title: degrees.join(" · ") });
    }
    for (const a of doctor.awards || []) {
      const title = a?.title || a?.name;
      if (title) {
        facts.push({
          icon: "award",
          title,
          detail: [a.issuer, a.year].filter(Boolean).join(" · "),
        });
      }
    }
    if (doctor.memberships?.length) {
      facts.push({
        icon: "users",
        title: "Memberships",
        detail: doctor.memberships.join(" · "),
      });
    }
    if (doctor.hospitalAccreditations?.length) {
      facts.push({
        icon: "shield",
        title: "Accreditations",
        detail: doctor.hospitalAccreditations.join(" · "),
      });
    }

    const galleryImages = (doctor.galleryImages || []).filter(
      (img) => !failedGalleryImages.has(img)
    );
    const showAbout =
      doctor.sectionVisibility?.showAbout !== false &&
      Boolean(doctor.bio || facts.length);
    const showServices =
      doctor.sectionVisibility?.showServices !== false &&
      Boolean(doctor.servicesList?.length);
    const showGallery =
      doctor.sectionVisibility?.showGallery !== false &&
      Boolean(galleryImages.length);
    const showClinic = Boolean(
      doctor.clinicAmenities?.length ||
        doctor.acceptedInsurances?.length ||
        showGallery
    );
    const showLiveQueue =
      doctor.sectionVisibility?.showLiveQueue !== false &&
      Boolean(liveTokenMirror);

    const testimonials = (doctor.textTestimonials || [])
      .filter((t) => t?.quote)
      .slice(0, 3);
    const hasRating = Number(doctor.googleRating) > 0;
    const leaveNotices = (doctor.upcomingLeaves || []).map(
      (l) =>
        `${
          l.startDate === l.endDate
            ? formatIsoDateShort(l.startDate)
            : `${formatIsoDateShort(l.startDate)} – ${formatIsoDateShort(l.endDate)}`
        } (${l.reason})`
    );

    const navItems: NavItem[] = [
      { id: "about", label: "About", on: showAbout },
      { id: "services", label: "Services", on: showServices },
      {
        id: "conditions",
        label: "Conditions",
        on: Boolean(doctor.expertiseTags?.length),
      },
      { id: "clinic", label: "Facilities", on: showClinic },
      { id: "faq", label: "FAQ", on: Boolean(doctor.faqs?.length) },
      { id: "visit", label: "Visit us", on: true },
    ]
      .filter((n) => n.on)
      .map(({ id, label }) => ({ id, label }));

    const loc = parseMapLocation(doctor.googleMapsUrl);
    const mapQuery = [hospital?.name, hospital?.address, hospital?.cityName]
      .filter(Boolean)
      .join(", ");
    const mapUrl =
      loc.embedUrl ??
      `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;
    const directionsHref =
      loc.lat !== null && loc.lng !== null
        ? `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`
        : loc.link && !loc.embedUrl
          ? loc.link
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([hospital?.name, addressLine].filter(Boolean).join(", "))}`;

    const socialRaw = doctor.socialLinks || {};
    const socialEntries: SocialEntry[] = (
      [
        ["instagram", "Instagram"],
        ["facebook", "Facebook"],
        ["youtube", "YouTube"],
      ] as const
    )
      .filter(([k]) => /^https?:\/\//.test((socialRaw[k] || "").trim()))
      .map(([k, label]) => ({ key: k, url: socialRaw[k].trim(), label }));

    return {
      identifier: slug,
      doctor,
      hospital,
      liveTokenMirror,
      doctorDisplayName,
      reviewCountLabel,
      phone,
      whatsappHref,
      degrees,
      addressLine,
      hoursLine,
      workingDaysLine,
      hoursRuns,
      trustCards: trustCards.slice(0, 4),
      facts,
      showAbout,
      showServices,
      showGallery,
      showClinic,
      showLiveQueue,
      testimonials,
      hasRating,
      leaveNotices,
      navItems,
      activeSection,
      isStuck,
      nextFree,
      nextFreeKnown,
      mapUrl,
      directionsHref,
      socialEntries,
      logoFailed,
      doctorPhotoFailed,
      galleryImages,
      failedServiceImages,
      heading: (key: string, fallback: string) =>
        (doctor.sectionHeadings?.[key] || "").trim() || fallback,
      resolveImageUrl,
      formatTime: formatTime12,
      itemIcon,
      scrollTo,
      openBooking,
      onLogoError: () => setLogoFailed(true),
      onDoctorPhotoError: () => setDoctorPhotoFailed(true),
      onGalleryImageError,
      onServiceImageError,
      onServiceImageLoad,
    };
  }, [
    doctor,
    slug,
    liveTokenMirror,
    activeSection,
    isStuck,
    nextFree,
    nextFreeKnown,
    logoFailed,
    doctorPhotoFailed,
    failedGalleryImages,
    failedServiceImages,
    scrollTo,
    openBooking,
    onGalleryImageError,
    onServiceImageError,
    onServiceImageLoad,
  ]);

  if (!doctor && loadFailed) {
    return (
      <div className="pg-root">
        <PortalError onRetry={handleRetry} retrying={isRetrying} />
      </div>
    );
  }

  if (!doctor || !viewModel) {
    return (
      <div className="pg-root">
        <PortalNotFound />
      </div>
    );
  }

  const templateKey = publicTemplate(
    previewTemplate || doctor.templateKey
  ).key;
  const themeStyle = accentTokens(
    doctor.themeColor,
    templateKey
  ) as CSSProperties;

  return (
    <div
      ref={rootRef}
      className="pg-root"
      data-template={templateKey}
      style={themeStyle}
    >
      <PublicIcons />

      {templateKey === "warm-natural" ? (
        <WarmNaturalTemplate pg={viewModel} />
      ) : templateKey === "refined-premium" ? (
        <RefinedPremiumTemplate pg={viewModel} />
      ) : templateKey === "bento-canvas" ? (
        <BentoCanvasTemplate pg={viewModel} />
      ) : templateKey === "split-rail" ? (
        <SplitRailTemplate pg={viewModel} />
      ) : (
        <CalmClinicalTemplate pg={viewModel} />
      )}

      <PublicBookingFlow
        doctor={doctor}
        identifier={slug}
        openSignal={bookingOpenSignal}
        onNextFree={onNextFree}
      />
    </div>
  );
}

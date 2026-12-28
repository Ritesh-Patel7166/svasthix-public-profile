"use client";

import { useState, useEffect, useRef, useMemo, CSSProperties } from "react";
import Link from "next/link";
import type {
  HospitalDirectoryData,
  PublicDoctor,
} from "@/types/hospital-portal";
import {
  accentTokens,
  itemIcon,
  publicTemplate,
} from "@/lib/public-theme";
import {
  buildAddressLine,
  buildCancelBookingHref,
  buildDirectionsHref,
  buildDoctorBookingHref,
  buildMapEmbedUrl,
  buildScheduleRuns,
  buildWhatsappHref,
  extractPhone10,
  fetchPublicHospitalDirectory,
  formatDoctorName,
  getDoctorInitials,
  resolveImageUrl,
} from "@/lib/public-booking";
import { PublicIcons } from "./PublicIcons";
import { PublicCredit } from "./PublicCredit";
import { PortalError, PortalNotFound } from "./PortalStates";

interface HospitalPortalClientProps {
  slug: string;
  initialData: HospitalDirectoryData | null;
  initialLoadFailed: boolean;
  previewTemplate?: string;
}

const STATUS_RANK: Record<string, number> = {
  AVAILABLE: 0,
  OFF_DUTY: 1,
  ON_LEAVE: 2,
};

export function HospitalPortalClient({
  slug,
  initialData,
  initialLoadFailed,
  previewTemplate,
}: HospitalPortalClientProps) {
  const [data, setData] = useState<HospitalDirectoryData | null>(initialData);
  const [loadFailed, setLoadFailed] = useState(initialLoadFailed);
  const [isRetrying, setIsRetrying] = useState(false);

  const [selectedSpecialty, setSelectedSpecialty] = useState("ALL");
  const [isStuck, setIsStuck] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [failedDoctorImages, setFailedDoctorImages] = useState<Set<string>>(
    () => new Set()
  );
  const [failedGalleryImages, setFailedGalleryImages] = useState<Set<string>>(
    () => new Set()
  );
  const [lightbox, setLightbox] = useState<string | null>(null);
  const photoDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsStuck(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    const result = await fetchPublicHospitalDirectory(slug);
    setData(result.data);
    setLoadFailed(result.loadFailed);
    setIsRetrying(false);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const openPhoto = (src: string) => {
    setLightbox(src);
    photoDialogRef.current?.showModal();
  };

  const markDoctorImageFailed = (doctorID: string) => {
    setFailedDoctorImages((prev) => {
      const next = new Set(prev);
      next.add(doctorID);
      return next;
    });
  };

  const dropGalleryImage = (src: string) => {
    setFailedGalleryImages((prev) => {
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  };

  const hospital = data?.hospital ?? null;
  const doctors: PublicDoctor[] = useMemo(
    () => data?.doctors ?? [],
    [data]
  );

  const specialtiesList = useMemo(
    () => [...new Set(doctors.map((d) => d.specialty).filter(Boolean))],
    [doctors]
  );

  const sortedDoctors = useMemo(() => {
    const filtered =
      selectedSpecialty === "ALL"
        ? doctors
        : doctors.filter((d) => d.specialty === selectedSpecialty);
    return [...filtered].sort(
      (a, b) =>
        (STATUS_RANK[a.liveStatus] ?? 2) - (STATUS_RANK[b.liveStatus] ?? 2)
    );
  }, [doctors, selectedSpecialty]);

  if (!hospital && loadFailed) {
    return <PortalError onRetry={handleRetry} retrying={isRetrying} />;
  }

  if (!hospital) {
    return <PortalNotFound />;
  }

  const resolvedTemplate = publicTemplate(
    previewTemplate || hospital.templateKey
  ).key;
  const themeStyle = accentTokens(
    hospital.themeColor,
    resolvedTemplate
  ) as CSSProperties;

  const availableToday = doctors.filter(
    (d) => d.liveStatus === "AVAILABLE"
  ).length;
  const primaryCta =
    doctors.length === 1 ? "Book appointment" : "Choose a doctor";
  const phone = extractPhone10(hospital.mobile);
  const whatsappHref = buildWhatsappHref(hospital);
  const addressLine = buildAddressLine(hospital);
  const facilities = hospital.clinicAmenities || [];
  const galleryImages = (hospital.galleryImages || []).filter(
    (img) => !failedGalleryImages.has(img)
  );
  const mapUrl = buildMapEmbedUrl(hospital);
  const directionsHref = buildDirectionsHref(hospital);
  const scheduleRuns = buildScheduleRuns(hospital);
  const logoSrc = !logoFailed ? resolveImageUrl(hospital.logoURL) : "";

  return (
    <div
      className="hp-root"
      data-template={resolvedTemplate}
      style={themeStyle}
    >
      <PublicIcons />

      {/* ═════════════ HEADER ═════════════ */}
      <header className={`hp-hdr${isStuck ? " is-stuck" : ""}`}>
        <div className="hp-wrap hp-hdr-in">
          <button
            type="button"
            className="hp-brand"
            onClick={() => scrollTo("top")}
            aria-label={`${hospital.name} — back to top`}
          >
            <span className="hp-mark" aria-hidden="true">
              {logoSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoSrc}
                  alt=""
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <svg className="i">
                  <use href="#ic-plus" />
                </svg>
              )}
            </span>
            <span className="hp-brand-txt">
              <span className="hp-brand-t">{hospital.name}</span>
              {hospital.cityName && (
                <span className="hp-brand-s">{hospital.cityName}</span>
              )}
            </span>
          </button>

          <div className="hp-hdr-cta">
            {phone && (
              <a
                className="hp-hdr-tel"
                href={`tel:+91${phone}`}
                aria-label={`Call us on ${phone}`}
              >
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-phone" />
                </svg>
                <span>{phone}</span>
              </a>
            )}
            <button
              type="button"
              className="pt-btn pt-btn--pri hp-hdr-book"
              onClick={() => scrollTo("doctors")}
            >
              <svg className="i i-sm" aria-hidden="true">
                <use href="#ic-stetho" />
              </svg>
              <span>{primaryCta}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* ═════════════ HERO ═════════════ */}
        <section className="hp-hero" id="top">
          <div className="hp-wrap hp-hero-in">
            <div className="hp-hero-copy">
              <p className="hp-eyebrow">
                {hospital.cityName && <span>{hospital.cityName}</span>}
                {hospital.cityName && doctors.length > 1 && (
                  <span aria-hidden="true">·</span>
                )}
                {doctors.length > 1 && <span>{doctors.length} doctors</span>}
              </p>
              <h1>{hospital.name}</h1>
              <p className="hp-lede">
                {doctors.length === 1
                  ? "Consultations by appointment. Pick a time that suits you and skip the wait."
                  : "Choose a doctor, pick a time that suits you, and skip the wait at reception."}
              </p>
              <div className="hp-hero-actions">
                <button
                  type="button"
                  className="pt-btn pt-btn--pri"
                  onClick={() => scrollTo("doctors")}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-cal-check" />
                  </svg>
                  {primaryCta}
                </button>
                {phone && (
                  <a
                    className="pt-btn pt-btn--ghost"
                    href={`tel:+91${phone}`}
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-phone" />
                    </svg>
                    Call us
                  </a>
                )}
              </div>
            </div>

            {/* At a glance */}
            <aside className="hp-glance" aria-label="At a glance">
              {doctors.length > 0 && (
                <div className="hp-faces" aria-hidden="true">
                  {doctors.slice(0, 4).map((d) => {
                    const photo = !failedDoctorImages.has(d.doctorID)
                      ? resolveImageUrl(d.profileImage)
                      : "";
                    return (
                      <span className="hp-face" key={d.doctorID}>
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={photo}
                            alt=""
                            onError={() => markDoctorImageFailed(d.doctorID)}
                          />
                        ) : (
                          getDoctorInitials(d.fullName)
                        )}
                      </span>
                    );
                  })}
                  {doctors.length > 4 && (
                    <span className="hp-face hp-face--more">
                      +{doctors.length - 4}
                    </span>
                  )}
                </div>
              )}

              <ul className="hp-glance-list">
                {doctors.length > 0 && (
                  <li>
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-users" />
                    </svg>
                    <span>
                      <strong>
                        {availableToday} of {doctors.length}
                      </strong>{" "}
                      {doctors.length === 1 ? "doctor" : "doctors"} available
                      today
                    </span>
                  </li>
                )}
                {specialtiesList.length > 0 && (
                  <li>
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-stetho" />
                    </svg>
                    <span>{specialtiesList.join(" · ")}</span>
                  </li>
                )}
                {scheduleRuns.length > 0 && (
                  <li>
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-clock" />
                    </svg>
                    <span>
                      {scheduleRuns[0].label} · {scheduleRuns[0].hours}
                    </span>
                  </li>
                )}
                {addressLine && (
                  <li>
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-pin" />
                    </svg>
                    <span>{addressLine}</span>
                  </li>
                )}
              </ul>
            </aside>
          </div>
        </section>

        {/* ═════════════ DOCTORS ═════════════ */}
        <section className="hp-sec" id="doctors">
          <div className="hp-wrap">
            <div className="hp-sec-head">
              <p className="hp-eyebrow">Our doctors</p>
              <h2>
                {doctors.length === 1
                  ? "Book your appointment"
                  : "Choose who you’d like to see"}
              </h2>
            </div>

            {specialtiesList.length > 1 && (
              <div
                className="hp-filters"
                role="group"
                aria-label="Filter by specialty"
              >
                <button
                  type="button"
                  className="hp-chip"
                  aria-pressed={selectedSpecialty === "ALL"}
                  onClick={() => setSelectedSpecialty("ALL")}
                >
                  All
                </button>
                {specialtiesList.map((specialty) => (
                  <button
                    key={specialty}
                    type="button"
                    className="hp-chip"
                    aria-pressed={selectedSpecialty === specialty}
                    onClick={() => setSelectedSpecialty(specialty)}
                  >
                    {specialty}
                  </button>
                ))}
              </div>
            )}

            <ul
              className={`hp-docs${doctors.length === 1 ? " is-single" : ""}`}
            >
              {sortedDoctors.map((d) => {
                const name = formatDoctorName(d.fullName);
                const photo = !failedDoctorImages.has(d.doctorID)
                  ? resolveImageUrl(d.profileImage)
                  : "";
                const hasFacts =
                  Boolean(d.experienceYears) ||
                  Boolean(d.firstVisitCharge) ||
                  Boolean(d.languagesSpoken?.length);

                return (
                  <li className="hp-doc" key={d.doctorID}>
                    <div className="hp-doc-top">
                      <span className="hp-doc-photo">
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={photo}
                            alt={name}
                            loading="lazy"
                            decoding="async"
                            onError={() => markDoctorImageFailed(d.doctorID)}
                          />
                        ) : (
                          <span aria-hidden="true">
                            {getDoctorInitials(d.fullName)}
                          </span>
                        )}
                      </span>
                      <div className="hp-doc-id">
                        <h3>{name}</h3>
                        {d.specialty && (
                          <p className="hp-doc-spec">{d.specialty}</p>
                        )}
                        {d.degrees && (
                          <p className="hp-doc-deg">{d.degrees}</p>
                        )}
                      </div>
                    </div>

                    {d.tagline && <p className="hp-doc-tag">{d.tagline}</p>}

                    {/* Availability in words, never colour alone */}
                    <p className="hp-status" data-status={d.liveStatus}>
                      <span className="hp-dot" aria-hidden="true" />
                      {d.statusMessage}
                    </p>

                    {hasFacts && (
                      <dl className="hp-doc-facts">
                        {Boolean(d.experienceYears) && (
                          <div>
                            <dt>Experience</dt>
                            <dd>{d.experienceYears}+ yrs</dd>
                          </div>
                        )}
                        {Boolean(d.firstVisitCharge) && (
                          <div>
                            <dt>First visit</dt>
                            <dd>₹{d.firstVisitCharge}</dd>
                          </div>
                        )}
                        {Boolean(d.languagesSpoken?.length) && (
                          <div>
                            <dt>Speaks</dt>
                            <dd>{d.languagesSpoken.join(", ")}</dd>
                          </div>
                        )}
                      </dl>
                    )}

                    <div className="hp-doc-actions">
                      <Link
                        className="pt-btn pt-btn--pri"
                        href={buildDoctorBookingHref(d.slug, true)}
                      >
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-cal-check" />
                        </svg>
                        Book appointment
                      </Link>
                      <Link
                        className="pt-lnk"
                        href={buildDoctorBookingHref(d.slug, false)}
                      >
                        View profile
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-arrow-r" />
                        </svg>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>

            {!sortedDoctors.length && (
              <p className="hp-empty">
                No doctors are taking online bookings right now.{" "}
                {phone && <a href={`tel:+91${phone}`}>Call +91 {phone}</a>}
              </p>
            )}
          </div>
        </section>

        {/* ═════════════ FACILITIES ═════════════ */}
        {(Boolean(hospital.accreditations?.length) ||
          Boolean(facilities.length)) && (
          <section className="hp-sec hp-sec--tint" id="facilities">
            <div className="hp-wrap">
              <div className="hp-sec-head">
                <p className="hp-eyebrow">What you’ll find here</p>
                <h2>Facilities</h2>
              </div>

              {Boolean(hospital.accreditations?.length) && (
                <ul className="hp-accred">
                  {hospital.accreditations.map((a) => (
                    <li key={a}>
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-award" />
                      </svg>
                      {a}
                    </li>
                  ))}
                </ul>
              )}

              {Boolean(facilities.length) && (
                <ul className="hp-facs">
                  {facilities.map((f) => (
                    <li key={f}>
                      <span className="hp-fac-ic" aria-hidden="true">
                        <svg className="i i-sm">
                          <use href={`#ic-${itemIcon(f)}`} />
                        </svg>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* ═════════════ GALLERY ═════════════ */}
        {galleryImages.length > 0 && (
          <section className="hp-sec" id="gallery">
            <div className="hp-wrap">
              <div className="hp-sec-head">
                <p className="hp-eyebrow">A look inside</p>
                <h2>{hospital.name}</h2>
              </div>
              <ul className="hp-gallery">
                {galleryImages.map((img) => {
                  const resolved = resolveImageUrl(img);
                  return (
                    <li key={img}>
                      <button
                        type="button"
                        onClick={() => openPhoto(resolved)}
                        aria-label="View photo full size"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolved}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          onError={() => dropGalleryImage(img)}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {/* ═════════════ VISIT ═════════════ */}
        <section className="hp-sec hp-sec--tint" id="visit">
          <div className="hp-wrap hp-visit">
            <div className="hp-visit-card">
              <p className="hp-eyebrow">Visit us</p>
              <h2>Finding us</h2>
              <address>
                <strong>{hospital.name}</strong>
                {addressLine && <span>{addressLine}</span>}
              </address>
              {hospital.landmarkDirections && (
                <p className="hp-landmark">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-pin" />
                  </svg>
                  {hospital.landmarkDirections}
                </p>
              )}
              <div className="hp-visit-actions">
                <a
                  className="pt-btn pt-btn--pri"
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-send" />
                  </svg>
                  Directions
                </a>
                {phone && (
                  <a
                    className="pt-btn pt-btn--ghost"
                    href={`tel:+91${phone}`}
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-phone" />
                    </svg>
                    Call reception
                  </a>
                )}
              </div>
              {scheduleRuns.length > 0 && (
                <dl className="hp-hours">
                  {scheduleRuns.map((run) => (
                    <div
                      key={run.label}
                      className={!run.open ? "is-closed" : undefined}
                    >
                      <dt>{run.label}</dt>
                      <dd>{run.hours}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="hp-map">
              <iframe
                src={mapUrl}
                title={`${hospital.name} on Google Maps`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      {/* ═════════════ FOOTER ═════════════ */}
      <footer className="hp-ftr">
        <div className="hp-wrap hp-ftr-in">
          <div className="hp-ftr-brand">
            <p className="hp-ftr-name">{hospital.name}</p>
            {addressLine && <p>{addressLine}</p>}
          </div>
          <ul className="hp-ftr-links">
            {phone && (
              <li>
                <a href={`tel:+91${phone}`}>
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-phone" />
                  </svg>
                  +91 {phone}
                </a>
              </li>
            )}
            {hospital.email && (
              <li>
                <a href={`mailto:${hospital.email}`}>
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-mail" />
                  </svg>
                  {hospital.email}
                </a>
              </li>
            )}
            <li>
              <Link href={buildCancelBookingHref()}>
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-x" />
                </svg>
                Cancel a booking
              </Link>
            </li>
          </ul>
          <PublicCredit owner={hospital.name} />
        </div>
      </footer>

      {/* Phones: call, WhatsApp and primary CTA */}
      <nav className="hp-mbar" aria-label="Quick actions">
        {phone && (
          <a
            className="hp-mbar-ic"
            href={`tel:+91${phone}`}
            aria-label="Call us"
          >
            <svg className="i" aria-hidden="true">
              <use href="#ic-phone" />
            </svg>
          </a>
        )}
        {whatsappHref && (
          <a
            className="hp-mbar-ic"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message us on WhatsApp"
          >
            <svg className="i" aria-hidden="true">
              <use href="#ic-wa" />
            </svg>
          </a>
        )}
        <button
          type="button"
          className="pt-btn pt-btn--pri hp-mbar-book"
          onClick={() => scrollTo("doctors")}
        >
          <svg className="i i-sm" aria-hidden="true">
            <use href="#ic-stetho" />
          </svg>
          {primaryCta}
        </button>
      </nav>

      {/* Native modal lightbox */}
      <dialog
        ref={photoDialogRef}
        className="hp-lightbox"
        aria-label="Photo"
        onClose={() => setLightbox(null)}
        onClick={(e) => {
          if (e.target === photoDialogRef.current) {
            photoDialogRef.current.close();
          }
        }}
      >
        <button
          type="button"
          className="hp-lightbox-x"
          onClick={() => photoDialogRef.current?.close()}
          aria-label="Close"
        >
          <svg className="i" aria-hidden="true">
            <use href="#ic-x" />
          </svg>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {lightbox && <img src={lightbox} alt="" />}
      </dialog>
    </div>
  );
}

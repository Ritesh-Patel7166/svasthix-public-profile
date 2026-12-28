"use client";
/* eslint-disable @next/next/no-img-element */

import { CSSProperties } from "react";
import Link from "next/link";
import { PublicCredit } from "@/components/PublicCredit";
import type { DoctorViewModel } from "../doctor-view-model";

function cols(n: number, max: number): number {
  if (n <= max) return n;
  for (let c = max; c > 1; c--) if (n % c === 0) return c;
  return max;
}

export function BentoCanvasTemplate({ pg }: { pg: DoctorViewModel }) {
  const { doctor, hospital, liveTokenMirror } = pg;
  const logoSrc = !pg.logoFailed ? pg.resolveImageUrl(hospital?.logoURL) : "";
  const doctorPhoto = !pg.doctorPhotoFailed
    ? pg.resolveImageUrl(doctor.profileImage)
    : "";
  const gallery = pg.galleryImages.slice(0, 5);
  const initials = pg.doctorDisplayName
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const hasReviews = pg.testimonials.length > 0 || pg.hasRating;
  const hasFaqs = Boolean(doctor.faqs?.length);

  return (
    <div className="tpl-bc">
      <div className="bc-page">
        {/* Canvas ornament */}
        <div className="bc-art" aria-hidden="true">
          <span className="bc-blob bc-b1" />
          <span className="bc-blob bc-b2" />
          <span className="bc-blob bc-b3" />
          <span className="bc-blob bc-b4" />
          <span className="bc-blob bc-b5" />
          <span className="bc-dots bc-d1" />
          <span className="bc-dots bc-d2" />
          <span className="bc-dots bc-d3" />
          <svg className="bc-rings bc-r1" viewBox="0 0 600 600">
            <circle cx="300" cy="300" r="290" />
            <circle cx="300" cy="300" r="226" />
            <circle cx="300" cy="300" r="162" />
            <circle cx="300" cy="300" r="98" />
          </svg>
          <svg className="bc-rings bc-r2" viewBox="0 0 600 600">
            <circle cx="300" cy="300" r="290" />
            <circle cx="300" cy="300" r="210" />
            <circle cx="300" cy="300" r="130" />
          </svg>
          <svg className="bc-rings bc-r3" viewBox="0 0 600 600">
            <circle cx="300" cy="300" r="290" />
            <circle cx="300" cy="300" r="226" />
            <circle cx="300" cy="300" r="162" />
          </svg>
        </div>

        {/* ═════════════ HEADER ═════════════ */}
        <header className={`bc-hdr${pg.isStuck ? " is-stuck" : ""}`}>
          <div className="bc-hdr-card">
            <button
              type="button"
              className="bc-brand"
              onClick={() => pg.scrollTo("top")}
              aria-label={`${hospital?.name || pg.doctorDisplayName} — back to top`}
            >
              <span className="bc-mark" aria-hidden="true">
                {logoSrc ? (
                  <img src={logoSrc} alt="" onError={pg.onLogoError} />
                ) : (
                  <svg className="i">
                    <use href="#ic-plus" />
                  </svg>
                )}
              </span>
              <span className="bc-brand-txt">
                <span className="bc-brand-t">
                  {hospital?.name || pg.doctorDisplayName}
                </span>
                {doctor.specialty && (
                  <span className="bc-brand-s">{doctor.specialty}</span>
                )}
              </span>
            </button>

            <div className="bc-hdr-cta">
              {pg.phone && (
                <a
                  className="bc-hdr-tel"
                  href={`tel:+91${pg.phone}`}
                  aria-label={`Call us on ${pg.phone}`}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-phone" />
                  </svg>
                  <span>{pg.phone}</span>
                </a>
              )}
              <button
                type="button"
                className="pt-btn pt-btn--pri bc-hdr-book"
                onClick={pg.openBooking}
              >
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-cal-check" />
                </svg>
                Book Appointment
              </button>
            </div>

            {pg.navItems.length > 1 && (
              <nav className="pg-nav bc-nav" aria-label="Sections">
                {pg.navItems.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    aria-current={
                      pg.activeSection === n.id ? "true" : undefined
                    }
                    onClick={() => pg.scrollTo(n.id)}
                  >
                    {n.label}
                  </button>
                ))}
              </nav>
            )}
          </div>
        </header>

        <main id="top" className="bc-main">
          {/* ═════════════ HERO ═════════════ */}
          <div className="bc-cluster bc-cluster--first">
            <div className="bc-bento">
              <section
                className="bc-card bc-hero bc-c12"
                aria-label={pg.doctorDisplayName}
              >
                <div className="bc-hero-txt">
                  {hospital?.name && (
                    <span className="bc-eyebrow">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-pin" />
                      </svg>
                      {hospital.name}
                      {hospital.cityName ? ` · ${hospital.cityName}` : ""}
                    </span>
                  )}
                  <h1>{pg.doctorDisplayName}</h1>
                  {doctor.specialty && (
                    <p className="bc-hero-spec">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-stetho" />
                      </svg>
                      {doctor.specialty}
                    </p>
                  )}
                  {pg.degrees.length > 0 && (
                    <ul className="bc-chips" aria-label="Qualifications">
                      {pg.degrees.map((d, idx) => (
                        <li key={`${d}-${idx}`}>
                          {idx === 0 && (
                            <svg className="i i-sm" aria-hidden="true">
                              <use href="#ic-cap" />
                            </svg>
                          )}
                          {d}
                        </li>
                      ))}
                    </ul>
                  )}
                  {doctor.tagline && (
                    <p className="bc-hero-bio">{doctor.tagline}</p>
                  )}

                  <div className="bc-hero-acts">
                    <button
                      type="button"
                      className="pt-btn pt-btn--pri"
                      onClick={pg.openBooking}
                    >
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-cal-check" />
                      </svg>
                      Book Appointment
                    </button>
                    {pg.phone && (
                      <a
                        className="pt-btn pt-btn--ghost"
                        href={`tel:+91${pg.phone}`}
                      >
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-phone" />
                        </svg>
                        Call {pg.phone}
                      </a>
                    )}
                  </div>

                  <p className="bc-next" aria-live="polite">
                    <span
                      className={`bc-dot${!pg.nextFree ? " is-off" : ""}`}
                      aria-hidden="true"
                    />
                    {doctor.isPublicBookingEnabled === false ? (
                      <span>Online booking is paused — please call us</span>
                    ) : !pg.nextFreeKnown ? (
                      <span>Checking availability…</span>
                    ) : pg.nextFree ? (
                      <span>
                        Next free slot: <b>{pg.nextFree}</b>
                      </span>
                    ) : (
                      <span>
                        No online slots in the next 7 days — please call us
                      </span>
                    )}
                  </p>
                </div>

                <div className="bc-port">
                  <div className="bc-port-stage">
                    <svg
                      className="bc-port-rings"
                      viewBox="0 0 400 400"
                      aria-hidden="true"
                    >
                      <circle cx="200" cy="200" r="198" />
                      <circle cx="200" cy="200" r="172" />
                      <circle cx="200" cy="200" r="146" />
                    </svg>
                    <div className="bc-port-circle">
                      {doctorPhoto ? (
                        <img
                          src={doctorPhoto}
                          alt={`Portrait of ${pg.doctorDisplayName}`}
                          width={800}
                          height={800}
                          onError={pg.onDoctorPhotoError}
                        />
                      ) : (
                        <span className="bc-port-ini" aria-hidden="true">
                          {initials}
                        </span>
                      )}
                    </div>
                  </div>
                  {doctor.registrationNumber && (
                    <div className="bc-port-badge">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-shield" />
                      </svg>
                      <span>
                        <b>Registered practitioner</b>
                        <small>{doctor.registrationNumber}</small>
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {(pg.trustCards.length > 0 ||
                pg.showLiveQueue ||
                pg.leaveNotices.length > 0) && (
                <section
                  className="bc-card bc-c12"
                  aria-labelledby="bc-glance-h"
                >
                  <div className="bc-sec-head">
                    <span className="bc-eyebrow" id="bc-glance-h">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-info" />
                      </svg>
                      At a glance
                    </span>
                  </div>
                  {pg.trustCards.length > 0 && (
                    <ul
                      className="bc-grid bc-grid--glance"
                      data-count={pg.trustCards.length}
                    >
                      {pg.trustCards.map((c) => (
                        <li className="bc-tile bc-fact" key={c.key}>
                          <span className="bc-disc" aria-hidden="true">
                            <svg className="i">
                              <use href={`#ic-${c.icon}`} />
                            </svg>
                          </span>
                          <span className="bc-tile-txt">
                            <span className="bc-key">{c.key}</span>
                            <span className="bc-val">
                              {c.value}
                              {c.sub && <small>{c.sub}</small>}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {pg.showLiveQueue && liveTokenMirror && (
                    <p className="bc-strip">
                      <span className="bc-dot" aria-hidden="true" />
                      <span>
                        {doctor.statusMessage} · Now serving token{" "}
                        <b>{liveTokenMirror.currentTokenServing || "—"}</b> ·{" "}
                        {liveTokenMirror.patientsInQueue} waiting
                      </span>
                    </p>
                  )}
                  {pg.leaveNotices.length > 0 && (
                    <p className="bc-strip bc-strip--warm">
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-info" />
                      </svg>
                      <span>
                        <b>{pg.doctorDisplayName} is away:</b>{" "}
                        {pg.leaveNotices.join(" · ")}
                      </span>
                    </p>
                  )}
                </section>
              )}
            </div>
          </div>

          {/* ═════════════ ABOUT ═════════════ */}
          {pg.showAbout && (
            <div className="bc-cluster">
              <div className="bc-bento">
                <section className="bc-card bc-c12" id="about">
                  <div className="bc-sec-head">
                    <span className="bc-eyebrow">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-user" />
                      </svg>
                      About
                    </span>
                    <h2>
                      {pg.heading("about", `About ${pg.doctorDisplayName}`)}
                    </h2>
                  </div>
                  <div
                    className={`bc-about${!doctor.bio || !pg.facts.length ? " is-single" : ""}`}
                  >
                    {doctor.bio && <p className="bc-bio">{doctor.bio}</p>}
                    {pg.facts.length > 0 && (
                      <div>
                        <h3 className="bc-sub">
                          <svg className="i i-sm" aria-hidden="true">
                            <use href="#ic-cap" />
                          </svg>
                          Qualifications
                        </h3>
                        <ul className="bc-qual">
                          {pg.facts.map((f, i) => (
                            <li className="bc-tile" key={`${f.title}-${i}`}>
                              <span className="bc-num" aria-hidden="true">
                                {f.icon === "cap" ? (
                                  `${i + 1 < 10 ? "0" : ""}${i + 1}`
                                ) : (
                                  <svg className="i i-sm">
                                    <use href={`#ic-${f.icon}`} />
                                  </svg>
                                )}
                              </span>
                              <span className="bc-tile-txt">
                                <b>{f.title}</b>
                                {f.detail && <span>{f.detail}</span>}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ═════════════ SERVICES ═════════════ */}
          {pg.showServices && (
            <div className="bc-cluster">
              <div className="bc-bento">
                <section className="bc-card bc-c12" id="services">
                  <div className="bc-sec-head">
                    <span className="bc-eyebrow">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-stetho" />
                      </svg>
                      {pg.heading("servicesEyebrow", "Services")}
                    </span>
                    <h2>{pg.heading("services", "Treatments & services")}</h2>
                  </div>
                  <div
                    className="bc-grid bc-grid--svc"
                    style={
                      {
                        "--bc-cols": cols(
                          (doctor.servicesList || []).length,
                          3
                        ),
                      } as CSSProperties
                    }
                  >
                    {(doctor.servicesList || []).map((s, idx) => {
                      const title = s.name || s.title || "";
                      const showImg =
                        Boolean(s.imageUrl) && !pg.failedServiceImages.has(idx);
                      return (
                        <article
                          className="bc-tile bc-svc bc-lift"
                          key={`${title}-${idx}`}
                        >
                          <div
                            className={`bc-svc-media${!showImg ? " is-broken" : ""}`}
                          >
                            {showImg && (
                              <img
                                src={pg.resolveImageUrl(s.imageUrl)}
                                alt=""
                                width={640}
                                height={360}
                                loading="lazy"
                                onLoad={(e) => pg.onServiceImageLoad(e, idx)}
                                onError={() => pg.onServiceImageError(idx)}
                              />
                            )}
                            <span className="bc-svc-ph" aria-hidden="true">
                              <svg className="i">
                                <use href={`#ic-${pg.itemIcon(title)}`} />
                              </svg>
                            </span>
                          </div>
                          <div className="bc-svc-body">
                            <h3>{title}</h3>
                            {s.description && <p>{s.description}</p>}
                            <div className="bc-svc-foot">
                              {Number(s.price) > 0 && (
                                <span className="bc-svc-price">
                                  <span className="bc-key">Fee</span>₹{s.price}
                                </span>
                              )}
                              <button
                                type="button"
                                className="bc-svc-book"
                                onClick={pg.openBooking}
                                aria-label={`Book an appointment for ${title}`}
                              >
                                Book{" "}
                                <svg className="i i-sm" aria-hidden="true">
                                  <use href="#ic-arrow-r" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ═════════════ CONDITIONS ═════════════ */}
          {Boolean(doctor.expertiseTags?.length) && (
            <div className="bc-cluster">
              <div className="bc-bento">
                <section className="bc-card bc-c12" id="conditions">
                  <div className="bc-sec-head">
                    <span className="bc-eyebrow">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-check-c" />
                      </svg>
                      Conditions
                    </span>
                    <h2>{pg.heading("conditions", "Conditions treated")}</h2>
                  </div>
                  <ul
                    className="bc-grid bc-grid--tags"
                    style={
                      {
                        "--bc-cols": cols(
                          (doctor.expertiseTags || []).length,
                          4
                        ),
                      } as CSSProperties
                    }
                  >
                    {(doctor.expertiseTags || []).map((t) => (
                      <li className="bc-tile bc-treat" key={t}>
                        <span className="bc-ring" aria-hidden="true">
                          <svg className="i">
                            <use href={`#ic-${pg.itemIcon(t)}`} />
                          </svg>
                        </span>
                        <h3>{t}</h3>
                      </li>
                    ))}
                  </ul>

                  {Boolean(doctor.whenToConsult?.length) && (
                    <div className="bc-subsec">
                      <h3 className="bc-sub">
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-cal-check" />
                        </svg>
                        {pg.heading("whenToConsult", "When to book a visit")}
                      </h3>
                      <ul className="bc-checks">
                        {(doctor.whenToConsult || []).map((item) => (
                          <li key={item}>
                            <svg className="i i-sm" aria-hidden="true">
                              <use href="#ic-check-c" />
                            </svg>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ═════════════ FACILITIES ═════════════ */}
          {pg.showClinic && (
            <div className="bc-cluster">
              <div className="bc-bento">
                <section className="bc-card bc-c12" id="clinic">
                  <div className="bc-sec-head">
                    <span className="bc-eyebrow">
                      <svg className="i" aria-hidden="true">
                        <use href="#ic-lounge" />
                      </svg>
                      Facilities
                    </span>
                    <h2>
                      {pg.heading(
                        "clinic",
                        hospital?.name ? `At ${hospital.name}` : "Our facilities"
                      )}
                    </h2>
                  </div>

                  {Boolean(doctor.clinicAmenities?.length) && (
                    <ul
                      className="bc-grid bc-grid--fac"
                      style={
                        {
                          "--bc-cols": cols(
                            (doctor.clinicAmenities || []).length,
                            4
                          ),
                        } as CSSProperties
                      }
                    >
                      {(doctor.clinicAmenities || []).map((a) => (
                        <li className="bc-tile bc-fac" key={a}>
                          <span className="bc-disc" aria-hidden="true">
                            <svg className="i">
                              <use href={`#ic-${pg.itemIcon(a)}`} />
                            </svg>
                          </span>
                          <span className="bc-fac-t">{a}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {Boolean(doctor.acceptedInsurances?.length) && (
                    <div className="bc-subsec">
                      <h3 className="bc-sub">
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-shield" />
                        </svg>
                        Insurance accepted
                      </h3>
                      <ul className="bc-pills">
                        {(doctor.acceptedInsurances || []).map((ins) => (
                          <li key={ins}>{ins}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {pg.showGallery && (
                    <div className="bc-subsec">
                      <h3 className="bc-sub">
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-eye" />
                        </svg>
                        Photos
                      </h3>
                      <div className="bc-gal" data-count={gallery.length}>
                        {gallery.map((img, i) => (
                          <figure className="bc-shot" key={img}>
                            <img
                              src={pg.resolveImageUrl(img)}
                              alt={`Photo ${i + 1} of ${hospital?.name || "our premises"}`}
                              loading="lazy"
                              onError={() => pg.onGalleryImageError(img)}
                            />
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ═════════════ REVIEWS | FAQ ═════════════ */}
          {(hasReviews || hasFaqs) && (
            <div className="bc-cluster">
              <div className="bc-bento">
                {hasReviews && (
                  <section
                    className={`bc-card ${hasFaqs ? "bc-c6" : "bc-c12"}`}
                    id="reviews"
                  >
                    <div className="bc-sec-head">
                      <span className="bc-eyebrow">
                        <svg className="i" aria-hidden="true">
                          <use href="#ic-chat" />
                        </svg>
                        Patients
                      </span>
                      <h2>{pg.heading("testimonials", "What patients say")}</h2>
                      {pg.hasRating && (
                        <p className="bc-rating">
                          <svg className="i i-sm" aria-hidden="true">
                            <use href="#ic-star" />
                          </svg>
                          <span>
                            <b>{Number(doctor.googleRating).toFixed(1)}</b> on
                            Google
                            {pg.reviewCountLabel
                              ? ` · ${pg.reviewCountLabel}`
                              : ""}
                          </span>
                          {doctor.googleReviewUrl && (
                            <a
                              href={doctor.googleReviewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Read reviews
                            </a>
                          )}
                        </p>
                      )}
                    </div>
                    {pg.testimonials.length > 0 && (
                      <div className={`bc-quotes${!hasFaqs ? " is-row" : ""}`}>
                        {pg.testimonials.map((t, idx) => (
                          <figure
                            className="bc-tile bc-quote"
                            key={`${t.name}-${idx}`}
                          >
                            <blockquote>{t.quote}</blockquote>
                            <figcaption>
                              <b>{t.name}</b>
                              {t.relation && <span>{t.relation}</span>}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {hasFaqs && (
                  <section
                    className={`bc-card ${hasReviews ? "bc-c6" : "bc-c12"}`}
                    id="faq"
                  >
                    <div className="bc-sec-head">
                      <span className="bc-eyebrow">
                        <svg className="i" aria-hidden="true">
                          <use href="#ic-info" />
                        </svg>
                        {pg.heading("faqEyebrow", "Questions")}
                      </span>
                      <h2>{pg.heading("faq", "Common questions")}</h2>
                    </div>
                    <div className="bc-faq">
                      {(doctor.faqs || []).map((f, idx) => (
                        <details
                          className="bc-tile"
                          key={`${f.question}-${idx}`}
                        >
                          <summary>
                            {f.question}
                            <svg className="i i-sm" aria-hidden="true">
                              <use href="#ic-chev-d" />
                            </svg>
                          </summary>
                          <p>{f.answer}</p>
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}

          {/* ═════════════ BOOKING | RATHER TALK ═════════════ */}
          <div className="bc-cluster">
            <div className="bc-bento">
              <section
                className={`bc-card bc-card--deep bc-cta ${pg.phone || pg.whatsappHref ? "bc-c8" : "bc-c12"}`}
                aria-label="Book an appointment"
              >
                <svg
                  className="bc-card-art bc-cta-rings"
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                >
                  <circle cx="200" cy="200" r="190" />
                  <circle cx="200" cy="200" r="142" />
                  <circle cx="200" cy="200" r="94" />
                  <circle cx="200" cy="200" r="46" />
                </svg>
                <span className="bc-eyebrow">
                  <svg className="i" aria-hidden="true">
                    <use href="#ic-cal-check" />
                  </svg>
                  Appointments
                </span>
                <h2>Book an appointment online</h2>
                <p className="bc-lead">
                  Pick a time and verify your mobile number. No account and no
                  online payment.
                </p>
                <div className="bc-cta-acts">
                  <button
                    type="button"
                    className="pt-btn bc-btn-on-deep"
                    onClick={pg.openBooking}
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-cal-check" />
                    </svg>
                    Book Appointment
                  </button>
                </div>
                <p className="bc-cta-note">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-lock" />
                  </svg>
                  Your number is used only for this appointment.
                </p>
              </section>

              {(pg.phone || pg.whatsappHref) && (
                <section
                  className="bc-card bc-quick bc-c4"
                  aria-labelledby="bc-quick-h"
                >
                  <span className="bc-eyebrow">
                    <svg className="i" aria-hidden="true">
                      <use href="#ic-phone" />
                    </svg>
                    Contact
                  </span>
                  <h2 id="bc-quick-h">Rather talk to someone?</h2>
                  <div className="bc-quick-acts">
                    {pg.phone && (
                      <a
                        className="pt-btn pt-btn--pri pt-btn--block"
                        href={`tel:+91${pg.phone}`}
                      >
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-phone" />
                        </svg>
                        Call {pg.phone}
                      </a>
                    )}
                    {pg.whatsappHref && (
                      <a
                        className="pt-btn bc-btn-wa pt-btn--block"
                        href={pg.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-wa" />
                        </svg>
                        WhatsApp us
                      </a>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>

          {/* ═════════════ VISIT | MAP ═════════════ */}
          <div className="bc-cluster">
            <section className="bc-bento" id="visit">
              <div className="bc-card bc-visit bc-c5">
                <div className="bc-sec-head">
                  <span className="bc-eyebrow">
                    <svg className="i" aria-hidden="true">
                      <use href="#ic-pin" />
                    </svg>
                    Visit us
                  </span>
                  <h2>Where to find us</h2>
                </div>
                <address className="bc-addr">
                  <span className="bc-disc" aria-hidden="true">
                    <svg className="i">
                      <use href="#ic-pin" />
                    </svg>
                  </span>
                  <span>
                    <b>{hospital?.name}</b>
                    {pg.addressLine && <span>{pg.addressLine}</span>}
                    {doctor.landmarkDirections && (
                      <span>{doctor.landmarkDirections}</span>
                    )}
                  </span>
                </address>

                {doctor.sectionVisibility?.showTimings !== false && (
                  <>
                    <h3 className="bc-sub">
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-clock" />
                      </svg>
                      Opening hours
                    </h3>
                    <dl className="bc-hrs" aria-label="Opening hours">
                      {pg.hoursRuns.map((r) => (
                        <div
                          key={r.label}
                          className={[
                            !r.open ? "is-closed" : "",
                            r.today ? "is-today" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          <dt>
                            {r.label}
                            {r.today && <span>Today</span>}
                          </dt>
                          <dd>{r.hours}</dd>
                        </div>
                      ))}
                      {doctor.hasBreakTime &&
                        doctor.breakStartTime &&
                        doctor.breakEndTime && (
                          <div>
                            <dt>Break</dt>
                            <dd>
                              {pg.formatTime(doctor.breakStartTime)} –{" "}
                              {pg.formatTime(doctor.breakEndTime)}
                            </dd>
                          </div>
                        )}
                    </dl>
                  </>
                )}

                <div className="bc-visit-acts">
                  {pg.phone && (
                    <a
                      className="pt-btn pt-btn--pri"
                      href={`tel:+91${pg.phone}`}
                    >
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-phone" />
                      </svg>
                      Call us
                    </a>
                  )}
                  <a
                    className="pt-btn pt-btn--ghost"
                    href={pg.directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-pin" />
                    </svg>
                    Get directions
                  </a>
                </div>
                {(doctor.landlineNumber || doctor.contactEmail) && (
                  <ul className="bc-contacts">
                    {doctor.landlineNumber && (
                      <li>
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-phone" />
                        </svg>
                        <a href={`tel:${doctor.landlineNumber}`}>
                          {doctor.landlineNumber}
                        </a>
                      </li>
                    )}
                    {doctor.contactEmail && (
                      <li>
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-mail" />
                        </svg>
                        <a href={`mailto:${doctor.contactEmail}`}>
                          {doctor.contactEmail}
                        </a>
                      </li>
                    )}
                  </ul>
                )}
              </div>

              <div className="bc-card bc-card--flush bc-map bc-c7">
                <iframe
                  src={pg.mapUrl}
                  title={`Map showing ${hospital?.name || "our location"}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </section>
          </div>

          {doctor.customHtmlContent && (
            <div className="bc-cluster">
              <div className="bc-bento">
                <section
                  className="bc-card bc-custom bc-c12"
                  dangerouslySetInnerHTML={{
                    __html: doctor.customHtmlContent,
                  }}
                />
              </div>
            </div>
          )}
        </main>

        {/* ═════════════ FOOTER ═════════════ */}
        <div className="bc-cluster bc-cluster--foot">
          <div className="bc-bento">
            <footer className="bc-card bc-card--deep bc-ftr bc-c12">
              <svg
                className="bc-card-art bc-ftr-rings"
                viewBox="0 0 400 400"
                aria-hidden="true"
              >
                <circle cx="200" cy="200" r="190" />
                <circle cx="200" cy="200" r="142" />
                <circle cx="200" cy="200" r="94" />
              </svg>
              <div className="bc-ftr-grid">
                <div>
                  <div className="bc-ftr-brand">
                    <span className="bc-mark" aria-hidden="true">
                      <svg className="i">
                        <use href="#ic-plus" />
                      </svg>
                    </span>
                    <span className="bc-ftr-name">{hospital?.name}</span>
                  </div>
                  <p>
                    {pg.doctorDisplayName}
                    {doctor.specialty ? ` — ${doctor.specialty}` : ""}
                    {doctor.degrees ? `. ${doctor.degrees}` : ""}
                  </p>
                  {doctor.registrationNumber && (
                    <div className="bc-ftr-reg">
                      <b>
                        {doctor.registrationCouncil ||
                          "Medical council registration"}
                      </b>
                      Registration {doctor.registrationNumber}
                      {doctor.systemOfMedicine
                        ? ` · ${doctor.systemOfMedicine}`
                        : ""}
                    </div>
                  )}
                </div>
                <div>
                  <h3>Quick links</h3>
                  <ul>
                    {pg.navItems.map((n) => (
                      <li key={n.id}>
                        <button type="button" onClick={() => pg.scrollTo(n.id)}>
                          {n.label}
                        </button>
                      </li>
                    ))}
                    <li>
                      <Link
                        href={`/booking/cancel?from=${encodeURIComponent(pg.identifier)}`}
                      >
                        Cancel a booking
                      </Link>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3>Contact</h3>
                  <ul>
                    {pg.addressLine && (
                      <li className="bc-ftr-text">{pg.addressLine}</li>
                    )}
                    {pg.phone && (
                      <li>
                        <a href={`tel:+91${pg.phone}`}>Phone {pg.phone}</a>
                      </li>
                    )}
                    {pg.workingDaysLine && (
                      <li className="bc-ftr-text">
                        {pg.workingDaysLine} · {pg.hoursLine}
                      </li>
                    )}
                    {pg.socialEntries.map((s) => (
                      <li key={s.key}>
                        <a
                          className="pt-social"
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <svg className="i" aria-hidden="true">
                            <use href={`#ic-${s.key}`} />
                          </svg>
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="bc-ftr-base">
                <PublicCredit owner={hospital?.name || pg.doctorDisplayName} />
              </div>
            </footer>
          </div>
        </div>
      </div>

      {/* ═════════════ MOBILE BOTTOM BAR ═════════════ */}
      <nav className="bc-mbar" aria-label="Quick actions">
        {pg.phone && (
          <a
            className="bc-mbar-ic"
            href={`tel:+91${pg.phone}`}
            aria-label="Call us"
          >
            <svg className="i" aria-hidden="true">
              <use href="#ic-phone" />
            </svg>
          </a>
        )}
        {pg.whatsappHref && (
          <a
            className="bc-mbar-ic bc-mbar-ic--wa"
            href={pg.whatsappHref}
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
          className="bc-mbar-book"
          onClick={pg.openBooking}
        >
          <svg className="i i-sm" aria-hidden="true">
            <use href="#ic-cal-check" />
          </svg>
          Book Appointment
        </button>
      </nav>
    </div>
  );
}

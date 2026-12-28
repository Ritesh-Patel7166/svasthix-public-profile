"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { PublicCredit } from "@/components/PublicCredit";
import type { DoctorViewModel } from "../doctor-view-model";

export function WarmNaturalTemplate({ pg }: { pg: DoctorViewModel }) {
  const { doctor, hospital, liveTokenMirror } = pg;
  const logoSrc = !pg.logoFailed ? pg.resolveImageUrl(hospital?.logoURL) : "";
  const doctorPhoto = !pg.doctorPhotoFailed
    ? pg.resolveImageUrl(doctor.profileImage)
    : "";

  return (
    <div className="tpl-wn">
      {/* ═════════════ HEADER ═════════════ */}
      <header className={`wn-hdr${pg.isStuck ? " is-stuck" : ""}`}>
        <div className="wn-hdr-in">
          <button
            type="button"
            className="wn-brand"
            onClick={() => pg.scrollTo("top")}
            aria-label={`${hospital?.name || pg.doctorDisplayName} — back to top`}
          >
            <span className="wn-mark" aria-hidden="true">
              {logoSrc ? (
                <img src={logoSrc} alt="" onError={pg.onLogoError} />
              ) : (
                <svg className="i">
                  <use href="#ic-plus" />
                </svg>
              )}
            </span>
            <span className="wn-brand-txt">
              <span className="wn-brand-t">
                {hospital?.name || pg.doctorDisplayName}
              </span>
              {doctor.specialty && (
                <span className="wn-brand-s">{doctor.specialty}</span>
              )}
            </span>
          </button>

          <div className="wn-hdr-cta">
            {pg.phone && (
              <a
                className="wn-hdr-tel"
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
              className="pt-btn pt-btn--pri wn-hdr-book"
              onClick={pg.openBooking}
            >
              <svg className="i i-sm" aria-hidden="true">
                <use href="#ic-cal-check" />
              </svg>
              Book Appointment
            </button>
          </div>

          {pg.navItems.length > 1 && (
            <nav className="pg-nav" aria-label="Sections">
              {pg.navItems.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  aria-current={pg.activeSection === n.id ? "true" : undefined}
                  onClick={() => pg.scrollTo(n.id)}
                >
                  {n.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main id="top" className="wn-main">
        {/* ═════════════ HERO ═════════════ */}
        <section className="wn-hero">
          <div className="wn-deco" aria-hidden="true">
            <svg
              className="wn-blob"
              style={{
                right: "-14%",
                top: "-24%",
                width: "72%",
                minWidth: 520,
                opacity: 0.5,
              }}
              viewBox="0 0 600 600"
            >
              <path
                d="M300 20c120 0 200 80 230 180s-30 230-140 270S110 500 60 400-20 190 80 110 180 20 300 20Z"
                style={{ fill: "var(--pt-tint-3)" }}
                opacity=".55"
              />
            </svg>
            <svg
              className="wn-blob"
              style={{
                left: "-16%",
                bottom: "-30%",
                width: "58%",
                minWidth: 420,
                opacity: 0.45,
              }}
              viewBox="0 0 500 500"
            >
              <path
                d="M250 15c110 25 190 90 215 190s-45 200-150 250S80 470 35 370 15 150 110 70 140-10 250 15Z"
                style={{ fill: "var(--pt-accent-soft)" }}
              />
            </svg>
            <svg
              className="wn-leaf"
              style={{ right: "5%", bottom: "9%", width: 150, opacity: 0.16 }}
              viewBox="0 0 120 120"
            >
              <path d="M20 100C24 52 54 22 104 16c-2 50-30 82-84 84Z" />
              <path d="M20 100C40 76 62 56 88 36" />
              <path d="M44 76c-2-10-1-20 2-28M58 62c8-1 16 0 24 3" />
            </svg>
          </div>
          <div className="wn-wrap">
            <div className="wn-hero-grid">
              <div className="wn-hero-txt">
                {hospital?.name && (
                  <span className="wn-eyebrow">
                    {hospital.name}
                    {hospital.cityName ? ` · ${hospital.cityName}` : ""}
                  </span>
                )}
                <h1>{pg.doctorDisplayName}</h1>
                {doctor.specialty && (
                  <p className="wn-spec">{doctor.specialty}</p>
                )}
                {pg.degrees.length > 0 && (
                  <ul className="wn-degrees" aria-label="Qualifications">
                    {pg.degrees.map((d, idx) => (
                      <li key={`${d}-${idx}`}>{d}</li>
                    ))}
                  </ul>
                )}
                {doctor.tagline && <p className="wn-lead">{doctor.tagline}</p>}

                <div className="wn-hero-acts">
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

                <p className="wn-next" aria-live="polite">
                  <span
                    className={`wn-pulse${!pg.nextFree ? " is-off" : ""}`}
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

              <div className="wn-port">
                <span className="wn-port-ring" aria-hidden="true" />
                <div className="wn-port-frame">
                  {doctorPhoto ? (
                    <img
                      src={doctorPhoto}
                      alt={`Portrait of ${pg.doctorDisplayName}`}
                      width={800}
                      height={864}
                      onError={pg.onDoctorPhotoError}
                    />
                  ) : (
                    <div className="wn-port-fallback" aria-hidden="true">
                      <svg className="i">
                        <use href="#ic-user" />
                      </svg>
                    </div>
                  )}
                </div>
                {(doctor.registrationNumber || pg.workingDaysLine) && (
                  <div className="wn-pcards">
                    {doctor.registrationNumber && (
                      <div className="wn-pcard">
                        <svg className="i" aria-hidden="true">
                          <use href="#ic-shield" />
                        </svg>
                        <span>
                          <b>{doctor.registrationNumber}</b>
                          <span>Registered practitioner</span>
                        </span>
                      </div>
                    )}
                    {pg.workingDaysLine && (
                      <div className="wn-pcard">
                        <svg className="i" aria-hidden="true">
                          <use href="#ic-clock" />
                        </svg>
                        <span>
                          <b>{pg.workingDaysLine}</b>
                          <span>{pg.hoursLine}</span>
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════ DETAILS BAND ═════════════ */}
        {(pg.trustCards.length > 0 ||
          pg.showLiveQueue ||
          pg.leaveNotices.length > 0) && (
          <section className="wn-trust" aria-label="Practice details">
            <div className="wn-wrap">
              {pg.trustCards.length > 0 && (
                <dl
                  className="wn-trust-grid"
                  data-count={pg.trustCards.length}
                >
                  {pg.trustCards.map((c) => (
                    <div className="wn-tcard" key={c.key}>
                      <span className="wn-disc" aria-hidden="true">
                        <svg className="i">
                          <use href={`#ic-${c.icon}`} />
                        </svg>
                      </span>
                      <div>
                        <dt>{c.key}</dt>
                        <dd>
                          {c.value}
                          {c.sub && <small>{c.sub}</small>}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              )}

              {pg.showLiveQueue && liveTokenMirror && (
                <p className="wn-note">
                  <span className="wn-pulse" aria-hidden="true" />
                  <span>
                    {doctor.statusMessage} · Now serving token{" "}
                    <b>{liveTokenMirror.currentTokenServing || "—"}</b> ·{" "}
                    {liveTokenMirror.patientsInQueue} waiting
                  </span>
                </p>
              )}
              {pg.leaveNotices.length > 0 && (
                <p className="wn-note wn-note--away">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>
                    <b>{pg.doctorDisplayName} is away:</b>{" "}
                    {pg.leaveNotices.join(" · ")}
                  </span>
                </p>
              )}
            </div>
          </section>
        )}

        {/* ═════════════ ABOUT ═════════════ */}
        {pg.showAbout && (
          <section className="wn-sec wn-about" id="about">
            <div className="wn-deco" aria-hidden="true">
              <svg
                className="wn-blob"
                style={{
                  right: "-12%",
                  top: "6%",
                  width: "46%",
                  minWidth: 340,
                  opacity: 0.5,
                }}
                viewBox="0 0 400 400"
              >
                <path
                  d="M200 10c90 10 160 70 180 155s-45 170-130 215S60 370 25 290 10 130 90 60 110 0 200 10Z"
                  style={{ fill: "var(--pt-tint-3)" }}
                />
              </svg>
              <svg
                className="wn-leaf"
                style={{ left: "-3%", bottom: "-4%", width: 200, opacity: 0.1 }}
                viewBox="0 0 120 120"
              >
                <path d="M20 100C24 52 54 22 104 16c-2 50-30 82-84 84Z" />
                <path d="M20 100C40 76 62 56 88 36" />
              </svg>
            </div>
            <div className="wn-wrap">
              <div
                className={`wn-about-grid${!doctor.bio || !pg.facts.length ? " is-single" : ""}`}
              >
                <div>
                  <div className="wn-sec-head">
                    <span className="wn-eyebrow">About</span>
                    <h2>
                      {pg.heading("about", `About ${pg.doctorDisplayName}`)}
                    </h2>
                  </div>
                  {doctor.bio && (
                    <blockquote className="wn-quote">
                      <p>{doctor.bio}</p>
                    </blockquote>
                  )}
                </div>
                {pg.facts.length > 0 && (
                  <ul className="wn-creds">
                    {pg.facts.map((f, idx) => (
                      <li key={`${f.title}-${idx}`}>
                        <span className="wn-disc" aria-hidden="true">
                          <svg className="i">
                            <use href={`#ic-${f.icon}`} />
                          </svg>
                        </span>
                        <span>
                          <b>{f.title}</b>
                          {f.detail && <span>{f.detail}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ═════════════ SERVICES ═════════════ */}
        {pg.showServices && (
          <section className="wn-sec wn-sec--white" id="services">
            <div className="wn-deco" aria-hidden="true">
              <svg
                className="wn-blob"
                style={{
                  left: "-10%",
                  top: "-8%",
                  width: "40%",
                  minWidth: 300,
                  opacity: 0.6,
                }}
                viewBox="0 0 400 400"
              >
                <path
                  d="M200 8c96 4 168 72 185 160s-52 176-140 216S52 356 22 272 20 112 100 48 104 4 200 8Z"
                  style={{ fill: "var(--pt-tint-2)" }}
                />
              </svg>
            </div>
            <div className="wn-wrap">
              <div className="wn-sec-head">
                <span className="wn-eyebrow">
                  {pg.heading("servicesEyebrow", "Services")}
                </span>
                <h2>{pg.heading("services", "Treatments & services")}</h2>
              </div>
              <div className="wn-svc-grid">
                {(doctor.servicesList || []).map((s, idx) => {
                  const title = s.name || s.title || "";
                  const showImg =
                    Boolean(s.imageUrl) && !pg.failedServiceImages.has(idx);
                  return (
                    <article className="wn-svc" key={`${title}-${idx}`}>
                      <div
                        className={`wn-svc-img${!showImg ? " is-broken" : ""}`}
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
                        <span className="wn-svc-ph" aria-hidden="true">
                          <svg className="i">
                            <use href={`#ic-${pg.itemIcon(title)}`} />
                          </svg>
                        </span>
                        {Number(s.price) > 0 && (
                          <span className="wn-svc-price">₹{s.price}</span>
                        )}
                      </div>
                      <div className="wn-svc-b">
                        <h3>{title}</h3>
                        {s.description && <p>{s.description}</p>}
                        <button
                          type="button"
                          className="pt-btn pt-btn--ghost wn-svc-book"
                          onClick={pg.openBooking}
                          aria-label={`Book an appointment for ${title}`}
                        >
                          <svg className="i i-sm" aria-hidden="true">
                            <use href="#ic-cal-check" />
                          </svg>
                          Book an appointment
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ═════════════ CONDITIONS ═════════════ */}
        {Boolean(doctor.expertiseTags?.length) && (
          <section className="wn-sec wn-treats" id="conditions">
            <div className="wn-deco" aria-hidden="true">
              <svg
                className="wn-blob"
                style={{
                  right: "-18%",
                  top: "-12%",
                  width: "60%",
                  minWidth: 420,
                  opacity: 0.6,
                }}
                viewBox="0 0 500 500"
              >
                <path
                  d="M250 12c112 16 196 86 218 186s-52 196-156 242S70 452 30 356 18 150 112 72 138-4 250 12Z"
                  style={{ fill: "var(--pt-tint)" }}
                />
              </svg>
              <svg
                className="wn-blob"
                style={{
                  left: "-10%",
                  bottom: "-16%",
                  width: "46%",
                  minWidth: 320,
                  opacity: 0.5,
                }}
                viewBox="0 0 400 400"
              >
                <path
                  d="M200 6c92 10 162 72 182 158s-48 172-134 214S58 350 26 268 18 112 98 46 108-4 200 6Z"
                  style={{ fill: "var(--pt-accent-soft)" }}
                />
              </svg>
            </div>
            <div className="wn-wrap">
              <div className="wn-sec-head">
                <span className="wn-eyebrow">Conditions</span>
                <h2>{pg.heading("conditions", "Conditions treated")}</h2>
              </div>
              <ul className="wn-treat-flow">
                {(doctor.expertiseTags || []).map((t) => (
                  <li className="wn-treat" key={t}>
                    <span className="wn-disc wn-disc--lg" aria-hidden="true">
                      <svg className="i">
                        <use href={`#ic-${pg.itemIcon(t)}`} />
                      </svg>
                    </span>
                    <h3>{t}</h3>
                  </li>
                ))}
              </ul>

              {Boolean(doctor.whenToConsult?.length) && (
                <div className="wn-consult">
                  <h3>{pg.heading("whenToConsult", "When to book a visit")}</h3>
                  <ul>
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
            </div>
          </section>
        )}

        {/* ═════════════ FACILITIES + PHOTOS ═════════════ */}
        {pg.showClinic && (
          <section className="wn-sec wn-sec--white" id="clinic">
            <div className="wn-deco" aria-hidden="true">
              <svg
                className="wn-blob"
                style={{
                  right: "-14%",
                  top: "-18%",
                  width: "52%",
                  minWidth: 360,
                  opacity: 0.55,
                }}
                viewBox="0 0 400 400"
              >
                <path
                  d="M200 8c94 10 166 72 184 158s-50 174-136 216S56 350 24 268 16 110 96 44 106-2 200 8Z"
                  style={{ fill: "var(--pt-tint-2)" }}
                />
              </svg>
              <svg
                className="wn-blob"
                style={{
                  left: "-12%",
                  bottom: "-22%",
                  width: "44%",
                  minWidth: 300,
                  opacity: 0.5,
                }}
                viewBox="0 0 400 400"
              >
                <path
                  d="M200 10c90 12 160 70 180 154s-48 170-132 212S58 344 28 264 18 112 96 48 110-2 200 10Z"
                  style={{ fill: "var(--pt-accent-soft)" }}
                />
              </svg>
            </div>
            <div className="wn-wrap">
              <div className="wn-sec-head">
                <span className="wn-eyebrow">Facilities</span>
                <h2>
                  {pg.heading(
                    "clinic",
                    hospital?.name ? `At ${hospital.name}` : "Our facilities"
                  )}
                </h2>
              </div>

              {Boolean(doctor.clinicAmenities?.length) && (
                <ul className="wn-fac-grid">
                  {(doctor.clinicAmenities || []).map((a) => (
                    <li className="wn-fac-item" key={a}>
                      <span className="wn-disc" aria-hidden="true">
                        <svg className="i">
                          <use href={`#ic-${pg.itemIcon(a)}`} />
                        </svg>
                      </span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              )}

              {Boolean(doctor.acceptedInsurances?.length) && (
                <div className="wn-ins">
                  <h3>Insurance accepted</h3>
                  <ul>
                    {(doctor.acceptedInsurances || []).map((ins) => (
                      <li key={ins}>{ins}</li>
                    ))}
                  </ul>
                </div>
              )}

              {pg.showGallery && (
                <div
                  className="wn-gal"
                  data-count={pg.galleryImages.slice(0, 5).length}
                >
                  {pg.galleryImages.slice(0, 5).map((img, i) => (
                    <figure className="wn-gal-item" key={img}>
                      <img
                        src={pg.resolveImageUrl(img)}
                        alt={`Photo ${i + 1} of ${hospital?.name || "our premises"}`}
                        loading="lazy"
                        onError={() => pg.onGalleryImageError(img)}
                      />
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═════════════ REVIEWS ═════════════ */}
        {(pg.testimonials.length > 0 || pg.hasRating) && (
          <section className="wn-sec" id="reviews">
            <div className="wn-wrap">
              <div className="wn-sec-head">
                <span className="wn-eyebrow">Patients</span>
                <h2>{pg.heading("testimonials", "What patients say")}</h2>
                {pg.hasRating && (
                  <p className="wn-rating">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-star" />
                    </svg>
                    <b>{Number(doctor.googleRating).toFixed(1)}</b> on Google
                    {pg.reviewCountLabel ? ` · ${pg.reviewCountLabel}` : ""}
                    {doctor.googleReviewUrl && (
                      <>
                        {" "}
                        <a
                          href={doctor.googleReviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Read reviews
                        </a>
                      </>
                    )}
                  </p>
                )}
              </div>
              {pg.testimonials.length > 0 && (
                <div className="wn-quotes">
                  {pg.testimonials.map((t, idx) => (
                    <figure className="wn-review" key={`${t.name}-${idx}`}>
                      <blockquote>{t.quote}</blockquote>
                      <figcaption>
                        <b>{t.name}</b>
                        {t.relation && <span>{t.relation}</span>}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═════════════ FAQ ═════════════ */}
        {Boolean(doctor.faqs?.length) && (
          <section className="wn-sec wn-sec--sand" id="faq">
            <div className="wn-wrap">
              <div className="wn-sec-head">
                <span className="wn-eyebrow">
                  {pg.heading("faqEyebrow", "Questions")}
                </span>
                <h2>{pg.heading("faq", "Common questions")}</h2>
              </div>
              <div className="wn-faq">
                {(doctor.faqs || []).map((f, idx) => (
                  <details key={`${f.question}-${idx}`}>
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
            </div>
          </section>
        )}

        {/* ═════════════ CTA BAND ═════════════ */}
        <section className="wn-sec wn-cta">
          <div className="wn-deco" aria-hidden="true">
            <svg
              className="wn-blob"
              style={{
                right: "-10%",
                top: "-40%",
                width: "60%",
                minWidth: 420,
                opacity: 0.12,
              }}
              viewBox="0 0 500 500"
            >
              <path
                d="M250 10c118 18 204 92 224 196s-58 204-166 250S64 464 24 364 20 150 118 70 132-8 250 10Z"
                fill="#FFFFFF"
              />
            </svg>
            <svg
              className="wn-leaf wn-leaf--on-deep"
              style={{ left: "3%", bottom: "8%", width: 170, opacity: 0.14 }}
              viewBox="0 0 120 120"
            >
              <path d="M20 100C24 52 54 22 104 16c-2 50-30 82-84 84Z" />
              <path d="M20 100C40 76 62 56 88 36" />
              <path d="M44 76c-2-10-1-20 2-28M58 62c8-1 16 0 24 3" />
            </svg>
          </div>
          <div className="wn-wrap">
            <div className="wn-cta-grid">
              <div>
                <span className="wn-eyebrow">Appointments</span>
                <h2>Book an appointment online</h2>
                <p className="wn-cta-lead">
                  Pick a time and verify your mobile number. No account and no
                  online payment.
                </p>
                <p className="wn-cta-note">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-lock" />
                  </svg>
                  Your number is used only for this appointment.
                </p>
                <div className="wn-cta-acts">
                  <button
                    type="button"
                    className="pt-btn wn-btn-light"
                    onClick={pg.openBooking}
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-cal-check" />
                    </svg>
                    Book Appointment
                  </button>
                  {pg.phone && (
                    <a
                      className="pt-btn wn-btn-outline"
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
                      className="pt-btn wn-btn-outline"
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
              </div>
              {(pg.nextFree ||
                Number(doctor.firstVisitCharge) > 0 ||
                pg.addressLine) && (
                <div className="wn-cta-facts">
                  {pg.nextFree && doctor.isPublicBookingEnabled !== false && (
                    <div className="wn-cta-fact">
                      <span className="wn-disc" aria-hidden="true">
                        <svg className="i">
                          <use href="#ic-cal" />
                        </svg>
                      </span>
                      <span>
                        <b>{pg.nextFree}</b>
                        <span>Next free slot</span>
                      </span>
                    </div>
                  )}
                  {Number(doctor.firstVisitCharge) > 0 && (
                    <div className="wn-cta-fact">
                      <span className="wn-disc" aria-hidden="true">
                        <svg className="i">
                          <use href="#ic-rupee" />
                        </svg>
                      </span>
                      <span>
                        <b>
                          ₹{doctor.firstVisitCharge}
                          {Number(doctor.followUpCharge) > 0
                            ? ` · Follow-up ₹${doctor.followUpCharge}`
                            : ""}
                        </b>
                        <span>Consultation fee</span>
                      </span>
                    </div>
                  )}
                  {pg.addressLine && (
                    <div className="wn-cta-fact">
                      <span className="wn-disc" aria-hidden="true">
                        <svg className="i">
                          <use href="#ic-pin" />
                        </svg>
                      </span>
                      <span>
                        <b>{hospital?.name}</b>
                        <span>{pg.addressLine}</span>
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ═════════════ VISIT US ═════════════ */}
        <section className="wn-sec wn-visit" id="visit">
          <div className="wn-deco" aria-hidden="true">
            <svg
              className="wn-blob"
              style={{
                left: "-12%",
                top: "4%",
                width: "44%",
                minWidth: 320,
                opacity: 0.5,
              }}
              viewBox="0 0 400 400"
            >
              <path
                d="M200 8c94 8 166 74 184 160s-52 174-138 216S54 350 22 268 16 110 96 44 106 0 200 8Z"
                style={{ fill: "var(--pt-tint-2)" }}
              />
            </svg>
          </div>
          <div className="wn-wrap">
            <div className="wn-sec-head">
              <span className="wn-eyebrow">Visit us</span>
              <h2>Where to find us</h2>
            </div>
            <div className="wn-visit-grid">
              <div className="wn-panel">
                <address className="wn-addr">
                  <span className="wn-disc" aria-hidden="true">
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
                  <dl className="wn-hours" aria-label="Opening hours">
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
                          {r.today && <span> · Today</span>}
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
                )}

                <div className="wn-visit-acts">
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
                  <ul className="wn-contacts">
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

              <div className="wn-map">
                <iframe
                  src={pg.mapUrl}
                  title={`Map showing ${hospital?.name || "our location"}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>

        {doctor.customHtmlContent && (
          <section className="wn-sec">
            <div
              className="wn-wrap wn-custom"
              dangerouslySetInnerHTML={{ __html: doctor.customHtmlContent }}
            />
          </section>
        )}
      </main>

      {/* ═════════════ FOOTER ═════════════ */}
      <footer className="wn-ftr">
        <div className="wn-wrap">
          <div className="wn-ftr-grid">
            <div>
              <p className="wn-ftr-brand">
                <span className="wn-mark" aria-hidden="true">
                  <svg className="i">
                    <use href="#ic-plus" />
                  </svg>
                </span>
                <span>{hospital?.name}</span>
              </p>
              <p>
                {pg.doctorDisplayName}
                {doctor.specialty ? ` — ${doctor.specialty}` : ""}
                {doctor.degrees ? `. ${doctor.degrees}` : ""}
              </p>
              {doctor.registrationNumber && (
                <div className="wn-regbadge">
                  <span className="wn-disc" aria-hidden="true">
                    <svg className="i">
                      <use href="#ic-shield" />
                    </svg>
                  </span>
                  <span>
                    <b>
                      {doctor.registrationCouncil ||
                        "Medical council registration"}
                    </b>
                    <span>
                      Registration {doctor.registrationNumber}
                      {doctor.systemOfMedicine
                        ? ` · ${doctor.systemOfMedicine}`
                        : ""}
                    </span>
                  </span>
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
                  <li className="wn-ftr-text">{pg.addressLine}</li>
                )}
                {pg.phone && (
                  <li>
                    <a href={`tel:+91${pg.phone}`}>Phone {pg.phone}</a>
                  </li>
                )}
                {pg.workingDaysLine && (
                  <li className="wn-ftr-text">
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
            <div className="wn-ftr-book">
              <h3>Appointments</h3>
              {Number(doctor.firstVisitCharge) > 0 && (
                <p>
                  ₹{doctor.firstVisitCharge} first visit
                  {Number(doctor.followUpCharge) > 0
                    ? ` · ₹${doctor.followUpCharge} follow-up`
                    : ""}
                </p>
              )}
              <button
                type="button"
                className="pt-btn wn-btn-terra"
                onClick={pg.openBooking}
              >
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-cal-check" />
                </svg>
                Book Appointment
              </button>
            </div>
          </div>
          <div className="wn-ftr-base">
            <PublicCredit owner={hospital?.name || pg.doctorDisplayName} />
          </div>
        </div>
      </footer>

      {/* ═════════════ MOBILE BOTTOM BAR ═════════════ */}
      <nav className="wn-mbar" aria-label="Quick actions">
        {pg.phone && (
          <a
            className="wn-mbar-ic"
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
            className="wn-mbar-ic"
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
          className="wn-mbar-book"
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

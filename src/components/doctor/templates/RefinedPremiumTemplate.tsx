"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { PublicCredit } from "@/components/PublicCredit";
import type { DoctorViewModel } from "../doctor-view-model";

export function RefinedPremiumTemplate({ pg }: { pg: DoctorViewModel }) {
  const { doctor, hospital, liveTokenMirror } = pg;
  const logoSrc = !pg.logoFailed ? pg.resolveImageUrl(hospital?.logoURL) : "";
  const doctorPhoto = !pg.doctorPhotoFailed
    ? pg.resolveImageUrl(doctor.profileImage)
    : "";

  return (
    <div className="tpl-rp">
      {/* ═════════════ HEADER ═════════════ */}
      <header className={`rp-hdr${pg.isStuck ? " is-stuck" : ""}`}>
        <div className="rp-hdr-in">
          <button
            type="button"
            className="rp-brand"
            onClick={() => pg.scrollTo("top")}
            aria-label={`${hospital?.name || pg.doctorDisplayName} — back to top`}
          >
            <span className="rp-mark" aria-hidden="true">
              {logoSrc ? (
                <img src={logoSrc} alt="" onError={pg.onLogoError} />
              ) : (
                <svg className="i">
                  <use href="#ic-plus" />
                </svg>
              )}
            </span>
            <span className="rp-brand-txt">
              <span className="rp-brand-t">
                {hospital?.name || pg.doctorDisplayName}
              </span>
              {(doctor.specialty || hospital?.cityName) && (
                <span className="rp-brand-s">
                  {doctor.specialty}
                  {doctor.specialty && hospital?.cityName ? " · " : ""}
                  {hospital?.cityName}
                </span>
              )}
            </span>
          </button>

          <div className="rp-hdr-cta">
            {pg.phone && (
              <a
                className="rp-hdr-tel"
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
              className="pt-btn rp-btn-gold rp-hdr-book"
              onClick={pg.openBooking}
            >
              <svg className="i i-sm" aria-hidden="true">
                <use href="#ic-cal-check" />
              </svg>
              Book Appointment
            </button>
          </div>

          {pg.navItems.length > 1 && (
            <nav className="pg-nav rp-nav" aria-label="Sections">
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

      <main id="top">
        {/* ═════════════ HERO ═════════════ */}
        <section className="rp-hero">
          <svg
            className="rp-orn"
            style={{ right: -120, top: -160, width: 620, height: 620 }}
            viewBox="0 0 600 600"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              opacity=".06"
              d="M300 20c120 0 210 70 250 170s-10 220-110 290-230 80-320 10S20 310 60 200 180 20 300 20z"
            />
          </svg>
          <svg
            className="rp-orn rp-orn--gold"
            style={{ left: -180, bottom: -200, width: 520, height: 520 }}
            viewBox="0 0 600 600"
            aria-hidden="true"
          >
            <circle cx="300" cy="300" r="280" fill="currentColor" opacity=".05" />
            <circle
              cx="300"
              cy="300"
              r="200"
              fill="none"
              stroke="currentColor"
              opacity=".22"
            />
          </svg>
          <div className="rp-wrap rp-hero-in">
            <div className="rp-hero-txt">
              {hospital?.name && (
                <span className="rp-kicker">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-pin" />
                  </svg>
                  {hospital.name}
                  {hospital.cityName ? ` · ${hospital.cityName}` : ""}
                </span>
              )}
              <h1>{pg.doctorDisplayName}</h1>
              {doctor.specialty && (
                <p className="rp-hero-spec">{doctor.specialty}</p>
              )}
              {pg.degrees.length > 0 && (
                <ul className="rp-degrees" aria-label="Qualifications">
                  {pg.degrees.map((d, idx) => (
                    <li key={`${d}-${idx}`}>{d}</li>
                  ))}
                </ul>
              )}
              {doctor.tagline && (
                <p className="rp-hero-bio">{doctor.tagline}</p>
              )}

              <div className="rp-acts">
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

              <div className="rp-next" aria-live="polite">
                <span className="rp-next-disc" aria-hidden="true">
                  <svg className="i">
                    <use href="#ic-clock" />
                  </svg>
                </span>
                <span className="rp-next-txt">
                  {doctor.isPublicBookingEnabled === false ? (
                    <>
                      <small>
                        <span className="rp-dot is-off" aria-hidden="true" />
                        Availability
                      </small>
                      <b>Online booking is paused — please call us</b>
                    </>
                  ) : (
                    <>
                      <small>
                        <span
                          className={`rp-dot${!pg.nextFree ? " is-off" : ""}`}
                          aria-hidden="true"
                        />
                        Next available slot
                      </small>
                      {!pg.nextFreeKnown ? (
                        <b>Checking availability…</b>
                      ) : pg.nextFree ? (
                        <b>{pg.nextFree}</b>
                      ) : (
                        <b>
                          No online slots in the next 7 days — please call us
                        </b>
                      )}
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className={`rp-port${!doctorPhoto ? " is-empty" : ""}`}>
              <span className="rp-port-ring" aria-hidden="true" />
              <span
                className="rp-port-ring rp-port-ring--2"
                aria-hidden="true"
              />
              <div className="rp-port-frame">
                <div className="rp-port-ph">
                  {doctorPhoto ? (
                    <img
                      src={doctorPhoto}
                      alt={`Portrait of ${pg.doctorDisplayName}`}
                      width={800}
                      height={1000}
                      onError={pg.onDoctorPhotoError}
                    />
                  ) : (
                    <span className="rp-port-fb" aria-hidden="true">
                      <svg className="i">
                        <use href="#ic-user" />
                      </svg>
                    </span>
                  )}
                </div>
              </div>
              {doctor.registrationNumber && (
                <div className="rp-port-badge">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-shield" />
                  </svg>
                  <span>
                    Registered practitioner
                    <small>{doctor.registrationNumber}</small>
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ═════════════ DETAILS STRIP ═════════════ */}
        {(pg.trustCards.length > 0 ||
          pg.showLiveQueue ||
          pg.leaveNotices.length > 0) && (
          <section className="rp-trust" aria-label="Practice details">
            <svg
              className="rp-orn rp-orn--gold"
              style={{ left: 0, top: 0, width: "100%", height: "100%" }}
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M-20 96C220 40 420 130 640 80S1020 20 1220 70"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                opacity=".16"
              />
            </svg>
            <div className="rp-wrap">
              {pg.trustCards.length > 0 && (
                <div
                  className="rp-trust-grid"
                  data-count={pg.trustCards.length}
                >
                  {pg.trustCards.map((c) => (
                    <div className="rp-tb" key={c.key}>
                      <span className="rp-tb-disc" aria-hidden="true">
                        <svg className="i">
                          <use href={`#ic-${c.icon}`} />
                        </svg>
                      </span>
                      <span className="rp-tb-txt">
                        <span className="rp-tb-k">{c.key}</span>
                        <span className="rp-tb-v">
                          {c.value}
                          {c.sub && <small>{c.sub}</small>}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {pg.showLiveQueue && liveTokenMirror && (
                <p className="rp-live">
                  <span className="rp-dot" aria-hidden="true" />
                  <span>
                    {doctor.statusMessage} · Now serving token{" "}
                    <b>{liveTokenMirror.currentTokenServing || "—"}</b> ·{" "}
                    {liveTokenMirror.patientsInQueue} waiting
                  </span>
                </p>
              )}
              {pg.leaveNotices.length > 0 && (
                <p className="rp-live">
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
          <section className="rp-sec" id="about">
            <svg
              className="rp-orn"
              style={{ left: -200, top: 40, width: 520, height: 520 }}
              viewBox="0 0 600 600"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                opacity=".05"
                d="M340 40c110 20 180 110 190 220s-60 200-170 240S110 500 60 400 70 160 170 90 230 20 340 40z"
              />
            </svg>
            <div className="rp-wrap">
              <div
                className={`rp-about${!doctor.bio || !pg.facts.length ? " is-single" : ""}`}
              >
                <div>
                  <span className="rp-eyebrow">About</span>
                  <h2>{pg.heading("about", `About ${pg.doctorDisplayName}`)}</h2>
                  <div className="rp-rule" aria-hidden="true" />
                  {doctor.bio && <p className="rp-about-q">{doctor.bio}</p>}
                  <div className="rp-acts">
                    <button
                      type="button"
                      className="pt-btn pt-btn--pri"
                      onClick={pg.openBooking}
                    >
                      Book Appointment
                    </button>
                    {pg.showServices && (
                      <button
                        type="button"
                        className="pt-btn pt-btn--ghost"
                        onClick={() => pg.scrollTo("services")}
                      >
                        See services
                      </button>
                    )}
                  </div>
                </div>
                {pg.facts.length > 0 && (
                  <div className="rp-creds">
                    <span className="rp-creds-ring" aria-hidden="true" />
                    <span
                      className="rp-creds-ring rp-creds-ring--2"
                      aria-hidden="true"
                    />
                    <ul className="rp-facts">
                      {pg.facts.map((f, idx) => (
                        <li className="rp-fact" key={`${f.title}-${idx}`}>
                          <span className="rp-disc" aria-hidden="true">
                            <svg className="i">
                              <use href={`#ic-${f.icon}`} />
                            </svg>
                          </span>
                          <span className="rp-fact-txt">
                            <span className="rp-fact-t">{f.title}</span>
                            {f.detail && (
                              <span className="rp-fact-d">{f.detail}</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ═════════════ SERVICES ═════════════ */}
        {pg.showServices && (
          <section className="rp-sec rp-sec--ivory" id="services">
            <svg
              className="rp-orn rp-orn--gold"
              style={{ right: -160, top: -120, width: 560, height: 560 }}
              viewBox="0 0 600 600"
              aria-hidden="true"
            >
              <circle
                cx="300"
                cy="300"
                r="290"
                fill="currentColor"
                opacity=".07"
              />
              <circle
                cx="300"
                cy="300"
                r="210"
                fill="none"
                stroke="currentColor"
                opacity=".22"
              />
              <circle
                cx="300"
                cy="300"
                r="140"
                fill="none"
                stroke="currentColor"
                opacity=".18"
              />
            </svg>
            <div className="rp-wrap">
              <div className="rp-head">
                <span className="rp-eyebrow">
                  {pg.heading("servicesEyebrow", "Services")}
                </span>
                <h2>{pg.heading("services", "Treatments & services")}</h2>
              </div>
              <div className="rp-svc-grid">
                {(doctor.servicesList || []).map((s, idx) => {
                  const title = s.name || s.title || "";
                  const showImg =
                    Boolean(s.imageUrl) && !pg.failedServiceImages.has(idx);
                  return (
                    <article className="rp-svc" key={`${title}-${idx}`}>
                      <div
                        className={`rp-svc-media${!showImg ? " is-broken" : ""}`}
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
                        <span className="rp-svc-fb" aria-hidden="true">
                          <svg className="i">
                            <use href={`#ic-${pg.itemIcon(title)}`} />
                          </svg>
                        </span>
                      </div>
                      <div className="rp-svc-body">
                        <div className="rp-svc-top">
                          <h3>{title}</h3>
                          {Number(s.price) > 0 && (
                            <span className="rp-svc-fee">₹{s.price}</span>
                          )}
                        </div>
                        {s.description && <p>{s.description}</p>}
                        <div className="rp-svc-foot">
                          <button
                            type="button"
                            className="pt-btn pt-btn--ghost pt-btn--block"
                            onClick={pg.openBooking}
                            aria-label={`Book an appointment for ${title}`}
                          >
                            Book this service
                          </button>
                        </div>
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
          <section className="rp-sec rp-sec--tint" id="conditions">
            <svg
              className="rp-orn"
              style={{ left: 0, top: 0, width: "100%", height: "100%" }}
              viewBox="0 0 1200 520"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 330C180 250 320 400 520 330s340-150 520-60 200 90 200 90"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                opacity=".12"
              />
              <path
                className="rp-gold"
                d="M0 380C200 300 340 450 540 380s360-150 540-60"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                opacity=".22"
              />
              <circle
                cx="150"
                cy="120"
                r="90"
                fill="currentColor"
                opacity=".035"
              />
            </svg>
            <div className="rp-wrap">
              <div className="rp-head rp-head--c">
                <span className="rp-eyebrow">Conditions</span>
                <h2>{pg.heading("conditions", "Conditions treated")}</h2>
              </div>
              <ul className="rp-meds">
                {(doctor.expertiseTags || []).map((t) => (
                  <li className="rp-med" key={t}>
                    <span className="rp-med-disc" aria-hidden="true">
                      <svg className="i">
                        <use href={`#ic-${pg.itemIcon(t)}`} />
                      </svg>
                    </span>
                    <h3>{t}</h3>
                  </li>
                ))}
              </ul>

              {Boolean(doctor.whenToConsult?.length) && (
                <div className="rp-consult">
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

        {/* ═════════════ FACILITIES ═════════════ */}
        {pg.showClinic && (
          <section className="rp-sec" id="clinic">
            <svg
              className="rp-orn"
              style={{ left: -220, bottom: -240, width: 620, height: 620 }}
              viewBox="0 0 600 600"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                opacity=".045"
                d="M300 10c140 30 250 120 280 250s-60 260-200 310S60 540 30 400 160-20 300 10z"
              />
            </svg>
            <div className="rp-wrap">
              <div className="rp-head">
                <span className="rp-eyebrow">Facilities</span>
                <h2>
                  {pg.heading(
                    "clinic",
                    hospital?.name ? `At ${hospital.name}` : "Our facilities"
                  )}
                </h2>
              </div>

              {Boolean(doctor.clinicAmenities?.length) && (
                <ul className="rp-fac-grid">
                  {(doctor.clinicAmenities || []).map((a) => (
                    <li className="rp-fac" key={a}>
                      <span className="rp-disc" aria-hidden="true">
                        <svg className="i">
                          <use href={`#ic-${pg.itemIcon(a)}`} />
                        </svg>
                      </span>
                      <h3>{a}</h3>
                    </li>
                  ))}
                </ul>
              )}

              {Boolean(doctor.acceptedInsurances?.length) && (
                <div className="rp-ins">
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
                  className="rp-gal"
                  data-count={pg.galleryImages.slice(0, 5).length}
                >
                  {pg.galleryImages.slice(0, 5).map((img, i) => (
                    <figure className="rp-gal-fig" key={img}>
                      <div className="rp-gal-ph">
                        <img
                          src={pg.resolveImageUrl(img)}
                          alt={`Photo ${i + 1} of ${hospital?.name || "our premises"}`}
                          loading="lazy"
                          onError={() => pg.onGalleryImageError(img)}
                        />
                      </div>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═════════════ REVIEWS ═════════════ */}
        {(pg.testimonials.length > 0 || pg.hasRating) && (
          <section className="rp-sec rp-sec--tint" id="reviews">
            <div className="rp-wrap">
              <div className="rp-head">
                <span className="rp-eyebrow">Patients</span>
                <h2>{pg.heading("testimonials", "What patients say")}</h2>
                {pg.hasRating && (
                  <p className="rp-rating">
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
                <div className="rp-quotes">
                  {pg.testimonials.map((t, idx) => (
                    <figure className="rp-quote" key={`${t.name}-${idx}`}>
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
          <section className="rp-sec rp-sec--ivory" id="faq">
            <div className="rp-wrap">
              <div className="rp-head">
                <span className="rp-eyebrow">
                  {pg.heading("faqEyebrow", "Questions")}
                </span>
                <h2>{pg.heading("faq", "Common questions")}</h2>
              </div>
              <div className="rp-faq">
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
        <section className="rp-cta">
          <svg
            className="rp-orn rp-orn--gold"
            style={{ left: 0, top: 0, width: "100%", height: "100%" }}
            viewBox="0 0 1200 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <circle cx="90" cy="60" r="150" fill="currentColor" opacity=".07" />
            <circle
              cx="1120"
              cy="250"
              r="190"
              fill="currentColor"
              opacity=".06"
            />
          </svg>
          <div className="rp-wrap">
            <div className="rp-cta-in">
              <div>
                <span className="rp-eyebrow">Appointments</span>
                <h2>Book an appointment online</h2>
                <p>
                  Pick a time and verify your mobile number. No account and no
                  online payment.
                </p>
                <p className="rp-cta-note">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-lock" />
                  </svg>
                  Your number is used only for this appointment.
                </p>
              </div>
              <div className="rp-cta-acts">
                <button
                  type="button"
                  className="pt-btn rp-btn-light pt-btn--block"
                  onClick={pg.openBooking}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-cal-check" />
                  </svg>
                  Book Appointment
                </button>
                {pg.phone && (
                  <a
                    className="pt-btn rp-btn-ghost-light pt-btn--block"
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
                    className="pt-btn rp-btn-ghost-light pt-btn--block"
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
          </div>
        </section>

        {/* ═════════════ VISIT US ═════════════ */}
        <section className="rp-sec" id="visit">
          <svg
            className="rp-orn"
            style={{ left: -180, top: -100, width: 520, height: 520 }}
            viewBox="0 0 600 600"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              opacity=".05"
              d="M310 30c120 20 220 120 240 250s-80 250-210 280S70 510 40 380 190 10 310 30z"
            />
          </svg>
          <div className="rp-wrap">
            <div className="rp-head">
              <span className="rp-eyebrow">Visit us</span>
              <h2>Where to find us</h2>
            </div>
            <div className="rp-visit">
              <div className="rp-vcard">
                <address className="rp-addr">
                  <span className="rp-disc rp-disc--round" aria-hidden="true">
                    <svg className="i">
                      <use href="#ic-pin" />
                    </svg>
                  </span>
                  <span className="rp-addr-txt">
                    <b>{hospital?.name}</b>
                    {pg.addressLine && <span>{pg.addressLine}</span>}
                    {doctor.landmarkDirections && (
                      <span>{doctor.landmarkDirections}</span>
                    )}
                  </span>
                </address>

                {doctor.sectionVisibility?.showTimings !== false && (
                  <div className="rp-hrs-wrap">
                    <h3 className="rp-cap">Opening hours</h3>
                    <dl className="rp-hrs">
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
                  </div>
                )}

                <div className="rp-visit-acts">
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
                  <ul className="rp-contacts">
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

              <div className="rp-map">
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
          <section className="rp-sec">
            <div
              className="rp-wrap rp-custom"
              dangerouslySetInnerHTML={{ __html: doctor.customHtmlContent }}
            />
          </section>
        )}
      </main>

      {/* ═════════════ FOOTER ═════════════ */}
      <footer className="rp-ftr">
        <svg
          className="rp-orn rp-orn--gold"
          style={{ left: 0, top: 0, width: "100%", height: "100%" }}
          viewBox="0 0 1200 420"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="80" cy="360" r="200" fill="currentColor" opacity=".05" />
          <circle cx="1140" cy="40" r="180" fill="currentColor" opacity=".05" />
        </svg>
        <div className="rp-wrap">
          <div className="rp-ftr-grid">
            <div>
              <p className="rp-ftr-name">{hospital?.name}</p>
              <p className="rp-ftr-doc">
                {pg.doctorDisplayName}
                {doctor.specialty ? ` — ${doctor.specialty}` : ""}
                {doctor.degrees ? `. ${doctor.degrees}` : ""}
              </p>
              {doctor.registrationNumber && (
                <div className="rp-ftr-reg">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-shield" />
                  </svg>
                  <span>
                    <b>
                      {doctor.registrationCouncil ||
                        "Medical council registration"}
                    </b>
                    Registration {doctor.registrationNumber}
                    {doctor.systemOfMedicine
                      ? ` · ${doctor.systemOfMedicine}`
                      : ""}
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
                  <li className="rp-ftr-text">{pg.addressLine}</li>
                )}
                {pg.phone && (
                  <li>
                    <a href={`tel:+91${pg.phone}`}>Phone {pg.phone}</a>
                  </li>
                )}
                {pg.workingDaysLine && (
                  <li className="rp-ftr-text">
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
          <div className="rp-ftr-base">
            <PublicCredit owner={hospital?.name || pg.doctorDisplayName} />
          </div>
        </div>
      </footer>

      {/* ═════════════ MOBILE BOTTOM BAR ═════════════ */}
      <nav className="rp-mbar" aria-label="Quick actions">
        {pg.phone && (
          <a
            className="rp-mbar-ic"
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
            className="rp-mbar-ic"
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
          className="rp-mbar-book"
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

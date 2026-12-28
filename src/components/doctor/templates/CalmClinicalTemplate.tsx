"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { PublicCredit } from "@/components/PublicCredit";
import type { DoctorViewModel } from "../doctor-view-model";

export function CalmClinicalTemplate({ pg }: { pg: DoctorViewModel }) {
  const { doctor, hospital, liveTokenMirror } = pg;
  const logoSrc = !pg.logoFailed ? pg.resolveImageUrl(hospital?.logoURL) : "";
  const doctorPhoto = !pg.doctorPhotoFailed
    ? pg.resolveImageUrl(doctor.profileImage)
    : "";

  return (
    <>
      {/* ═════════════ HEADER ═════════════ */}
      <header className={`pg-hdr${pg.isStuck ? " is-stuck" : ""}`}>
        <div className="pg-hdr-in">
          <button
            type="button"
            className="pg-brand"
            onClick={() => pg.scrollTo("top")}
            aria-label={`${hospital?.name || pg.doctorDisplayName} — back to top`}
          >
            <span className="pg-mark" aria-hidden="true">
              {logoSrc ? (
                <img src={logoSrc} alt="" onError={pg.onLogoError} />
              ) : (
                <svg className="i">
                  <use href="#ic-plus" />
                </svg>
              )}
            </span>
            <span className="pg-brand-txt">
              <span className="pg-brand-t">
                {hospital?.name || pg.doctorDisplayName}
              </span>
              {doctor.specialty && (
                <span className="pg-brand-s">{doctor.specialty}</span>
              )}
            </span>
          </button>

          <div className="pg-hdr-cta">
            {pg.phone && (
              <a
                className="pg-hdr-tel"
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
              className="pt-btn pt-btn--pri pg-hdr-book"
              onClick={pg.openBooking}
            >
              <svg className="i i-sm" aria-hidden="true">
                <use href="#ic-cal-check" />
              </svg>
              <span className="pg-lg">Book Appointment</span>
              <span className="pg-sm">Book</span>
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

      <main id="top" className="pg-main">
        {/* ═════════════ HERO ═════════════ */}
        <section className="pg-hero">
          <div
            className="pg-blob pg-blob--a"
            style={{ top: -240, left: -200 }}
          />
          <div
            className="pg-blob pg-blob--c"
            style={{ top: 140, right: -160 }}
          />
          <svg
            className="pg-arc"
            style={{ right: -120, top: -80, width: 520 }}
            viewBox="0 0 520 520"
            aria-hidden="true"
          >
            <circle cx="260" cy="260" r="250" />
            <circle cx="260" cy="260" r="190" />
            <circle cx="260" cy="260" r="128" />
          </svg>
          <div className="pg-wrap">
            <div className="pg-hero-grid">
              <div>
                {hospital?.name && (
                  <span className="pg-eyebrow">
                    {hospital.name}
                    {hospital.cityName ? ` · ${hospital.cityName}` : ""}
                  </span>
                )}
                <h1>{pg.doctorDisplayName}</h1>
                {doctor.specialty && (
                  <p className="pg-hero-spec">
                    <svg className="i" aria-hidden="true">
                      <use href="#ic-stetho" />
                    </svg>
                    {doctor.specialty}
                  </p>
                )}
                {pg.degrees.length > 0 && (
                  <ul className="pg-degrees" aria-label="Qualifications">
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
                  <p className="pg-hero-bio">{doctor.tagline}</p>
                )}

                <div className="pg-hero-acts">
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

                <p className="pg-next" aria-live="polite">
                  <span
                    className={`pg-next-dot${!pg.nextFree ? " is-off" : ""}`}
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

              <div className="pg-port">
                <div className="pg-port-ring" aria-hidden="true" />
                <div className="pg-port-frame">
                  {doctorPhoto ? (
                    <img
                      src={doctorPhoto}
                      alt={`Portrait of ${pg.doctorDisplayName}`}
                      width={800}
                      height={900}
                      onError={pg.onDoctorPhotoError}
                    />
                  ) : (
                    <div className="pg-port-fallback" aria-hidden="true">
                      <svg className="i">
                        <use href="#ic-stetho" />
                      </svg>
                    </div>
                  )}
                </div>
                {doctor.registrationNumber && (
                  <div className="pg-port-badge">
                    <svg className="i" aria-hidden="true">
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
          </div>
          <svg
            className="pg-wave"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 42c180 26 340-22 520-20s300 46 470 36S1290 14 1440 30V70H0Z" />
          </svg>
        </section>

        {/* ═════════════ TRUST BAND ═════════════ */}
        <section className="pg-trust" aria-label="Practice details">
          <div className="pg-wrap">
            <div className="pg-trust-grid" data-count={pg.trustCards.length}>
              {pg.trustCards.map((c) => (
                <div className="pg-tcard" key={c.key}>
                  <span className="pg-tcard-disc" aria-hidden="true">
                    <svg className="i">
                      <use href={`#ic-${c.icon}`} />
                    </svg>
                  </span>
                  <span>
                    <span className="pg-tcard-k">{c.key}</span>
                    <span className="pg-tcard-v">
                      {c.value}
                      {c.sub && <small>{c.sub}</small>}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            {pg.showLiveQueue && liveTokenMirror && (
              <p className="pg-live">
                <span className="pg-next-dot" aria-hidden="true" />
                <span>
                  {doctor.statusMessage} · Now serving token{" "}
                  <b>{liveTokenMirror.currentTokenServing || "—"}</b> ·{" "}
                  {liveTokenMirror.patientsInQueue} waiting
                </span>
              </p>
            )}
            {pg.leaveNotices.length > 0 && (
              <p className="pg-live">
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
          <svg
            className="pg-wave pg-wave--out"
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 30c190 24 350-20 540-20s330 40 500 34 250-36 400-22v38H0Z" />
          </svg>
        </section>

        {/* ═════════════ ABOUT ═════════════ */}
        {pg.showAbout && (
          <section className="pg-sec" id="about">
            <div
              className="pg-blob pg-blob--c"
              style={{ top: 60, left: -200 }}
            />
            <div className="pg-wrap">
              <div className="pg-sec-head">
                <span className="pg-eyebrow">About</span>
                <h2>{pg.heading("about", `About ${pg.doctorDisplayName}`)}</h2>
              </div>
              <div
                className={`pg-about${!doctor.bio || !pg.facts.length ? " is-single" : ""}`}
              >
                {doctor.bio && (
                  <div className="pg-about-card">
                    <p className="pg-about-bio">{doctor.bio}</p>
                  </div>
                )}
                {pg.facts.length > 0 && (
                  <ul className="pg-facts">
                    {pg.facts.map((f, idx) => (
                      <li className="pg-fact" key={`${f.title}-${idx}`}>
                        <span className="pg-disc" aria-hidden="true">
                          <svg className="i">
                            <use href={`#ic-${f.icon}`} />
                          </svg>
                        </span>
                        <span>
                          <span className="pg-fact-t">{f.title}</span>
                          {f.detail && (
                            <span className="pg-fact-d">{f.detail}</span>
                          )}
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
          <section className="pg-sec pg-sec--tint" id="services">
            <div
              className="pg-blob pg-blob--a"
              style={{ bottom: -300, right: -220 }}
            />
            <div className="pg-wrap">
              <div className="pg-sec-head">
                <span className="pg-eyebrow">
                  {pg.heading("servicesEyebrow", "Services")}
                </span>
                <h2>{pg.heading("services", "Treatments & services")}</h2>
              </div>
              <div className="pg-svc">
                {(doctor.servicesList || []).map((s, idx) => {
                  const title = s.name || s.title || "";
                  const showImg =
                    Boolean(s.imageUrl) && !pg.failedServiceImages.has(idx);
                  return (
                    <article className="pg-svc-card" key={`${title}-${idx}`}>
                      <div
                        className={`pg-svc-media${!showImg ? " is-broken" : ""}`}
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
                        <span className="pg-svc-ph" aria-hidden="true">
                          <svg className="i">
                            <use href={`#ic-${pg.itemIcon(title)}`} />
                          </svg>
                        </span>
                        {Number(s.price) > 0 && (
                          <span className="pg-svc-price">₹{s.price}</span>
                        )}
                      </div>
                      <div className="pg-svc-body">
                        <h3>{title}</h3>
                        {s.description && <p>{s.description}</p>}
                        <div className="pg-svc-foot">
                          <button
                            type="button"
                            className="pg-svc-book"
                            onClick={pg.openBooking}
                            aria-label={`Book an appointment for ${title}`}
                          >
                            Book an appointment{" "}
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
            </div>
          </section>
        )}

        {/* ═════════════ CONDITIONS ═════════════ */}
        {Boolean(doctor.expertiseTags?.length) && (
          <section className="pg-sec" id="conditions">
            <div
              className="pg-blob pg-blob--b"
              style={{ top: -200, left: -240 }}
            />
            <div className="pg-wrap">
              <div className="pg-sec-head pg-sec-head--c">
                <span className="pg-eyebrow">Conditions</span>
                <h2>{pg.heading("conditions", "Conditions treated")}</h2>
              </div>
              <ul className="pg-treats">
                {(doctor.expertiseTags || []).map((t) => (
                  <li className="pg-treat" key={t}>
                    <span className="pg-treat-ring" aria-hidden="true">
                      <svg className="i">
                        <use href={`#ic-${pg.itemIcon(t)}`} />
                      </svg>
                    </span>
                    <h3>{t}</h3>
                  </li>
                ))}
              </ul>

              {Boolean(doctor.whenToConsult?.length) && (
                <div className="pg-consult">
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
          <section className="pg-sec pg-sec--tint2" id="clinic">
            <div
              className="pg-blob pg-blob--c"
              style={{ top: -120, right: -180 }}
            />
            <div className="pg-wrap">
              <div className="pg-sec-head">
                <span className="pg-eyebrow">Facilities</span>
                <h2>
                  {pg.heading(
                    "clinic",
                    hospital?.name ? `At ${hospital.name}` : "Our facilities"
                  )}
                </h2>
              </div>

              {Boolean(doctor.clinicAmenities?.length) && (
                <ul className="pg-fac">
                  {(doctor.clinicAmenities || []).map((a) => (
                    <li className="pg-fac-item" key={a}>
                      <span className="pg-disc" aria-hidden="true">
                        <svg className="i">
                          <use href={`#ic-${pg.itemIcon(a)}`} />
                        </svg>
                      </span>
                      <span className="pg-fac-t">{a}</span>
                    </li>
                  ))}
                </ul>
              )}

              {Boolean(doctor.acceptedInsurances?.length) && (
                <div className="pg-ins">
                  <h3>Insurance accepted</h3>
                  <ul>
                    {(doctor.acceptedInsurances || []).map((ins) => (
                      <li key={ins}>{ins}</li>
                    ))}
                  </ul>
                </div>
              )}

              {pg.showGallery && (
                <div className="pg-gal" data-count={pg.galleryImages.length}>
                  {pg.galleryImages.slice(0, 5).map((img, i) => (
                    <figure className="pg-gal-fig" key={img}>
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
          <section className="pg-sec" id="reviews">
            <div className="pg-wrap">
              <div className="pg-sec-head">
                <span className="pg-eyebrow">Patients</span>
                <h2>{pg.heading("testimonials", "What patients say")}</h2>
                {pg.hasRating && (
                  <p className="pg-rating">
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
                <div className="pg-quotes">
                  {pg.testimonials.map((t, idx) => (
                    <figure className="pg-quote" key={`${t.name}-${idx}`}>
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
          <section className="pg-sec pg-sec--tint" id="faq">
            <div className="pg-wrap">
              <div className="pg-sec-head">
                <span className="pg-eyebrow">
                  {pg.heading("faqEyebrow", "Questions")}
                </span>
                <h2>{pg.heading("faq", "Common questions")}</h2>
              </div>
              <div className="pg-faq">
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
        <section className="pg-cta">
          <svg
            className="pg-cta-rings"
            width="420"
            height="420"
            viewBox="0 0 420 420"
            aria-hidden="true"
          >
            <circle cx="210" cy="210" r="200" />
            <circle cx="210" cy="210" r="150" />
            <circle cx="210" cy="210" r="100" />
            <circle cx="210" cy="210" r="52" />
          </svg>
          <div className="pg-wrap">
            <div className="pg-cta-grid">
              <div>
                <span className="pg-eyebrow">Appointments</span>
                <h2>Book an appointment online</h2>
                <p>
                  Pick a time and verify your mobile number. No account and no
                  online payment.
                </p>
                <p className="pg-cta-note">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-lock" />
                  </svg>
                  Your number is used only for this appointment.
                </p>
              </div>
              <div className="pg-cta-acts">
                <button
                  type="button"
                  className="pt-btn pg-btn-on-deep pt-btn--block"
                  onClick={pg.openBooking}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-cal-check" />
                  </svg>
                  Book Appointment
                </button>
                {pg.phone && (
                  <a
                    className="pt-btn pg-btn-outline pt-btn--block"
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
                    className="pt-btn pg-btn-outline pt-btn--block"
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
        <section className="pg-sec pg-sec--tint" id="visit">
          <div
            className="pg-blob pg-blob--a"
            style={{ top: -260, left: -240 }}
          />
          <div className="pg-wrap">
            <div className="pg-sec-head">
              <span className="pg-eyebrow">Visit us</span>
              <h2>Where to find us</h2>
            </div>
            <div className="pg-visit">
              <div className="pg-panel">
                <address className="pg-addr">
                  <span className="pg-disc" aria-hidden="true">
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
                  <dl className="pg-hrs" aria-label="Opening hours">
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
                )}

                <div className="pg-visit-acts">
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
                  <ul className="pg-contacts">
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

              <div className="pg-map">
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
          <section className="pg-sec">
            <div
              className="pg-wrap pg-custom"
              dangerouslySetInnerHTML={{ __html: doctor.customHtmlContent }}
            />
          </section>
        )}
      </main>

      {/* ═════════════ FOOTER ═════════════ */}
      <footer className="pg-ftr">
        <div className="pg-wrap">
          <div className="pg-ftr-grid">
            <div>
              <p className="pg-ftr-brand">{hospital?.name}</p>
              <p>
                {pg.doctorDisplayName}
                {doctor.specialty ? ` — ${doctor.specialty}` : ""}
                {doctor.degrees ? `. ${doctor.degrees}` : ""}
              </p>
              {doctor.registrationNumber && (
                <div className="pg-ftr-reg">
                  <b>
                    {doctor.registrationCouncil || "Medical council registration"}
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
                  <li className="pg-ftr-text">{pg.addressLine}</li>
                )}
                {pg.phone && (
                  <li>
                    <a href={`tel:+91${pg.phone}`}>Phone {pg.phone}</a>
                  </li>
                )}
                {pg.workingDaysLine && (
                  <li className="pg-ftr-text">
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
          <div className="pg-ftr-base">
            <PublicCredit owner={hospital?.name || pg.doctorDisplayName} />
          </div>
        </div>
      </footer>

      {/* ═════════════ MOBILE BOTTOM BAR ═════════════ */}
      <nav className="pg-mbar" aria-label="Quick actions">
        {pg.phone && (
          <a
            className="pg-mbar-ic"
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
            className="pg-mbar-ic"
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
          className="pg-mbar-book"
          onClick={pg.openBooking}
        >
          <svg className="i i-sm" aria-hidden="true">
            <use href="#ic-cal-check" />
          </svg>
          Book Appointment
        </button>
      </nav>
    </>
  );
}

"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { PublicCredit } from "@/components/PublicCredit";
import type { DoctorViewModel } from "../doctor-view-model";

export function SplitRailTemplate({ pg }: { pg: DoctorViewModel }) {
  const { doctor: d, hospital, liveTokenMirror } = pg;
  const logoSrc = !pg.logoFailed ? pg.resolveImageUrl(hospital?.logoURL) : "";
  const doctorPhoto = !pg.doctorPhotoFailed
    ? pg.resolveImageUrl(d.profileImage)
    : "";
  const hasFacilities = Boolean(
    d.clinicAmenities?.length || d.acceptedInsurances?.length
  );

  return (
    <div className="tpl-sr">
      <div className="sr-shell">
        {/* ═════════════ IDENTITY RAIL (wide screens) ═════════════ */}
        <aside className="sr-rail" aria-label="Doctor details and booking">
          <div className="sr-rail-deco" aria-hidden="true">
            <svg
              style={{ right: -150, top: -90, width: 420, height: 420 }}
              viewBox="0 0 400 400"
            >
              <circle
                cx="200"
                cy="200"
                r="190"
                style={{ fill: "var(--pt-tint-2)" }}
                opacity=".07"
              />
              <circle
                cx="200"
                cy="200"
                r="140"
                fill="none"
                style={{ stroke: "var(--pt-tint-2)" }}
                strokeWidth="1"
                opacity=".16"
              />
              <circle
                cx="200"
                cy="200"
                r="96"
                fill="none"
                style={{ stroke: "var(--pt-tint-2)" }}
                strokeWidth="1"
                opacity=".12"
              />
            </svg>
            <svg
              style={{ left: -130, bottom: 120, width: 380, height: 380 }}
              viewBox="0 0 400 400"
            >
              <path
                style={{ fill: "var(--pt-tint-2)" }}
                opacity=".055"
                d="M210 18c96 14 160 84 170 176s-52 168-140 186S36 332 22 240 114 4 210 18z"
              />
            </svg>
          </div>

          <div className="sr-rail-in">
            <button
              type="button"
              className="sr-mark"
              onClick={() => pg.scrollTo("top")}
              aria-label={`${hospital?.name || pg.doctorDisplayName} — back to top`}
            >
              <span className="sr-mark-d" aria-hidden="true">
                {logoSrc ? (
                  <img src={logoSrc} alt="" onError={pg.onLogoError} />
                ) : (
                  <svg className="i">
                    <use href="#ic-plus" />
                  </svg>
                )}
              </span>
              <span className="sr-mark-t">
                <b>{hospital?.name || pg.doctorDisplayName}</b>
                {hospital?.cityName && <span>{hospital.cityName}</span>}
              </span>
            </button>

            <div className="sr-rail-ph">
              {doctorPhoto ? (
                <img
                  src={doctorPhoto}
                  alt={`Portrait of ${pg.doctorDisplayName}`}
                  width={800}
                  height={600}
                  onError={pg.onDoctorPhotoError}
                />
              ) : (
                <span className="sr-ph-fb" aria-hidden="true">
                  <svg className="i">
                    <use href="#ic-user" />
                  </svg>
                </span>
              )}
            </div>

            <h1 className="sr-rail-name">{pg.doctorDisplayName}</h1>
            {d.specialty && <p className="sr-rail-spec">{d.specialty}</p>}
            {pg.degrees.length > 0 && (
              <ul className="sr-rail-deg" aria-label="Qualifications">
                {pg.degrees.map((g, idx) => (
                  <li key={`${g}-${idx}`}>{g}</li>
                ))}
              </ul>
            )}

            {(d.registrationNumber ||
              Number(d.firstVisitCharge) > 0 ||
              pg.workingDaysLine) && (
              <>
                <div className="sr-rail-sep" aria-hidden="true" />

                {d.registrationNumber && (
                  <div className="sr-rail-row">
                    <span className="sr-rail-d" aria-hidden="true">
                      <svg className="i">
                        <use href="#ic-shield" />
                      </svg>
                    </span>
                    <span>
                      <span className="sr-rail-k">Registration</span>
                      <span className="sr-rail-v">
                        {d.registrationCouncil
                          ? `${d.registrationCouncil} `
                          : ""}
                        {d.registrationNumber}
                        {d.systemOfMedicine ? ` · ${d.systemOfMedicine}` : ""}
                      </span>
                    </span>
                  </div>
                )}

                {Number(d.firstVisitCharge) > 0 && (
                  <div
                    className={`sr-rail-fees${!(Number(d.followUpCharge) > 0) ? " is-single" : ""}`}
                  >
                    <div className="sr-rail-fee">
                      <span>First visit</span>
                      <b>₹{d.firstVisitCharge}</b>
                    </div>
                    {Number(d.followUpCharge) > 0 && (
                      <div className="sr-rail-fee">
                        <span>Follow-up</span>
                        <b>₹{d.followUpCharge}</b>
                      </div>
                    )}
                  </div>
                )}

                {pg.workingDaysLine && (
                  <div className="sr-rail-row">
                    <span className="sr-rail-d" aria-hidden="true">
                      <svg className="i">
                        <use href="#ic-clock" />
                      </svg>
                    </span>
                    <span>
                      <span className="sr-rail-k">Opening hours</span>
                      <span className="sr-rail-v">
                        {pg.workingDaysLine}
                        <br />
                        {pg.hoursLine}
                      </span>
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="sr-rail-foot">
            <button
              type="button"
              className="pt-btn sr-btn-sand"
              onClick={pg.openBooking}
            >
              <svg className="i i-sm" aria-hidden="true">
                <use href="#ic-cal-check" />
              </svg>
              Book Appointment
            </button>
            {(pg.phone || pg.whatsappHref) && (
              <div className="sr-rail-foot-row">
                {pg.phone && (
                  <a
                    className="pt-btn sr-btn-wire"
                    href={`tel:+91${pg.phone}`}
                    aria-label={`Call us on ${pg.phone}`}
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-phone" />
                    </svg>
                    Call
                  </a>
                )}
                {pg.whatsappHref && (
                  <a
                    className="pt-btn sr-btn-wire"
                    href={pg.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Message us on WhatsApp"
                  >
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-wa" />
                    </svg>
                    WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* ═════════════ SCROLLING COLUMN ═════════════ */}
        <div className="sr-flow">
          <header className={`sr-hdr${pg.isStuck ? " is-stuck" : ""}`}>
            <div className="sr-mh">
              <div className="sr-mh-id">
                <span className="sr-mh-ph" aria-hidden="true">
                  {doctorPhoto ? (
                    <img
                      src={doctorPhoto}
                      alt=""
                      width={104}
                      height={104}
                    />
                  ) : (
                    <svg className="i">
                      <use href="#ic-user" />
                    </svg>
                  )}
                </span>
                <span className="sr-mh-t">
                  <h1>{pg.doctorDisplayName}</h1>
                  {d.specialty && <small>{d.specialty}</small>}
                </span>
              </div>
              <button
                type="button"
                className="pt-btn sr-btn-sand sr-mh-book"
                onClick={pg.openBooking}
              >
                Book
              </button>
            </div>

            {pg.navItems.length > 1 && (
              <nav className="pg-nav sr-nav" aria-label="Sections">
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
          </header>

          {(Number(d.firstVisitCharge) > 0 || pg.workingDaysLine) && (
            <div className="sr-strip">
              {Number(d.firstVisitCharge) > 0 && (
                <span>₹{d.firstVisitCharge} first visit</span>
              )}
              {Number(d.followUpCharge) > 0 &&
                Number(d.firstVisitCharge) > 0 && (
                  <span>₹{d.followUpCharge} follow-up</span>
                )}
              {pg.workingDaysLine && (
                <span>
                  {pg.workingDaysLine} · {pg.hoursLine}
                </span>
              )}
            </div>
          )}

          <main id="top" className="sr-main">
            {/* INTRODUCTION */}
            <section className="sr-row sr-s-off" aria-label="Introduction">
              <svg
                className="sr-deco"
                style={{ right: -180, top: -150, width: 520, height: 520 }}
                viewBox="0 0 400 400"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="190"
                  fill="currentColor"
                  opacity=".05"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="132"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity=".14"
                />
              </svg>
              <div className="sr-row-in">
                <div className="sr-mg" aria-hidden="true">
                  <span className="sr-num" />
                  <span className="sr-mglbl">Introduction</span>
                </div>
                <div>
                  {hospital?.name && (
                    <span className="sr-kick">
                      {hospital.name}
                      {hospital.cityName ? ` · ${hospital.cityName}` : ""}
                    </span>
                  )}
                  <p className={`sr-intro-h${!d.tagline ? " is-name" : ""}`}>
                    {d.tagline || pg.doctorDisplayName}
                  </p>
                  {!d.tagline && d.specialty && (
                    <p className="sr-intro-spec">{d.specialty}</p>
                  )}
                  {pg.degrees.length > 0 && (
                    <ul className="sr-intro-deg" aria-label="Qualifications">
                      {pg.degrees.map((g, idx) => (
                        <li key={`${g}-${idx}`}>{g}</li>
                      ))}
                    </ul>
                  )}

                  <div className="sr-acts">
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
                        className="pt-btn sr-btn-o"
                        href={`tel:+91${pg.phone}`}
                      >
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-phone" />
                        </svg>
                        Call {pg.phone}
                      </a>
                    )}
                  </div>

                  <div className="sr-next" aria-live="polite">
                    <span
                      className={`sr-next-d${!pg.nextFree ? " is-off" : ""}`}
                      aria-hidden="true"
                    >
                      <svg className="i">
                        <use href="#ic-clock" />
                      </svg>
                    </span>
                    {d.isPublicBookingEnabled === false ? (
                      <span>
                        <small>Online booking</small>
                        <b>Paused — please call us</b>
                      </span>
                    ) : !pg.nextFreeKnown ? (
                      <span>
                        <small>Next available slot</small>
                        <b>Checking availability…</b>
                      </span>
                    ) : pg.nextFree ? (
                      <span>
                        <small>Next available slot</small>
                        <b>{pg.nextFree}</b>
                      </span>
                    ) : (
                      <span>
                        <small>Next available slot</small>
                        <b>
                          No online slots in the next 7 days — please call us
                        </b>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* AT A GLANCE */}
            {(pg.trustCards.length > 0 ||
              pg.showLiveQueue ||
              pg.leaveNotices.length > 0) && (
              <section
                className="sr-row sr-s-sand"
                aria-label="Practice details"
              >
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">At a glance</span>
                  </div>
                  <div>
                    {pg.trustCards.length > 0 && (
                      <ul
                        className="sr-facts"
                        data-count={pg.trustCards.length}
                      >
                        {pg.trustCards.map((c) => (
                          <li className="sr-fact" key={c.key}>
                            <span className="sr-ring" aria-hidden="true">
                              <svg className="i">
                                <use href={`#ic-${c.icon}`} />
                              </svg>
                            </span>
                            <span>
                              <span className="sr-fact-k">{c.key}</span>
                              <span className="sr-fact-v">
                                {c.value}
                                {c.sub && <small>{c.sub}</small>}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {pg.showLiveQueue && liveTokenMirror && (
                      <p className="sr-live">
                        <span className="sr-dot" aria-hidden="true" />
                        <span>
                          {d.statusMessage} · Now serving token{" "}
                          <b>{liveTokenMirror.currentTokenServing || "—"}</b> ·{" "}
                          {liveTokenMirror.patientsInQueue} waiting
                        </span>
                      </p>
                    )}
                    {pg.leaveNotices.length > 0 && (
                      <p className="sr-live">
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
                </div>
              </section>
            )}

            {/* ABOUT */}
            {pg.showAbout && (
              <section className="sr-row sr-s-white" id="about">
                <svg
                  className="sr-deco"
                  style={{ left: -220, top: 20, width: 520, height: 520 }}
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    opacity=".045"
                    d="M230 22c92 18 150 86 160 174s-56 162-140 180S40 322 28 234 138 4 230 22z"
                  />
                </svg>
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">About</span>
                  </div>
                  <div>
                    <span className="sr-kick">About</span>
                    <h2>
                      {pg.heading("about", `About ${pg.doctorDisplayName}`)}
                    </h2>
                    <div
                      className={`sr-about${!d.bio || !pg.facts.length ? " is-single" : ""}`}
                    >
                      {d.bio && <p className="sr-quote">{d.bio}</p>}
                      {pg.facts.length > 0 && (
                        <ul className="sr-about-facts">
                          {pg.facts.map((f, idx) => (
                            <li key={`${f.title}-${idx}`}>
                              <span className="sr-sq" aria-hidden="true">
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
                </div>
              </section>
            )}

            {/* SERVICES */}
            {pg.showServices && (
              <section className="sr-row sr-s-off" id="services">
                <svg
                  className="sr-deco"
                  style={{ right: -200, top: -180, width: 560, height: 560 }}
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="195"
                    style={{ fill: "var(--pt-tint-2)" }}
                    opacity=".75"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="140"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    opacity=".14"
                  />
                </svg>
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">Services</span>
                  </div>
                  <div>
                    <span className="sr-kick">
                      {pg.heading("servicesEyebrow", "Services")}
                    </span>
                    <h2>{pg.heading("services", "Treatments & services")}</h2>
                    <div
                      className={`sr-svcs${(d.servicesList || []).length === 1 ? " is-single" : ""}`}
                    >
                      {(d.servicesList || []).map((s, idx) => {
                        const title = s.name || s.title || "";
                        const showImg =
                          Boolean(s.imageUrl) &&
                          !pg.failedServiceImages.has(idx);
                        return (
                          <article className="sr-svc" key={`${title}-${idx}`}>
                            <div
                              className={`sr-svc-media${!showImg ? " is-broken" : ""}`}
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
                              <span className="sr-svc-fb" aria-hidden="true">
                                <svg className="i">
                                  <use href={`#ic-${pg.itemIcon(title)}`} />
                                </svg>
                              </span>
                            </div>
                            <div className="sr-svc-body">
                              <div className="sr-svc-top">
                                <h3>{title}</h3>
                                {Number(s.price) > 0 && (
                                  <span className="sr-svc-fee">₹{s.price}</span>
                                )}
                              </div>
                              {s.description && <p>{s.description}</p>}
                              <div className="sr-svc-foot">
                                <button
                                  type="button"
                                  className="pt-btn sr-btn-o pt-btn--block"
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
                </div>
              </section>
            )}

            {/* CONDITIONS */}
            {Boolean(d.expertiseTags?.length) && (
              <section className="sr-row sr-s-sand" id="conditions">
                <svg
                  className="sr-deco"
                  style={{ left: 0, top: 0, width: "100%", height: "100%" }}
                  viewBox="0 0 1000 520"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 320C160 240 290 390 470 320s310-150 530-60"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    opacity=".13"
                  />
                  <path
                    d="M0 372C180 292 310 442 490 372s340-150 510-60"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    opacity=".09"
                  />
                  <circle
                    cx="120"
                    cy="110"
                    r="80"
                    fill="currentColor"
                    opacity=".04"
                  />
                </svg>
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">Conditions</span>
                  </div>
                  <div>
                    <span className="sr-kick">Conditions</span>
                    <h2>{pg.heading("conditions", "Conditions treated")}</h2>
                    <ul className="sr-treats">
                      {(d.expertiseTags || []).map((t, i) => (
                        <li className="sr-treat" key={t}>
                          <span className="sr-tn" aria-hidden="true">
                            {`${i + 1 < 10 ? "0" : ""}${i + 1}`}
                          </span>
                          <span
                            className="sr-ring sr-ring--lg"
                            aria-hidden="true"
                          >
                            <svg className="i">
                              <use href={`#ic-${pg.itemIcon(t)}`} />
                            </svg>
                          </span>
                          <h3>{t}</h3>
                        </li>
                      ))}
                    </ul>

                    {Boolean(d.whenToConsult?.length) && (
                      <div className="sr-consult">
                        <h3>
                          {pg.heading("whenToConsult", "When to book a visit")}
                        </h3>
                        <ul>
                          {(d.whenToConsult || []).map((item) => (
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
                </div>
              </section>
            )}

            {/* FACILITIES */}
            {hasFacilities && (
              <section className="sr-row sr-s-white" id="clinic">
                <svg
                  className="sr-deco"
                  style={{ right: -200, bottom: -220, width: 560, height: 560 }}
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    opacity=".04"
                    d="M200 8c94 20 168 80 188 168s-40 174-134 206S40 348 20 260 106-12 200 8z"
                  />
                </svg>
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">Facilities</span>
                  </div>
                  <div>
                    <span className="sr-kick">Facilities</span>
                    <h2>
                      {pg.heading(
                        "clinic",
                        hospital?.name
                          ? `At ${hospital.name}`
                          : "Our facilities"
                      )}
                    </h2>
                    {Boolean(d.clinicAmenities?.length) && (
                      <ul className="sr-facs">
                        {(d.clinicAmenities || []).map((a) => (
                          <li className="sr-fac" key={a}>
                            <span className="sr-sq" aria-hidden="true">
                              <svg className="i">
                                <use href={`#ic-${pg.itemIcon(a)}`} />
                              </svg>
                            </span>
                            <h3>{a}</h3>
                          </li>
                        ))}
                      </ul>
                    )}
                    {Boolean(d.acceptedInsurances?.length) && (
                      <div className="sr-ins">
                        <h3>Insurance accepted</h3>
                        <ul>
                          {(d.acceptedInsurances || []).map((ins) => (
                            <li key={ins}>{ins}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* GALLERY */}
            {pg.showGallery && (
              <section
                className="sr-row sr-s-off"
                id={hasFacilities ? undefined : "clinic"}
                aria-label="Photos"
              >
                <svg
                  className="sr-deco"
                  style={{ left: -180, bottom: -200, width: 460, height: 460 }}
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="190"
                    style={{ fill: "var(--pt-tint-2)" }}
                    opacity=".8"
                  />
                </svg>
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">Gallery</span>
                  </div>
                  <div>
                    <span className="sr-kick">Photos</span>
                    {!hasFacilities ? (
                      <h2>
                        {pg.heading(
                          "clinic",
                          hospital?.name
                            ? `At ${hospital.name}`
                            : "Our facilities"
                        )}
                      </h2>
                    ) : (
                      <h2>
                        {hospital?.name ? `Inside ${hospital.name}` : "Photos"}
                      </h2>
                    )}
                    <div
                      className="sr-gal"
                      data-count={pg.galleryImages.slice(0, 5).length}
                    >
                      {pg.galleryImages.slice(0, 5).map((img, i) => (
                        <figure className="sr-gal-fig" key={img}>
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
                </div>
              </section>
            )}

            {/* REVIEWS */}
            {(pg.testimonials.length > 0 || pg.hasRating) && (
              <section className="sr-row sr-s-sand" id="reviews">
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">Patients</span>
                  </div>
                  <div>
                    <span className="sr-kick">Patients</span>
                    <h2>{pg.heading("testimonials", "What patients say")}</h2>
                    {pg.hasRating && (
                      <p className="sr-rating">
                        <svg className="i i-sm" aria-hidden="true">
                          <use href="#ic-star" />
                        </svg>
                        <span>
                          <b>{Number(d.googleRating).toFixed(1)}</b> on Google
                          {pg.reviewCountLabel
                            ? ` · ${pg.reviewCountLabel}`
                            : ""}
                        </span>
                        {d.googleReviewUrl && (
                          <a
                            className="pt-lnk"
                            href={d.googleReviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Read reviews
                          </a>
                        )}
                      </p>
                    )}
                    {pg.testimonials.length > 0 && (
                      <div className="sr-quotes">
                        {pg.testimonials.map((t, idx) => (
                          <figure className="sr-qcard" key={`${t.name}-${idx}`}>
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
                </div>
              </section>
            )}

            {/* FAQ */}
            {Boolean(d.faqs?.length) && (
              <section className="sr-row sr-s-white" id="faq">
                <div className="sr-row-in">
                  <div className="sr-mg" aria-hidden="true">
                    <span className="sr-num" />
                    <span className="sr-mglbl">Questions</span>
                  </div>
                  <div>
                    <span className="sr-kick">
                      {pg.heading("faqEyebrow", "Questions")}
                    </span>
                    <h2>{pg.heading("faq", "Common questions")}</h2>
                    <div className="sr-faq">
                      {(d.faqs || []).map((f, idx) => (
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
                </div>
              </section>
            )}

            {/* BOOK NOW */}
            <section
              className="sr-row sr-s-wine"
              aria-label="Book an appointment"
            >
              <svg
                className="sr-deco"
                style={{ left: 0, top: 0, width: "100%", height: "100%" }}
                viewBox="0 0 1000 300"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <circle
                  cx="70"
                  cy="50"
                  r="140"
                  style={{ fill: "var(--pt-tint-2)" }}
                  opacity=".07"
                />
                <circle
                  cx="930"
                  cy="250"
                  r="170"
                  style={{ fill: "var(--pt-tint-2)" }}
                  opacity=".06"
                />
              </svg>
              <div className="sr-row-in">
                <div className="sr-mg" aria-hidden="true">
                  <span className="sr-num" />
                  <span className="sr-mglbl">Appointments</span>
                </div>
                <div className="sr-cta">
                  <div>
                    <span className="sr-kick">Appointments</span>
                    <h2>Book an appointment online</h2>
                    <p className="sr-lede">
                      Pick a time and verify your mobile number. No account and
                      no online payment.
                    </p>
                    <p className="sr-cta-note">
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-lock" />
                      </svg>
                      Your number is used only for this appointment.
                    </p>
                  </div>
                  <div className="sr-cta-acts">
                    <button
                      type="button"
                      className="pt-btn sr-btn-sand pt-btn--block"
                      onClick={pg.openBooking}
                    >
                      <svg className="i i-sm" aria-hidden="true">
                        <use href="#ic-cal-check" />
                      </svg>
                      Book Appointment
                    </button>
                    {pg.phone && (
                      <a
                        className="pt-btn sr-btn-wire pt-btn--block"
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
                        className="pt-btn sr-btn-wire pt-btn--block"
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

            {/* VISIT */}
            <section className="sr-row sr-s-white" id="visit">
              <svg
                className="sr-deco"
                style={{ left: -200, top: -120, width: 500, height: 500 }}
                viewBox="0 0 400 400"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  opacity=".04"
                  d="M210 18c96 14 168 86 178 174s-54 170-142 190S36 340 22 252 114 4 210 18z"
                />
              </svg>
              <div className="sr-row-in">
                <div className="sr-mg" aria-hidden="true">
                  <span className="sr-num" />
                  <span className="sr-mglbl">Visit us</span>
                </div>
                <div>
                  <span className="sr-kick">Visit us</span>
                  <h2>Where to find us</h2>
                  <div className="sr-visit">
                    <div className="sr-vcard">
                      <address className="sr-addr">
                        <span className="sr-ring" aria-hidden="true">
                          <svg className="i">
                            <use href="#ic-pin" />
                          </svg>
                        </span>
                        <span>
                          <b>{hospital?.name}</b>
                          {pg.addressLine && <span>{pg.addressLine}</span>}
                          {d.landmarkDirections && (
                            <span>{d.landmarkDirections}</span>
                          )}
                        </span>
                      </address>

                      {d.sectionVisibility?.showTimings !== false && (
                        <dl className="sr-hrs" aria-label="Opening hours">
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
                          {d.hasBreakTime &&
                            d.breakStartTime &&
                            d.breakEndTime && (
                              <div>
                                <dt>Break</dt>
                                <dd>
                                  {pg.formatTime(d.breakStartTime)} –{" "}
                                  {pg.formatTime(d.breakEndTime)}
                                </dd>
                              </div>
                            )}
                        </dl>
                      )}

                      <div className="sr-visit-acts">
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
                          className="pt-btn sr-btn-o"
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
                      {(d.landlineNumber || d.contactEmail) && (
                        <ul className="sr-contacts">
                          {d.landlineNumber && (
                            <li>
                              <svg className="i i-sm" aria-hidden="true">
                                <use href="#ic-phone" />
                              </svg>
                              <a href={`tel:${d.landlineNumber}`}>
                                {d.landlineNumber}
                              </a>
                            </li>
                          )}
                          {d.contactEmail && (
                            <li>
                              <svg className="i i-sm" aria-hidden="true">
                                <use href="#ic-mail" />
                              </svg>
                              <a href={`mailto:${d.contactEmail}`}>
                                {d.contactEmail}
                              </a>
                            </li>
                          )}
                        </ul>
                      )}
                    </div>

                    <div className="sr-map">
                      <iframe
                        src={pg.mapUrl}
                        title={`Map showing ${hospital?.name || "our location"}`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                      {(hospital?.name || pg.addressLine) && (
                        <div className="sr-map-pin">
                          {hospital?.name && <b>{hospital.name}</b>}
                          {pg.addressLine && <span>{pg.addressLine}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {d.customHtmlContent && (
              <section
                className="sr-row sr-s-off"
                aria-label="More information"
              >
                <div className="sr-row-in sr-row-in--plain">
                  <div
                    className="sr-custom"
                    dangerouslySetInnerHTML={{ __html: d.customHtmlContent }}
                  />
                </div>
              </section>
            )}
          </main>

          {/* FOOTER */}
          <footer className="sr-ftr">
            <svg
              className="sr-deco"
              style={{ left: 0, top: 0, width: "100%", height: "100%" }}
              viewBox="0 0 1000 420"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="370"
                r="180"
                style={{ fill: "var(--pt-tint-2)" }}
                opacity=".05"
              />
              <circle
                cx="950"
                cy="30"
                r="160"
                style={{ fill: "var(--pt-tint-2)" }}
                opacity=".05"
              />
            </svg>
            <div className="sr-ftr-in">
              <div>
                <p className="sr-ftr-name">{hospital?.name}</p>
                <p className="sr-ftr-doc">
                  {pg.doctorDisplayName}
                  {d.specialty ? ` — ${d.specialty}` : ""}
                  {d.degrees ? `. ${d.degrees}` : ""}
                </p>
                {d.registrationNumber && (
                  <p className="sr-ftr-reg">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-shield" />
                    </svg>
                    <span>
                      <b>
                        {d.registrationCouncil ||
                          "Medical council registration"}
                      </b>
                      Registration {d.registrationNumber}
                      {d.systemOfMedicine ? ` · ${d.systemOfMedicine}` : ""}
                    </span>
                  </p>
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
                    <li className="sr-ftr-text">{pg.addressLine}</li>
                  )}
                  {pg.phone && (
                    <li>
                      <a href={`tel:+91${pg.phone}`}>Phone {pg.phone}</a>
                    </li>
                  )}
                  {pg.workingDaysLine && (
                    <li className="sr-ftr-text">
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
            <div className="sr-ftr-base">
              <PublicCredit owner={hospital?.name || pg.doctorDisplayName} />
            </div>
          </footer>
        </div>
      </div>

      {/* PHONE BOTTOM BAR */}
      <nav className="sr-mbar" aria-label="Quick actions">
        {pg.phone && (
          <a
            className="sr-mbar-ic"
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
            className="sr-mbar-ic"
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
          className="sr-mbar-book"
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

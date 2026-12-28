"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import "@/styles/booking-cancel.scss";
import { CSSProperties, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { accentTokens, publicTemplate } from "@/lib/public-theme";
import { cancelBooking, requestCancellationOtp } from "@/lib/public-booking";
import { ApiRequestError } from "@/types/public-booking";
import { PublicIcons } from "@/components/PublicIcons";

const REASONS = [
  "Feeling better",
  "Schedule clash",
  "Travelling",
  "Booked the wrong slot",
  "Will visit another day",
];

interface BookingCancelClientProps {
  fromSlug: string;
  initialRef: string;
  initialState: "ready" | "missing";
  clinicName: string;
  clinicPhone: string;
  templateKey?: string;
  themeColor?: string | null;
}

export function BookingCancelClient({
  fromSlug,
  initialRef,
  initialState,
  clinicName,
  clinicPhone,
  templateKey,
  themeColor,
}: BookingCancelClientProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reference, setReference] = useState(initialRef.toUpperCase());
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [reason, setReason] = useState("");

  const [sending, setSending] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<"reference" | "mobile" | "">("");
  const [devOtp, setDevOtp] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [cancelled, setCancelled] = useState<any>(null);

  const resendTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopResend = useCallback(() => {
    if (resendTimerRef.current) {
      clearInterval(resendTimerRef.current);
      resendTimerRef.current = null;
    }
  }, []);

  const startResend = useCallback(
    (seconds: number) => {
      stopResend();
      setResendIn(seconds);
      resendTimerRef.current = setInterval(() => {
        setResendIn((prev) => {
          if (prev <= 1) {
            stopResend();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    [stopResend]
  );

  useEffect(() => {
    return () => stopResend();
  }, [stopResend]);

  const focusById = (id: string) => {
    setTimeout(() => document.getElementById(id)?.focus());
  };

  const clearError = () => {
    setError("");
    setErrorField("");
  };

  const fail = (message: string, field: "reference" | "mobile" | "" = "") => {
    setError(message);
    setErrorField(field);
    if (field) focusById(field === "reference" ? "cx-ref" : "cx-mobile");
  };

  const getMessage = (err: unknown, fallback: string) => {
    if (!(err instanceof ApiRequestError) || err.status === 0) {
      return "No connection. Check your internet and try again.";
    }
    return err.status < 500 && err.message ? err.message : fallback;
  };

  const onMobileInput = (value: string) => {
    setMobile((value || "").replace(/\D/g, "").slice(0, 10));
    clearError();
  };

  const onOtpInput = (value: string) => {
    setOtp((value || "").replace(/\D/g, "").slice(0, 6));
    clearError();
  };

  const handleRequestOtp = async (e?: FormEvent) => {
    e?.preventDefault();
    if (sending) return;
    const cleanRef = reference.trim().toUpperCase();
    setReference(cleanRef);
    if (cleanRef.length < 4) {
      fail("Enter the booking reference from your confirmation.", "reference");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      fail("Enter the 10-digit mobile number used to book.", "mobile");
      return;
    }

    setSending(true);
    clearError();
    try {
      const res = await requestCancellationOtp({
        mobile,
        appointmentUniqueID: cleanRef,
      });
      setDevOtp(res?.data?.devOtp || "");
      setOtp("");
      setStep(2);
      startResend(60);
      focusById("cx-otp");
    } catch (err) {
      if (err instanceof ApiRequestError && err.data?.code === "OTP_COOLDOWN") {
        setStep(2);
        startResend(Number(err.data.retryAfterSeconds) || 60);
        setError("A code was sent to this number moments ago. Enter it below.");
        focusById("cx-otp");
        return;
      }
      fail(getMessage(err, "We could not send the code. Please try again."));
    } finally {
      setSending(false);
    }
  };

  const handleConfirmCancellation = async (e: FormEvent) => {
    e.preventDefault();
    if (cancelling) return;
    if (otp.length !== 6) {
      fail("Enter the 6-digit code we sent.");
      return;
    }

    setCancelling(true);
    clearError();
    try {
      const res = await cancelBooking({
        mobile,
        appointmentUniqueID: reference,
        otpCode: otp,
        reason,
      });
      setCancelled(res?.data);
      setStep(3);
      stopResend();
      focusById("cx-title");
    } catch (err) {
      if (err instanceof ApiRequestError && err.data?.code === "OTP_EXPIRED") {
        setOtp("");
        stopResend();
        setResendIn(0);
      }
      fail(
        getMessage(err, "We could not cancel this booking. Please try again.")
      );
      focusById("cx-otp");
    } finally {
      setCancelling(false);
    }
  };

  const startOver = () => {
    stopResend();
    setStep(1);
    setOtp("");
    setDevOtp("");
    clearError();
  };

  const resolvedTemplate = publicTemplate(templateKey).key;
  const themeStyle = templateKey
    ? (accentTokens(themeColor, resolvedTemplate) as CSSProperties)
    : undefined;

  if (initialState === "missing") {
    return (
      <div className="cx-root">
        <PublicIcons />
        <div className="pt-load" role="alert">
          <span className="pt-404-code" aria-hidden="true">
            404
          </span>
          <h1>Page not found</h1>
          <p className="pt-404-msg">
            This cancellation link is not valid. Please open the link from your
            booking confirmation or WhatsApp message.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="cx-root"
      data-template={resolvedTemplate}
      style={themeStyle}
    >
      <PublicIcons />
      <main className="cx">
        <div className="cx-card">
          <header className="cx-hd">
            <div className="cx-step">
              {step === 3 ? "Done" : `Step ${step} of 2`}
              {clinicName ? ` · ${clinicName}` : ""}
            </div>
            <h1 id="cx-title" tabIndex={-1}>
              {step === 3 ? "Appointment cancelled" : "Cancel an appointment"}
            </h1>
            <div className="cx-bars" aria-hidden="true">
              <i className="on" />
              <i className={step > 1 ? "on" : undefined} />
            </div>
          </header>

          {/* STEP 1 */}
          {step === 1 && (
            <form className="cx-bd" onSubmit={handleRequestOtp} noValidate>
              <p className="cx-lead">
                Free up your slot so another patient can take it.
              </p>

              <div className="cx-grp">
                <label className="pt-lbl" htmlFor="cx-ref">
                  <span>
                    Booking reference{" "}
                    <span className="pt-req" aria-hidden="true">
                      *
                    </span>
                  </span>
                </label>
                <input
                  id="cx-ref"
                  name="reference"
                  className="pt-fld cx-ref"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={40}
                  required
                  aria-required="true"
                  aria-describedby="cx-ref-help"
                  value={reference}
                  onChange={(e) => {
                    setReference(e.target.value);
                    clearError();
                  }}
                />
                {errorField === "reference" && (
                  <p className="pt-err" role="alert">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-info" />
                    </svg>
                    <span>{error}</span>
                  </p>
                )}
                <p className="pt-note" id="cx-ref-help">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>
                    Shown on your confirmation screen and in the WhatsApp
                    message you saved.
                  </span>
                </p>
              </div>

              <div className="cx-grp">
                <label className="pt-lbl" htmlFor="cx-mobile">
                  <span>
                    Mobile number used to book{" "}
                    <span className="pt-req" aria-hidden="true">
                      *
                    </span>
                  </span>
                </label>
                <div className="pt-tel">
                  <span aria-hidden="true">+91</span>
                  <input
                    id="cx-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    required
                    aria-required="true"
                    value={mobile}
                    onChange={(e) => onMobileInput(e.target.value)}
                  />
                </div>
                {errorField === "mobile" && (
                  <p className="pt-err" role="alert">
                    <svg className="i i-sm" aria-hidden="true">
                      <use href="#ic-info" />
                    </svg>
                    <span>{error}</span>
                  </p>
                )}
              </div>

              {error && !errorField && (
                <p className="pt-err" role="alert">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                className="pt-btn pt-btn--pri pt-btn--block"
                disabled={sending}
              >
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-send" />
                </svg>
                {sending ? "Sending code…" : "Send verification code"}
              </button>

              {fromSlug && (
                <Link
                  className="pt-lnk cx-back"
                  href={`/care/${encodeURIComponent(fromSlug)}`}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-chev-l" />
                  </svg>
                  Back to the doctor&apos;s page
                </Link>
              )}
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form
              className="cx-bd"
              onSubmit={handleConfirmCancellation}
              noValidate
            >
              <div className="cx-chips" aria-live="polite">
                <span>
                  <svg className="i" aria-hidden="true">
                    <use href="#ic-cal" />
                  </svg>
                  {reference}
                </span>
                <span>
                  <svg className="i" aria-hidden="true">
                    <use href="#ic-phone" />
                  </svg>
                  +91 {mobile}
                </span>
              </div>

              <div className="cx-otp">
                <p className="cx-otp-sent">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-check-c" />
                  </svg>
                  <span>
                    Code sent on WhatsApp to <b>+91 {mobile}</b>
                  </span>
                </p>
                <label className="pt-lbl" htmlFor="cx-otp">
                  6-digit code
                </label>
                <input
                  id="cx-otp"
                  name="otp"
                  className="pt-fld pt-fld--otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="······"
                  value={otp}
                  onChange={(e) => onOtpInput(e.target.value)}
                />
                <div className="cx-otp-row">
                  <button
                    type="button"
                    className="pt-lnk"
                    disabled={resendIn > 0 || sending}
                    onClick={() => void handleRequestOtp()}
                  >
                    {resendIn > 0
                      ? `Resend code in ${resendIn}s`
                      : sending
                        ? "Sending…"
                        : "Resend code"}
                  </button>
                  <span className="cx-spacer" />
                  {devOtp && (
                    <button
                      type="button"
                      className="pt-lnk cx-dev"
                      onClick={() => onOtpInput(devOtp)}
                    >
                      Dev: fill {devOtp}
                    </button>
                  )}
                </div>
              </div>

              <div className="cx-grp">
                <div className="pt-lbl" id="cx-l-reason">
                  Reason <span className="pt-hint">Optional</span>
                </div>
                <div
                  className="cx-reasons"
                  role="group"
                  aria-labelledby="cx-l-reason"
                >
                  {REASONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={reason === r}
                      onClick={() => setReason((prev) => (prev === r ? "" : r))}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="pt-err" role="alert">
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-info" />
                  </svg>
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                className="pt-btn pt-btn--danger pt-btn--block"
                disabled={cancelling || otp.length !== 6}
              >
                {cancelling ? "Cancelling…" : "Cancel my appointment"}
              </button>
              <button
                type="button"
                className="pt-lnk cx-back"
                onClick={startOver}
              >
                <svg className="i i-sm" aria-hidden="true">
                  <use href="#ic-chev-l" />
                </svg>
                Use a different reference
              </button>
            </form>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="cx-bd cx-done">
              <span className="cx-done-mark" aria-hidden="true">
                <svg className="i i-lg">
                  <use href="#ic-check" />
                </svg>
              </span>
              <p className="cx-lead">{cancelled?.message}</p>

              <dl className="cx-recap">
                <div>
                  <dt>Reference</dt>
                  <dd>{cancelled?.appointmentUniqueID}</dd>
                </div>
                <div>
                  <dt>Token</dt>
                  <dd>#{cancelled?.tokenNumber}</dd>
                </div>
                <div className="cx-full">
                  <dt>Was scheduled</dt>
                  <dd>
                    {cancelled?.appointmentDate}
                    {cancelled?.doctorName && (
                      <small>{cancelled.doctorName}</small>
                    )}
                  </dd>
                </div>
              </dl>

              {fromSlug && (
                <Link
                  className="pt-btn pt-btn--pri pt-btn--block"
                  href={`/care/${encodeURIComponent(fromSlug)}`}
                >
                  <svg className="i i-sm" aria-hidden="true">
                    <use href="#ic-cal-check" />
                  </svg>
                  Book another time
                </Link>
              )}
            </div>
          )}

          {clinicPhone && step !== 3 && (
            <p className="cx-help">
              Booked at reception, or stuck?{" "}
              <a href={`tel:+91${clinicPhone}`}>Call us on {clinicPhone}</a>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

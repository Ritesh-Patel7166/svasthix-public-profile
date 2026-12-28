/**
 * Icon sprite for the public patient pages. Rendered once per page; every
 * `<svg className="i"><use href="#ic-…" /></svg>` on that page resolves against it.
 */
export function PublicIcons() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <symbol id="ic-plus" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="4.5" />
          <path d="M12 7.6v8.8M7.6 12h8.8" />
        </symbol>
        <symbol id="ic-stetho" viewBox="0 0 24 24">
          <path d="M5 3v5a4 4 0 0 0 8 0V3" />
          <path d="M9 12v3a5 5 0 0 0 5 5 4 4 0 0 0 4-4v-2" />
          <circle cx="18" cy="11" r="2.2" />
          <path d="M3.6 3h2.8M11.6 3h2.8" />
        </symbol>
        <symbol id="ic-phone" viewBox="0 0 24 24">
          <path d="M15.6 21a13.6 13.6 0 0 1-12.6-12.6A2.4 2.4 0 0 1 5.4 6h2.2a1.6 1.6 0 0 1 1.6 1.4c.1 1 .3 1.9.6 2.8a1.6 1.6 0 0 1-.4 1.7l-1 1a11 11 0 0 0 4.7 4.7l1-1a1.6 1.6 0 0 1 1.7-.4c.9.3 1.8.5 2.8.6A1.6 1.6 0 0 1 20 18.4V21Z" />
        </symbol>
        <symbol id="ic-wa" viewBox="0 0 24 24">
          <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z" />
          <path
            d="M9 9.2c0 3 2.4 5.4 5.4 5.4.6 0 1.1-.5 1.1-1.1l-1.6-.8-1 .9a4.3 4.3 0 0 1-2-2l.9-1-.8-1.6c-.6 0-1.1.5-1.1 1.1Z"
            fill="currentColor"
            stroke="none"
          />
        </symbol>
        <symbol id="ic-mail" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="2.6" />
          <path d="m3.6 7.4 8.4 6 8.4-6" />
        </symbol>
        <symbol id="ic-cal" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </symbol>
        <symbol id="ic-cal-check" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4" />
        </symbol>
        <symbol id="ic-clock" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.4V12l3.2 2" />
        </symbol>
        <symbol id="ic-pin" viewBox="0 0 24 24">
          <path d="M12 21.5s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z" />
          <circle cx="12" cy="10.2" r="2.6" />
        </symbol>
        <symbol id="ic-shield" viewBox="0 0 24 24">
          <path d="M12 3 5 5.6v5.9c0 4.4 3 7.9 7 9.5 4-1.6 7-5.1 7-9.5V5.6Z" />
          <path d="M9 12.2l2.1 2.1L15.2 10" />
        </symbol>
        <symbol id="ic-flask" viewBox="0 0 24 24">
          <path d="M9 3h6M10 3v5.3L5.6 16a3 3 0 0 0 2.6 4.5h7.6A3 3 0 0 0 18.4 16L14 8.3V3" />
          <path d="M7.4 14h9.2" />
        </symbol>
        <symbol id="ic-rupee" viewBox="0 0 24 24">
          <path d="M6 3h12M6 8h12M6 13h3M9 13c6.667 0 6.667-10 0-10M6 13l8.5 8" />
        </symbol>
        <symbol id="ic-x" viewBox="0 0 24 24">
          <path d="M6 6l12 12M18 6 6 18" />
        </symbol>
        <symbol id="ic-chev-l" viewBox="0 0 24 24">
          <path d="M14.5 5 8 12l6.5 7" />
        </symbol>
        <symbol id="ic-chev-r" viewBox="0 0 24 24">
          <path d="M9.5 5 16 12l-6.5 7" />
        </symbol>
        <symbol id="ic-chev-d" viewBox="0 0 24 24">
          <path d="m5 9.5 7 6.5 7-6.5" />
        </symbol>
        <symbol id="ic-check" viewBox="0 0 24 24">
          <path d="M20 6 9 17l-5-5" />
        </symbol>
        <symbol id="ic-check-c" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.2 12.3l2.6 2.6 5-5.2" />
        </symbol>
        <symbol id="ic-sunrise" viewBox="0 0 24 24">
          <path d="M12 3v3M4.6 7.6 6.7 9.7M19.4 7.6 17.3 9.7M2.5 17h3.3M18.2 17h3.3M8 17a4 4 0 0 1 8 0" />
          <path d="M3 21h18" />
        </symbol>
        <symbol id="ic-sun" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6" />
        </symbol>
        <symbol id="ic-moon" viewBox="0 0 24 24">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </symbol>
        <symbol id="ic-user" viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="3.6" />
          <path d="M4.6 20a7.4 7.4 0 0 1 14.8 0" />
        </symbol>
        <symbol id="ic-users" viewBox="0 0 24 24">
          <circle cx="9" cy="8" r="3.4" />
          <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
          <path d="M16.2 5.1a3.4 3.4 0 0 1 0 6.6M17.4 14.2A5.6 5.6 0 0 1 21.5 20" />
        </symbol>
        <symbol id="ic-plus-u" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </symbol>
        <symbol id="ic-download" viewBox="0 0 24 24">
          <path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.500 16.500v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
        </symbol>
        <symbol id="ic-print" viewBox="0 0 24 24">
          <path d="M7 9V3.5h10V9" />
          <rect x="3" y="9" width="18" height="7.5" rx="2.2" />
          <path d="M7 14h10v6.5H7z" />
        </symbol>
        <symbol id="ic-send" viewBox="0 0 24 24">
          <path d="M21 3 3 10.4l7 2.6 2.6 7Z" />
          <path d="M21 3l-8.4 17" />
        </symbol>
        <symbol id="ic-info" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5.2M12 7.9h.01" />
        </symbol>
        <symbol id="ic-lock" viewBox="0 0 24 24">
          <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.6" />
          <path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9" />
        </symbol>
        <symbol id="ic-award" viewBox="0 0 24 24">
          <circle cx="12" cy="9" r="5.6" />
          <path d="M8.4 13.6 7 21.5l5-2.6 5 2.6-1.4-7.9" />
        </symbol>
        <symbol id="ic-cap" viewBox="0 0 24 24">
          <path d="M2.5 8.6 12 4.4l9.5 4.2L12 12.8Z" />
          <path d="M6.6 10.5v4.9c0 1.6 2.4 2.9 5.4 2.9s5.4-1.3 5.4-2.9v-4.9" />
          <path d="M21.5 8.6v5.6" />
        </symbol>
        <symbol id="ic-arrow-r" viewBox="0 0 24 24">
          <path d="M4 12h15M13 6l6 6-6 6" />
        </symbol>
        <symbol id="ic-instagram" viewBox="0 0 24 24">
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r=".9" fill="currentColor" stroke="none" />
        </symbol>
        <symbol id="ic-facebook" viewBox="0 0 24 24">
          <path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H9v3h2.5V21" />
        </symbol>
        <symbol id="ic-youtube" viewBox="0 0 24 24">
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="m10.2 9.3 4.6 2.7-4.6 2.7Z" fill="currentColor" />
        </symbol>
        <symbol id="ic-star" viewBox="0 0 24 24">
          <path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z" />
        </symbol>
        <symbol id="ic-chat" viewBox="0 0 24 24">
          <path d="M20.5 12a7.6 7.6 0 0 1-11 6.8L4 20l1.3-4.6A7.6 7.6 0 1 1 20.5 12Z" />
          <path d="M9 10.5h6M9 13.6h3.6" />
        </symbol>
        <symbol id="ic-lang" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.400 5.600 12 3Z" />
        </symbol>
        <symbol id="ic-heart" viewBox="0 0 24 24">
          <path d="M19.5 12.6 12 20l-7.5-7.400A5 5 0 0 1 12 5.600a5 5 0 0 1 7.500 7Z" />
        </symbol>
        <symbol id="ic-scan" viewBox="0 0 24 24">
          <path d="M7 3.5a12 12 0 0 1 0 17M11.5 6a8 8 0 0 1 0 12M16 8.600a4 4 0 0 1 0 6.800" />
          <circle cx="3.4" cy="12" r="1.5" />
        </symbol>
        <symbol id="ic-gauge" viewBox="0 0 24 24">
          <path d="M3.5 17a9 9 0 1 1 17 0" />
          <path d="M12 17l4.200-4.800" />
          <circle cx="12" cy="17" r="1.6" />
          <path d="M3.5 17h2M18.500 17h2" />
        </symbol>
        <symbol id="ic-droplet" viewBox="0 0 24 24">
          <path d="M12 3.200s6 6.200 6 10.300a6 6 0 1 1-12 0C6 9.400 12 3.200 12 3.200Z" />
          <path d="M9.600 14.600a2.600 2.600 0 0 0 2.600 2.600" />
        </symbol>
        <symbol id="ic-monitor" viewBox="0 0 24 24">
          <rect x="2.500" y="4" width="19" height="13" rx="2.500" />
          <path d="M8 21h8M12 17v4" />
          <path d="M5.600 10.600h2L9 8.200l1.800 5 1.900-6 1.500 3.400h3.200" />
        </symbol>
        <symbol id="ic-syringe" viewBox="0 0 24 24">
          <path d="m17 3 4 4M19 5l-3 3M14.500 5.500l4 4L9 19H5v-4Z" />
          <path d="m3 21 2-2M10.500 9.500l2 2M8 12l2 2" />
        </symbol>
        <symbol id="ic-tooth" viewBox="0 0 24 24">
          <path d="M7.500 3.500C5 3.500 3.700 5.600 4 8.300c.3 2.500 1.100 3.600 1.500 6 .4 2.600.6 6.200 2.300 6.200 1.900 0 1.300-5.400 4.200-5.400s2.300 5.400 4.200 5.400c1.700 0 1.900-3.600 2.300-6.200.4-2.400 1.200-3.500 1.500-6 .3-2.700-1-4.800-3.500-4.800-1.900 0-2.800 1.100-4.500 1.100S9.400 3.500 7.500 3.500Z" />
        </symbol>
        <symbol id="ic-eye" viewBox="0 0 24 24">
          <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" />
          <circle cx="12" cy="12" r="3" />
        </symbol>
        <symbol id="ic-bone" viewBox="0 0 24 24">
          <path d="M8.300 15.700 15.700 8.300M6 13.400a2.700 2.700 0 1 0-2.500 4.100 2.700 2.700 0 1 0 4.100 2.500 2.700 2.700 0 0 0 .7-4.300M18 10.600a2.700 2.700 0 1 0 2.500-4.100 2.700 2.700 0 1 0-4.100-2.500 2.700 2.700 0 0 0-.7 4.300" />
        </symbol>
        <symbol id="ic-snow" viewBox="0 0 24 24">
          <path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800" />
        </symbol>
        <symbol id="ic-card" viewBox="0 0 24 24">
          <rect x="2.500" y="5" width="19" height="14" rx="2.500" />
          <path d="M2.500 9.600h19M6 14.400h4" />
        </symbol>
        <symbol id="ic-car" viewBox="0 0 24 24">
          <path d="M3 13.500l1.800-5A2.400 2.400 0 0 1 7.100 7h9.800a2.400 2.400 0 0 1 2.300 1.500l1.800 5" />
          <path d="M2.600 13.500h18.800V18H2.600z" />
          <circle cx="7" cy="18.400" r="1.600" />
          <circle cx="17" cy="18.400" r="1.600" />
        </symbol>
        <symbol id="ic-ramp" viewBox="0 0 24 24">
          <path d="M2.500 19.500h19" />
          <path d="M3.500 19.500 15.500 6.500" />
          <path d="M15.500 6.500h5v13h-5z" />
          <path d="M17 10.500h2M17 14h2" />
        </symbol>
        <symbol id="ic-lounge" viewBox="0 0 24 24">
          <path d="M4 11V7.600A2.600 2.600 0 0 1 6.600 5h10.800A2.600 2.600 0 0 1 20 7.600V11" />
          <path d="M2.600 11.500h18.800v5.400H2.600z" />
          <path d="M5 16.900V20M19 16.900V20" />
          <path d="M7.500 11.500V8.800h9v2.700" />
        </symbol>
        <symbol id="ic-wifi" viewBox="0 0 24 24">
          <path d="M2.500 9a14 14 0 0 1 19 0M5.600 12.600a9.400 9.400 0 0 1 12.800 0M8.800 16a4.800 4.800 0 0 1 6.400 0" />
          <circle cx="12" cy="19.300" r=".9" />
        </symbol>
      </defs>
    </svg>
  );
}

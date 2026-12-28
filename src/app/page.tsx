import { PublicIcons } from "@/components/PublicIcons";
import { PublicCredit } from "@/components/PublicCredit";

export default function HomePage() {
  return (
    <div className="hp-root">
      <PublicIcons />
      <div className="pt-load" style={{ maxWidth: 640, margin: "0 auto" }}>
        <span className="pt-load-mark" aria-hidden="true">
          <svg className="i">
            <use href="#ic-stetho" />
          </svg>
        </span>
        <h1>Svasthix Public Healthcare Portal</h1>
        <p className="pt-404-msg">
          Open <strong>/healthcare/&lt;slug&gt;</strong> for a clinic or
          hospital directory, <strong>/care/&lt;slug&gt;</strong> for a
          doctor&apos;s booking page, or{" "}
          <strong>/booking/cancel?from=&lt;slug&gt;</strong> to cancel an
          appointment.
        </p>
        <div style={{ marginTop: 12 }}>
          <a
            className="pt-btn pt-btn--pri"
            href="https://svasthix.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Svasthix
          </a>
        </div>
        <div style={{ marginTop: 28, width: "100%" }}>
          <PublicCredit owner="Svasthix" />
        </div>
      </div>
    </div>
  );
}

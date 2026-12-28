import { PublicIcons } from "./PublicIcons";

export function PortalLoading() {
  return (
    <div className="hp-root">
      <PublicIcons />
      <div className="pt-load" role="status">
        <span className="pt-load-mark" aria-hidden="true">
          <svg className="i">
            <use href="#ic-plus" />
          </svg>
        </span>
        <svg className="pt-load-pulse" viewBox="0 0 230 38" aria-hidden="true">
          <path d="M2 21h66l9-13 13 25 13-30 11 18h114" />
        </svg>
        <p>Getting things ready…</p>
      </div>
    </div>
  );
}

export function PortalNotFound() {
  return (
    <div className="hp-root">
      <PublicIcons />
      <div className="pt-load" role="alert">
        <span className="pt-404-code" aria-hidden="true">
          404
        </span>
        <h1>Page not found</h1>
        <p className="pt-404-msg">
          This link may be mistyped, or the page is no longer available. Please
          check the address and try again.
        </p>
      </div>
    </div>
  );
}

export function PortalError({
  onRetry,
  retrying = false,
}: {
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div className="hp-root">
      <PublicIcons />
      <div className="pt-load" role="alert">
        <span className="pt-load-mark" aria-hidden="true">
          <svg className="i">
            <use href="#ic-info" />
          </svg>
        </span>
        <h1>We couldn&apos;t load this page</h1>
        <p className="pt-404-msg">
          This is usually a slow or busy connection. Please try again in a
          moment.
        </p>
        {onRetry && (
          <button
            type="button"
            className="pt-btn pt-btn--pri"
            onClick={onRetry}
            disabled={retrying}
          >
            {retrying ? "Retrying…" : "Try again"}
          </button>
        )}
      </div>
    </div>
  );
}

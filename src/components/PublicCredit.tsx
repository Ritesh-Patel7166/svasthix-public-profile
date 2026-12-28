import Image from "next/image";

interface PublicCreditProps {
  owner: string;
}

/**
 * Closing row of the footer: practice copyright on the left,
 * "Online booking by Svasthix" credit on the right.
 */
export function PublicCredit({ owner }: PublicCreditProps) {
  const year = new Date().getFullYear();

  return (
    <div className="pt-credit">
      <p className="copy">
        © {year} {owner}
      </p>
      <a
        className="credit"
        href="https://svasthix.com"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Online booking by Svasthix (opens svasthix.com)"
      >
        <Image
          src="/assets/brand/svasthix-mark.png"
          alt=""
          width={34}
          height={34}
          loading="lazy"
          decoding="async"
        />
        <span className="credit-txt">
          <small>Online booking by</small>
          <b>Svasthix</b>
        </span>
      </a>
    </div>
  );
}

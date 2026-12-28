import Image from "next/image";
import Link from "next/link";

type BrandMarkProps = {
  className?: string;
  ariaLabel?: string;
};

export function BrandMark({ className, ariaLabel }: BrandMarkProps) {
  const classes = className ? `brand ${className}` : "brand";

  return (
    <Link href="/" className={classes} aria-label={ariaLabel}>
      <span className="brand-mark" aria-hidden="true">
        <Image
          src="/images/spiral-world-logo.png"
          alt=""
          width={44}
          height={44}
          className="brand-logo"
          priority
        />
      </span>
      <span className="brand-copy">
        <strong>SPIRAL WORLD</strong>
        <small>JOURNAL</small>
      </span>
    </Link>
  );
}

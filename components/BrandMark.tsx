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
        S
      </span>
      <span className="brand-copy">
        <strong>SPIRAL WORLD</strong>
        <small>JOURNAL</small>
      </span>
    </Link>
  );
}

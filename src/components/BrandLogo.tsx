type BrandLogoProps = {
  /** Exibe o nome ao lado do monograma */
  withWordmark?: boolean;
  /** Nome curto no shell; completo no onboarding */
  wordmark?: "short" | "full";
  className?: string;
};

/** Monograma PP em cápsula lima — cabe no sidebar sem quebrar. */
export function BrandLogo({
  withWordmark = false,
  wordmark = "short",
  className,
}: BrandLogoProps) {
  const label = wordmark === "full" ? "Personal Pocket" : "Personal P.";

  return (
    <span className={["brand-logo", className].filter(Boolean).join(" ")}>
      <svg
        className="brand-mark"
        viewBox="0 0 40 40"
        width="40"
        height="40"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="12" fill="var(--accent)" />
        {/* P esquerda */}
        <path
          fill="var(--ink)"
          d="M9.2 9.5h8.6c4.1 0 6.7 2.2 6.7 5.7 0 3.6-2.6 5.8-6.7 5.8h-4.2V30.5H9.2V9.5Zm4.4 4v3.6h3.8c1.7 0 2.6-.8 2.6-1.8s-.9-1.8-2.6-1.8H13.6Z"
        />
        {/* P direita — sobreposta, sugerindo pocket/camadas */}
        <path
          fill="var(--ink)"
          opacity="0.55"
          d="M18.4 14.2h7.2c3.4 0 5.5 1.8 5.5 4.7 0 3-2.1 4.8-5.5 4.8h-3.5v5.8h-3.7V14.2Zm3.7 3.2v2.9h3.1c1.4 0 2.1-.6 2.1-1.45 0-.85-.7-1.45-2.1-1.45h-3.1Z"
        />
      </svg>
      {withWordmark ? (
        <span className="brand-word">{label}</span>
      ) : (
        <span className="sr-only">Personal Pocket</span>
      )}
    </span>
  );
}

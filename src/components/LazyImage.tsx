import { useState } from "react";
import { useInView } from "../hooks/useInView";

type Props = {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  /** Prioridade só para o destaque da sessão/detalhe. */
  priority?: boolean;
  onError?: () => void;
};

/**
 * Só pede a URL quando o quadro está perto da viewport.
 * Mostra um placeholder até o decode terminar (evita “piscar” a lista).
 */
export function LazyImage({
  src,
  alt,
  className = "",
  width,
  height,
  priority = false,
  onError,
}: Props) {
  const { ref, visible } = useInView<HTMLSpanElement>(priority ? "0px" : "280px");
  const [loaded, setLoaded] = useState(false);
  const ready = priority || visible;

  return (
    <span
      ref={ref}
      className={`lazy-image ${loaded ? "is-loaded" : "is-pending"} ${className}`.trim()}
      style={width && height ? { width, height } : undefined}
    >
      {ready ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "low"}
          onLoad={() => setLoaded(true)}
          onError={onError}
        />
      ) : null}
    </span>
  );
}

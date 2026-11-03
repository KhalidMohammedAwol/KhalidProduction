import type { Asset } from "../../content/types";

interface MediaProps extends Asset {
  className?: string;
  loading?: "eager" | "lazy";
  sizes?: string;
}

export function Media({
  src,
  alt,
  position,
  className,
  loading = "lazy",
}: MediaProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      style={{ objectPosition: position ?? "center" }}
    />
  );
}

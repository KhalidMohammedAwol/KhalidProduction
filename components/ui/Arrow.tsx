interface ArrowProps {
  direction?: "right" | "up-right";
  className?: string;
}

export function Arrow({ direction = "up-right", className }: ArrowProps) {
  const path =
    direction === "right"
      ? "M2 8h12M10 3l5 5-5 5"
      : "M3 13 13 3M5 3h8v8";

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={path} stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

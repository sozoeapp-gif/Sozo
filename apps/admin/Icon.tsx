import { paths } from "@sozo/ui/icons";

// Use the gallery paths directly so the web dashboard doesn't bundle mobile screens.
export function Icon({
  name,
  size = 22,
  color = "#111923",
  stroke = 1.8,
}: {
  name: keyof typeof paths;
  size?: number;
  color?: string;
  stroke?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d={paths[name]}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

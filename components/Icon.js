// The site's UI icons, drawn on a 24px grid with each shape's bounding box
// centred on (12, 12), so they sit dead centre in round buttons. Thin square-
// capped strokes to match the SN mark's viewfinder corners. Drawn in
// currentColor, and display:block so no text baseline nudges them off centre.
const paths = {
  close: "M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5",
  right: "M5 12H19M13 6l6 6-6 6",
  left: "M19 12H5M11 6l-6 6 6 6",
  external: "M7.5 16.5 16.5 7.5M9 7.5H16.5V15",
  expand: "M14 4H20V10M10 20H4V14M20 4 14 10M4 20 10 14",
};

export default function Icon({ name, className = "h-4 w-4", strokeWidth = 1.5 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`block shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

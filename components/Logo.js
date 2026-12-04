// The SykoNaught mark: "SN" set inside viewfinder corners.
// Drawn in currentColor, so text colour classes (and hover colours) style it.
export default function Logo({ className = "", title }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" aria-hidden={title ? undefined : true} role={title ? "img" : undefined} focusable="false">
      {title && <title>{title}</title>}
      <path d="M10 24V10H24M76 10H90V24M90 76V90H76M24 90H10V76" strokeWidth="5" strokeLinecap="square" />
      <path d="M47 33.5H30.5Q24.5 33.5 24.5 39.5V44Q24.5 50 30.5 50H41Q47 50 47 56V60.5Q47 66.5 41 66.5H22" strokeWidth="7" />
      <path d="M53 70V30H60.36L71.5 54.09V30H78.5V70H71.14L60 45.91V70Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

// The SykoNaught mark: "SN" set inside viewfinder corners.
// Drawn in currentColor, so text colour classes (and hover colours) style it.
// Each piece is its own element so the `animated` hover (globals.css,
// .sn-mark) can move them: the corners open out and the letters redraw.
// Without `animated` the mark is static.
export default function Logo({ className = "", title, animated = false }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${animated ? "sn-mark overflow-visible" : ""} ${className}`}
      fill="none"
      stroke="currentColor"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <g strokeWidth="5" strokeLinecap="square">
        <path className="sn-c sn-tl" d="M10 24V10H24" />
        <path className="sn-c sn-tr" d="M76 10H90V24" />
        <path className="sn-c sn-br" d="M90 76V90H76" />
        <path className="sn-c sn-bl" d="M24 90H10V76" />
      </g>
      <path className="sn-s" pathLength="1" d="M47 33.5H30.5Q24.5 33.5 24.5 39.5V44Q24.5 50 30.5 50H41Q47 50 47 56V60.5Q47 66.5 41 66.5H22" strokeWidth="7" />
      <g className="sn-n" fill="currentColor" stroke="none">
        <rect className="sn-n1" x="53" y="30" width="7" height="40" />
        <path className="sn-n2" d="M53 30H60.36L78.5 70H71.14Z" />
        <rect className="sn-n3" x="71.5" y="30" width="7" height="40" />
      </g>
    </svg>
  );
}

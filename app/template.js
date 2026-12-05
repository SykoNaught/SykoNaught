// A soft fade between pages. No wipes. Plain CSS (see .page-in in globals.css),
// starting just above zero so the browser still counts the first paint.
export default function Template({ children }) {
  return <div className="page-in">{children}</div>;
}

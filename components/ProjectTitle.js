import Image from "next/image";

// A project's name. When the project has its own logo (Unfallen), the real
// logo is shown. When it has its own wordmark style (Penumbra), the name is
// set the way its site sets it (Penumbra, SykoNova, Galaxy Planner). Otherwise it's the display font. Logos and
// wordmarks are sized in em, so they scale with the parent's font size.
export default function ProjectTitle({ project, height = "0.78em", className = "", sizes = "60vw", priority = false }) {
  if (project.wordmark === "penumbra") {
    return (
      <span
        aria-label={project.title}
        className={`inline-block whitespace-nowrap font-penumbra font-light uppercase text-stone ${className}`}
        style={{ fontSize: "0.56em", letterSpacing: "0.42em", lineHeight: 1 }}
      >
        {project.title}
      </span>
    );
  }
  if (project.wordmark === "sykonova") {
    return (
      <span aria-label={project.title} className={`inline-block whitespace-nowrap font-sykonova font-medium normal-case ${className}`} style={{ fontSize: "0.72em", lineHeight: 1 }}>
        <span className="text-stone">Syko</span>
        <span style={{ color: "#52a2fb" }}>Nova</span>
      </span>
    );
  }
  if (project.wordmark === "galaxy") {
    return (
      <span aria-label={project.title} className={`inline-flex flex-wrap items-baseline gap-x-[0.35em] gap-y-[0.15em] font-galaxy uppercase ${className}`} style={{ fontSize: "0.5em", lineHeight: 1, letterSpacing: "0.08em" }}>
        <span className="font-bold text-stone">Galaxy</span>
        <span className="font-normal text-[#e0a526]">Planner</span>
      </span>
    );
  }
  if (!project.logo) return project.title;
  const { src, width, height: h } = project.logo;
  return (
    <span className={`inline-block align-baseline ${className}`}>
      <Image
        src={src}
        alt={project.title}
        width={width}
        height={h}
        sizes={sizes}
        priority={priority}
        unoptimized={src.endsWith(".svg")}
        style={{ height, width: "auto", maxWidth: "100%" }}
        className="drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)]"
      />
    </span>
  );
}

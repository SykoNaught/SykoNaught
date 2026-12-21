import Image from "next/image";

// Items are strings, or { title, logo } for a project with its own logo,
// which is shown as the real logo instead of set in our font. Every copy of an
// item is styled the same, so nothing changes colour when the loop wraps, and
// logos are sized to the cap height of the text wordmarks beside them.
export default function Marquee({ items }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden py-10 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]" aria-hidden="true">
      <div className="marquee">
        {row.map((item, i) => (
          <span key={i} className="flex items-center whitespace-nowrap">
            {typeof item !== "string" && item.wordmark === "penumbra" ? (
              <span className={`px-10 font-penumbra font-light uppercase text-[clamp(1.8rem,4vw,4rem)] leading-none tracking-[0.42em] text-bone/40`}>{item.title}</span>
            ) : typeof item !== "string" && item.wordmark === "sykonova" ? (
              <span className={`px-10 font-sykonova font-medium text-[clamp(2.2rem,5vw,5rem)] leading-none opacity-45`}><span className="text-[#f2eadc]">Syko</span><span className="text-[#52a2fb]">Nova</span></span>
            ) : typeof item !== "string" && item.wordmark === "galaxy" ? (
              <span className={`flex items-baseline gap-4 px-10 font-galaxy uppercase text-[clamp(1.8rem,3.8vw,3.8rem)] leading-none tracking-[0.08em] opacity-45`}><span className="font-bold text-stone">Galaxy</span><span className="text-[#e0a526]">Planner</span></span>
            ) : typeof item === "string" ? (
              <span className={`px-10 font-display text-[clamp(3rem,7vw,7rem)] leading-none text-outline`}>{item}</span>
            ) : (
              <span className="flex items-center px-10 text-[clamp(1.8rem,3.8vw,3.8rem)] leading-none">
                <Image src={item.logo.src} alt="" width={item.logo.width} height={item.logo.height} sizes="40vw" unoptimized={item.logo.src.endsWith(".svg")} style={{ height: "0.68em", width: "auto" }} className="opacity-40" />
              </span>
            )}
            <span className="h-2 w-2 rounded-full bg-ember/70" />
          </span>
        ))}
      </div>
    </div>
  );
}

// Every project on the site lives here. Add an entry and it shows up on
// /projects, gets its own /projects/<slug> page, and lands in the home page showcase
// if featured is true. Images live in /public/images/work and videos in /public/videos.

export const projects = [
  {
    slug: "unfallen",
    // Search and social description (about 150 characters).
    description: "The official website for Unfallen, our multiplayer open-world survival game. Brand, marketing and web design & build by SykoNaught for Vast Games.",
    title: "Unfallen",
    // The game's real logo (© Vast Games). Shown in place of the title text.
    logo: { src: "/images/work/unfallen-logo-v2.webp", width: 1213, height: 218 },
    kicker: "Game website",
    year: "2026",
    role: ["Brand", "Marketing", "Web design & build", "Assisting creative direction"],
    client: "Vast Games",
    tags: ["Web", "Brand", "Games"],
    featured: true,
    accent: "#e0a54b",
    cover: "/images/work/unfallen-hero.webp",
    video: "/videos/unfallen-survive.mp4",
    videoSmall: "/videos/unfallen-survive-sm.mp4",
    poster: "/images/work/unfallen-hero.webp",
    summary:
      "The official site for Unfallen, our multiplayer open-world survival game, set five years after most of humanity vanished.",
    body: [
      "Unfallen is the first game from Vast Games, a world that comes from our lead developer. I'm a second pair of eyes on the project, helping with creative direction, and I shape our voice online through the brand, the marketing and the web presence.",
      "The site needed to feel like the game: overgrown streets at dusk, long shadows, flashlight beams cutting through the dark. It leads with the game's own light and motion, then introduces visitors to some of the lore and what the game is about, points them to our Steam page and invites them to become part of our communities.",
    ],
    // Screenshots of the live website (and a clip of its opening).
    gallery: [
      { src: "/images/work/unfallen-live-hero.webp", alt: "Unfallen homepage hero with the logo, tagline and Steam wishlist button", wide: true, shot: true, ratio: "1440 / 767" },
      { src: "/images/work/unfallen-live-features.webp", alt: "Explore, fight, build and survive cards above the section on the world the old one left behind", shot: true },
      { src: "/images/work/unfallen-live-about.webp", alt: "About the game section with lore and a fact sheet", shot: true },
      { src: "/images/work/unfallen-live-gallery.webp", alt: "Gallery section with the trailer player", wide: true, shot: true },
      { src: "/images/work/unfallen-live-more.webp", alt: "Cards linking to the world, survival, weapons and vehicles, and factions pages", wide: true, shot: true, ratio: "1440 / 788" },
      { src: "/images/work/unfallen-live-playtest.webp", alt: "Closing banner inviting players to join the Discord for the limited playtest and wishlist on Steam", wide: true, shot: true, ratio: "1440 / 612" },
    ],
    links: [{ label: "unfallengame.com", href: "https://unfallengame.com" }],
  },
  {
    slug: "vast-games",
    // Search and social description (about 150 characters).
    description: "The website and online brand for Vast Games, our independent game studio. Brand, marketing, web design and development by SykoNaught.",
    title: "Vast Games",
    // The studio's real wordmark (Vast Sand #DDBFAA), traced from the official logo
    logo: { src: "/images/work/vast-games-wordmark.svg", width: 3776, height: 1000 },
    kicker: "Studio website & brand",
    year: "2026",
    role: ["Brand", "Marketing", "Web design & build", "Development"],
    client: "Vast Games",
    tags: ["Web", "Brand"],
    featured: true,
    accent: "#d8342b",
    cover: "/images/work/vast-sun.webp",
    poster: "/images/work/vast-panel.webp",
    summary:
      "The website and online brand for our independent studio. We build big worlds worth surviving in.",
    body: [
      "Vast Games is a small, independent studio, and Unfallen is our first game. I'm a member of the development team, and I also look after our brand, marketing and online presence.",
      "The site is built around our mark, a clawed hand eclipsing a blood-red setting sun. It introduces the studio and the team, showcases Unfallen, and points press, platforms and players to the right place.",
    ],
    // Screenshots of the live website (and a clip of its opening).
    gallery: [
      { src: "/images/work/vast-live-hero.webp", video: "/videos/vast-intro.mp4", videoSmall: "/videos/vast-intro-sm.mp4", once: true, alt: "The Vast Games homepage opening: the clawed-hand sun sets behind the horizon and VAST GAMES burns in", wide: true, shot: true },
      { src: "/images/work/vast-real-games-2.png", alt: "The games section featuring Unfallen", shot: true, raw: true, ratio: "1474 / 1001" },
      { src: "/images/work/vast-real-studio-2.png", alt: "The studio section: Small team. Vast worlds.", shot: true, raw: true, ratio: "1474 / 1001" },
      { src: "/images/work/vast-real-footer.png", alt: "The site's closing section: the red sun rising over the footer and the vertical logo", wide: true, shot: true, raw: true, ratio: "1474 / 461" },
    ],
    links: [{ label: "vastgamesstudio.com", href: "https://vastgamesstudio.com" }],
  },
  {
    slug: "penumbra",
    // Search and social description (about 150 characters).
    description: "Penumbra is an emotion-driven audio visualizer by SykoNaught. It reads the emotion in music and voice and shapes up to a million motes to match, live.",
    title: "Penumbra",
    // Set in Penumbra's own wordmark style (Cormorant Garamond Light, wide tracking)
    wordmark: "penumbra",
    kicker: "Emotion-driven audio visualizer",
    year: "2026",
    role: ["Concept", "WebGL", "Audio & ML"],
    tags: ["Audio", "Experiments"],
    featured: true,
    accent: "#b98cff",
    // Justin's own screenshots, served byte for byte (coverRaw / raw skip re-encoding)
    cover: "/images/work/penumbra-shot-title-1.png",
    coverRaw: true,
    // Justin's own recording at its real speed (60 fps), with its last 1.5 s crossfaded
    // into its start so the loop has no jump. Scaled to 1080p / 720p.
    video: "/videos/penumbra-loop.mp4",
    videoSmall: "/videos/penumbra-loop-sm.mp4",
    poster: "/images/work/penumbra-loop-poster.webp",
    posterRaw: true,
    // Dark smoke on black: keep the shading over the clip light so it isn't dimmed
    mediaClear: true,
    summary:
      "A body for sound. Penumbra reads the emotion in music and voice, then shapes up to a million motes into what it feels like, live.",
    body: [
      "I built Penumbra to give sound a body. It doesn't just react to how loud a song is or where the bass sits. It listens for what the sound means: the mood of a track, the feeling in a voice, the instruments playing underneath. Then it moves up to a million motes of light and smoke to match.",
      "Behind it are around 10,000 hours of training, teaching it to hear emotion in music and speech and to pick individual instruments out of a mix. Penumbra is also the embodiment of a local AI I'm building: the form it takes when it listens.",
    ],
    gallery: [
      { src: "/images/work/penumbra-shot-title-1.png", alt: "Penumbra's title screen, with pale gold and white smoke drifting around the name", wide: true, shot: true, raw: true, ratio: "2559 / 1309" },
      {
        src: "/images/work/penumbra-shot-readings-2.png",
        alt: "Penumbra's readings panel for a song: the mood reads brooding, with emotions, style, genres, energy and tension bars and per-instrument meters beside the smoke",
        raw: true,
        ratio: "961 / 1000",
        note: {
          kicker: "Live readings",
          heading: "It hears what a song means",
          body: [
            "As a song plays, Penumbra keeps a running read of it: the mood it settles on, here brooding, and the emotions underneath it, like darkness, calm and love. It also picks up whether it's hearing a voice, the style and genres, the themes and the key.",
            "Energy, tension and release are tracked moment to moment, and each instrument gets its own meter. Every one of those readings shapes the smoke: its colour, its weight and the way it moves.",
          ],
        },
      },
      { src: "/images/work/penumbra-shot-smoke-1.png", alt: "Penumbra's smoke in orange and violet", shot: true, raw: true, ratio: "2556 / 1311" },
      { src: "/images/work/penumbra-shot-smoke-2.png", alt: "Penumbra's smoke gathering in amber", shot: true, raw: true, ratio: "2560 / 1310" },
      { src: "/images/work/penumbra-shot-title-2.png", alt: "Penumbra's title screen, with rose-coloured smoke curling around the name", wide: true, shot: true, raw: true, ratio: "2560 / 1311" },
    ],
    links: [{ label: "penumbra.sykonaught.com", href: "https://penumbra.sykonaught.com" }],
  },
  {
    slug: "sykonova",
    // Search and social description (about 150 characters).
    description: "SykoNova is a space shooter by SykoNaught that started life on an arcade machine. Mine Gravium, haul it home and upgrade before the Valkari find you.",
    title: "SykoNova",
    // Set in SykoNova's own wordmark style (Orbitron, "Syko" in cream and "Nova" in blue)
    wordmark: "sykonova",
    kicker: "Browser game (alpha)",
    year: "2025",
    role: ["Game design", "Development"],
    tags: ["Games"],
    featured: false,
    accent: "#6c5cff",
    cover: "/images/work/sykonova-banner.webp",
    summary: "A space shooter that started life on an arcade machine. Mine Gravium, haul it home, and upgrade before the Valkari find you.",
    body: [
      "SykoNova began as a game for an arcade cabinet I was building. I wanted something of my own to live on it, so I made it. Then I ported it to the web and kept going.",
      "In the browser it grew into a full loop: missions and daily orders from Mission Control, a supply depot and refinement deck for upgrades, a leaderboard, and data logs that tell the story of the war against the Valkari. You're a cadet and you're expendable. Mine Gravium, haul it back, and don't get shredded into stardust.",
    ],
    gallery: [
      { src: "/images/work/sykonova-play.webp", alt: "SykoNova gameplay: a ship defending the depot from incoming fire", wide: true, shot: true },
      { src: "/images/work/sykonova-mission.webp", alt: "Mission Control with the current operation, daily trial and weekly orders", shot: true },
      { src: "/images/work/sykonova-logs.webp", alt: "Data Logs holoterminal with the cadet briefing and threat assessment", shot: true },
    ],
    links: [{ label: "Play the alpha", href: "https://www.sykonova.com" }],
  },
  {
    slug: "galaxy-planner",
    // Search and social description (about 150 characters).
    description: "Galaxy Planner is a resource calculator by SykoNaught for the mobile game Infinite Galaxy. It tells you exactly what your depot can afford.",
    title: "Galaxy Planner",
    // Its own wordmark: Syncopate, wide caps, "Galaxy" bold and "Planner" light gold
    wordmark: "galaxy",
    kicker: "Tool for Infinite Galaxy",
    year: "2022",
    role: ["Design", "Development"],
    tags: ["Web", "Games"],
    featured: false,
    accent: "#e0a526",
    cover: "/images/work/galaxy-planner-space.webp",
    summary: "A resource calculator for the mobile game Infinite Galaxy that tells you exactly what your depot can afford.",
    body: [
      "Galaxy Planner totals the resource packs sitting in your depot and compares them against what an upgrade needs, so you know before you commit.",
    ],
    gallery: [],
    links: [{ label: "galaxyplanner.com", href: "https://galaxyplanner.com/" }],
  },
];

export const featured = projects.filter((p) => p.featured);
export const more = projects.filter((p) => !p.featured);
export const allTags = [...new Set(projects.flatMap((p) => p.tags))];
export const getProject = (slug) => projects.find((p) => p.slug === slug);
export const nextProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

export const socials = [
  { label: "YouTube", href: "https://www.youtube.com/@sykonaught" },
  { label: "TikTok", href: "https://www.tiktok.com/@sykonaught" },
  { label: "X", href: "https://x.com/sykonaught_x" },
];

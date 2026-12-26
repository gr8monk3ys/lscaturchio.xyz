/**
 * The projects that are live on the web, at their canonical URLs.
 *
 * This is what `/llms.txt` and the home page's projects JSON-LD say Lorenzo has
 * built, so answer engines can point people at the real sites. Each summary is
 * taken from the project's own README or its record in `products.tsx`; add no
 * claim here that the project does not make about itself.
 *
 * `slug` names the case study under `/projects/<slug>` when the site has one.
 * `url` is the canonical host, which is not always `products.tsx`'s `demoUrl`:
 * where a project answers on both *.lscaturchio.xyz and *.vivancedata.com, the
 * canonical host is *.lscaturchio.xyz.
 */
export interface LiveProject {
  name: string;
  url: string;
  summary: string;
  slug?: string;
}

export const LIVE_PROJECTS: readonly LiveProject[] = [
  {
    name: "HealthCalc",
    url: "https://healthcalc.xyz",
    summary:
      "56 health and fitness calculators (BMI, body fat, TDEE, GLP-1 tracking, Army fitness testing), each backed by a cited formula. No account, no paywall.",
    slug: "healthcalc",
  },
  {
    name: "Remedi",
    url: "https://remedi.lscaturchio.xyz",
    summary:
      "Search a drug or supplement and get evidence-based natural alternatives, with the strength of evidence and dosage guidance attached.",
    slug: "remedi",
  },
  {
    name: "Blog-AI",
    url: "https://blog-ai.vivancedata.com",
    summary:
      "Generates blog posts and books in a trained brand voice: research, outline, per-section drafting, voice scoring, fact-checking and SEO.",
    slug: "blog-ai",
  },
  {
    name: "BetEdge AI",
    url: "https://betedges.com",
    summary:
      "Sports betting analytics: NBA, NFL, MLB and NHL predictions, real-time odds comparison across sportsbooks, and transparent performance tracking.",
  },
  {
    name: "Link Flame",
    url: "https://link-flame.lscaturchio.xyz",
    summary:
      "An eco-friendly storefront and blog where every product carries its certifications, values and a yearly impact figure against its single-use equivalent.",
  },
  {
    name: "InfiniStar",
    url: "https://infinistar.lscaturchio.xyz",
    summary:
      "AI chat, creator discovery, subscriptions and real-time messaging in one app.",
  },
  {
    name: "Posy",
    url: "https://posygolf.com",
    summary: "Golf tees with a flower for a head.",
  },
  {
    name: "Monkey SMP",
    url: "https://playmonkeysmp.com",
    summary:
      "A free Minecraft economy server with lifesteal PvP and short seasons, for Java and Bedrock, with a live world map.",
    slug: "monkey-smp",
  },
  {
    name: "Numen",
    url: "https://numen.lscaturchio.xyz",
    summary:
      "A numerology calculator: a name and a birth date give their Pythagorean and Chaldean numbers, with every reduction shown in full, computed in the browser.",
  },
  {
    name: "MTG Deck Lab",
    url: "https://mtg.lscaturchio.xyz",
    summary:
      "Builds Magic: The Gathering Commander decks as an optimisation problem: a mixed-integer program picks 99 cards for a commander, bracket and budget.",
    slug: "mtg-deck-lab",
  },
  {
    name: "Grasping Straws?",
    url: "https://straws.lscaturchio.xyz",
    summary:
      "A mobile-first web app that deals one card at a time from an original deck of lateral-thinking prompts, in the spirit of Oblique Strategies.",
  },
  {
    name: "Finance Owl",
    url: "https://finance-owl.lscaturchio.xyz",
    summary:
      "A personal finance app (bank sync, budgets, investments) across web and mobile, where the AI features are optional and can run on a local model.",
    slug: "finance-owl",
  },
  {
    name: "Album Conceptualizer",
    url: "https://album-conceptualizer.lscaturchio.xyz",
    summary:
      "Turns one idea into an album blueprint: album bible, tracklist, lyric drafts, chord progressions and narrative arcs, ready to hand off to a DAW.",
    slug: "album-conceptualizer",
  },
  {
    name: "Front Desk",
    url: "https://discord.lscaturchio.xyz",
    summary:
      "The bot that runs his Discord server: levels, roles, moderation, a Minecraft bridge, and a catch-up summary of what you missed, written by a local model.",
    slug: "front-desk",
  },
];

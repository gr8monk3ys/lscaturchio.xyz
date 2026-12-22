import Link from "next/link";
import { Gloss, Spread } from "@/components/ui/spread";
import { PERSONAL_FAVORITES } from "@/constants/favorites";

export function WhoIAm() {
  return (
    <Spread
      folio="Who I am"
      marginLabel="Favourites"
      margin={PERSONAL_FAVORITES.slice(0, 6).map((item) => (
        <Gloss key={item.label} label={item.label}>
          {item.value}
        </Gloss>
      ))}
    >
      <h2 data-seal="About" className="text-section-title">The rest of it.</h2>
      <p className="text-statement mt-5 max-w-[34em] text-foreground">
        Southern California. Absurdism, film as a way of thinking, and music made
        at home. I climb, run, and surf badly enough to keep enjoying it.
      </p>
      {/* preload="metadata", not "none": there is no poster, so the first
          frame is what stands in for one. Captions are burned in. */}
      <figure className="mt-8 max-w-[34em]">
        <video
          src="/videos/lscaturchio-xyz-demo.mp4"
          controls
          playsInline
          preload="metadata"
          aria-label="Lorenzo’s tour of this site, in his voice"
          className="aspect-video w-full rounded-2xl border border-border/50 bg-accent/40"
        />
        <figcaption className="label-mono mt-3 text-muted-foreground">
          The site in forty seconds, in my voice
        </figcaption>
      </figure>
      <Link
        href="/about"
        prefetch={false}
        className="label-mono label-link mt-8 text-primary underline decoration-1 underline-offset-4 hover:text-foreground"
      >
        More about me
      </Link>
    </Spread>
  );
}

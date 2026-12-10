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
      <h2 className="text-section-title">The rest of it.</h2>
      <p className="text-statement mt-5 max-w-[34em] text-foreground">
        Southern California. Absurdism, film as a way of thinking, and music made
        at home. I climb, run, and surf badly enough to keep enjoying it.
      </p>
      <Link
        href="/about"
        prefetch={false}
        className="label-mono label-link mt-8 text-foreground ink-underline hover:text-primary"
      >
        More about me <span aria-hidden="true">→</span>
      </Link>
    </Spread>
  );
}

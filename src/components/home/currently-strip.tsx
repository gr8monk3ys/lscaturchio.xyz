import { getGoodreadsLibrary } from "@/lib/goodreads";
import { getLetterboxdLibrary, getLiveLastWatch } from "@/lib/letterboxd";
import { Gloss } from "@/components/ui/spread";

interface CurrentlyGlossesProps {
  latestPost?: { slug: string; title: string } | null;
  latestRepo?: { title: string; href: string } | null;
  /** The note number the hero gives the latest repo, if it points at it. */
  buildingNote?: number;
  /** The note number the hero gives the latest essay, if it points at it. */
  essayNote?: number;
}

/**
 * What I'm up to, as margin notes. The last film is fetched live from
 * Letterboxd's RSS (hourly), falling back to the committed CSV; reading,
 * latest essay, and latest repo come from the same sources as the garden
 * pages. Every note is optional: missing data drops the note, so the group
 * gets shorter rather than showing placeholders.
 */
export async function CurrentlyGlosses({
  latestPost,
  latestRepo,
  buildingNote,
  essayNote,
}: CurrentlyGlossesProps) {
  const reading = getGoodreadsLibrary().currentlyReading()[0];
  const lastWatch = (await getLiveLastWatch()) ?? getLetterboxdLibrary().recentWatches(1)[0];

  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {latestRepo && (
        <Gloss n={buildingNote} label="Building" href={latestRepo.href} external>
          {latestRepo.title}
        </Gloss>
      )}
      {latestPost && (
        <Gloss n={essayNote} label="Latest essay" href={`/blog/${latestPost.slug}`}>
          {latestPost.title}
        </Gloss>
      )}
      {reading && (
        <Gloss label="Reading" href="/books">
          {reading.title}, {reading.author}
        </Gloss>
      )}
      {lastWatch && (
        <Gloss label="Last watched" href="/movies">
          {lastWatch.title}
          {lastWatch.year ? ` (${lastWatch.year})` : ""}
          {lastWatch.rating ? `, ${lastWatch.rating}★` : ""}
        </Gloss>
      )}
    </div>
  );
}

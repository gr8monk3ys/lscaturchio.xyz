import { timeline } from "@/constants/timeline";

/** Where I worked, newest first: the dates in the folio, the job in the text. */
export function WorkTimeline() {
  return (
    <ol className="space-y-12">
      {timeline.map((item) => (
        <li
          key={`${item.company}-${item.title}-${item.date}`}
          className="grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-3 md:grid-cols-[minmax(0,9rem)_minmax(0,42rem)]"
        >
          <p className="label-mono md:border-t-2 md:border-primary md:pt-3.5">{item.date}</p>
          <div className="min-w-0 border-t-2 border-foreground pt-4">
            <h3 className="text-section-title">{item.company}</h3>
            <p className="mt-1 text-lg font-semibold text-foreground">{item.title}</p>
            <p className="text-lede mt-4 text-foreground">{item.description}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-foreground/85 marker:text-primary">
              {item.responsibilities.map((responsibility) => (
                <li key={responsibility}>{responsibility}</li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

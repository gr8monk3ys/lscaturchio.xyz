import Image from "next/image";
import { Heading } from "@/components/Heading";
import { Sigil } from "@/components/ui/sigil";
import { Gloss, Spread } from "@/components/ui/spread";

export function AboutHero() {
  return (
    <Spread
      className="pt-0 sm:pt-0"
      folio={
        <>
          <Sigil className="mb-6 w-28" />
          About
          <br />
          Southern California
        </>
      }
      margin={
        <>
          <div className="relative aspect-square w-full max-w-[20rem] overflow-hidden bg-muted">
            <Image
              src="/images/coachella.webp"
              alt="Lorenzo Scaturchio at Coachella"
              fill
              sizes="(max-width: 1023px) 90vw, 320px"
              className="object-cover"
              priority
            />
          </div>
          <Gloss label="Off the clock">Rock climbing, running, surfing</Gloss>
          <Gloss label="Making">Indie and folk music with industrial textures</Gloss>
        </>
      }
    >
      <Heading as="h1" className="text-primary">
        I&apos;m Lorenzo Scaturchio, just another person with too many things to say and too little time to say it.
      </Heading>
      <p className="text-statement mt-6 text-foreground">
        Growing up in Southern California, I&apos;ve always been completely drawn into computers.
        My dad had Age of Empires II running in the background, and even at a really young age,
        I would try to play it. My story is one of many blessings - two loving parents still together,
        a balanced lifestyle where we truly prioritize time spent together as a family unit.
      </p>
      <p className="text-statement mt-5 text-foreground">
        In high school I started looking things up on my own, in corners of the internet no class
        would have sent me to. Most of it was useless. Some of it still shapes how I think. When
        I&apos;m not coding, I&apos;m climbing, running, surfing, or making indie folk with
        industrial textures.
      </p>
    </Spread>
  );
}

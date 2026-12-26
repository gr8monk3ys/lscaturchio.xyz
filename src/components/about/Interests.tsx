"use client";

import { m } from '@/lib/motion';
import { useRef } from "react";

const interests = [
  {
    title: "Chess",
    description: "Over the board, for the patterns."
  },
  {
    title: "Film",
    description: "Logged as I watch them, on the films page."
  },
  {
    title: "Running",
    description: "10k, badly enough to keep enjoying it."
  },
  {
    title: "Music production",
    description: "Indie folk with industrial textures. A five-song EP is being recorded."
  },
  {
    title: "Travel",
    description: "With a Fuji X-T30 II in the bag."
  },
  {
    title: "Coffee",
    description: "Rose City Coffee Co. is the one I go back to."
  },
];

export function Interests() {
  const containerRef = useRef(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0,
      y: 20,
      scale: 0.95
    },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <section className="w-full px-4 md:px-6 py-12 lg:py-24">
      <div className="w-full max-w-6xl mx-auto" ref={containerRef}>
        <m.div
          variants={containerVariants}
          initial={false}
          animate="show"
          className="flex flex-col gap-10"
        >
          <m.div variants={itemVariants} className="flex gap-4 flex-col items-start">
            <span className="label-mono block">Spare time</span>
            <div className="flex gap-2 flex-col">
              <h2 className="text-section-title">
                Interests and hobbies
              </h2>
              <p className="max-w-2xl text-lg">
                What I do when I&apos;m not working.
              </p>
            </div>
          </m.div>

          <div className="grid grid-cols-1 divide-border border-y border-border sm:grid-cols-2 sm:divide-x lg:grid-cols-3">
            {interests.map((interest) => (
              <m.div
                key={interest.title}
                variants={itemVariants}
                className="px-5 py-8"
              >
                <h3 className="text-card-title">
                  {interest.title}
                </h3>
                <p className="mt-2 text-lg text-muted-foreground">
                  {interest.description}
                </p>
              </m.div>
            ))}
          </div>
        </m.div>
      </div>
    </section>
  );
}

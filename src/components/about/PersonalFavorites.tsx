"use client";

import { m } from '@/lib/motion';
import { useRef } from "react";
import { PERSONAL_FAVORITES } from "@/constants/favorites";

const favorites = PERSONAL_FAVORITES;

export function PersonalFavorites() {
  const containerRef = useRef(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      x: -20
    },
    show: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <section className="w-full py-12 lg:py-24">
      <div className="w-full max-w-6xl mx-auto" ref={containerRef}>
        <m.div
          variants={containerVariants}
          initial={false}
          animate="show"
          className="flex flex-col gap-10"
        >
          <m.div variants={itemVariants} className="flex gap-4 flex-col items-start">
            <span className="label-mono block">The essentials</span>
            <div className="flex gap-2 flex-col">
              <h2 className="text-section-title">
                Personal favorites
              </h2>
              <p className="text-lg max-w-prose text-muted-foreground">
                The small things that make me who I am.
              </p>
            </div>
          </m.div>

          <div className="grid grid-cols-1 divide-border divide-y border-y border-border sm:grid-cols-2 sm:gap-x-12 sm:divide-y-0 sm:border-b-0">
            {favorites.map((favorite) => (
              <m.div
                key={favorite.label}
                variants={itemVariants}
                className="py-5 sm:border-b sm:border-border"
              >
                <p className="label-mono">
                  {favorite.label}
                </p>
                <p className="mt-2 text-base font-semibold text-foreground">
                  {favorite.value}
                </p>
              </m.div>
            ))}
          </div>

          <m.div variants={itemVariants} className="mt-4">
            <p className="max-w-2xl text-lg text-muted-foreground italic">
              &ldquo;What are some of the topics I write about as well as enjoy reading? Generally you&apos;ll see me covering: Mindfulness, the state of media (Indie Art, Sci-Fi), consumerism and privacy, and anything else that strikes my fancy.&rdquo;
            </p>
          </m.div>
        </m.div>
      </div>
    </section>
  );
}

"use client";

import { m } from '@/lib/motion';
import { Heading } from "@/components/Heading";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export function AboutJourney() {
  return (
    <section className="w-full py-12 lg:py-24">
      <div className="w-full max-w-6xl mx-auto">
        <m.div
          variants={containerVariants}
          initial={false}
          animate="visible"
          className="space-y-6"
        >
          <Heading as="h2">Philosophy and learning</Heading>
          <m.div
            variants={itemVariants}
            className="w-full max-w-2xl space-y-4 text-lg"
          >
            <m.p variants={itemVariants}>
              If I had to pick a camp it would be absurdism. Camus, Nietzsche and Jung are the writers
              who shaped how I see things, and The Red Book changed how I think about the mind. The
              question I keep reading for is how people decide what is right, and whether any of it is
              true outside our own heads.
            </m.p>
            <m.p variants={itemVariants}>
              Since 2023 I have watched a lot of films, for the plots, the cinematography and the
              acting. Films and books are where I do most of my thinking about my own life. I like how
              Richard Feynman explained hard things in plain words, and I try to do the same.
            </m.p>
            <m.p variants={itemVariants}>
              With software, I like taking data science that only runs in a notebook and making it
              something open source that a person can open and use. I also like the places where nature
              and technology meet. They look like opposites, and they still work together.
            </m.p>
          </m.div>
        </m.div>
      </div>
    </section>
  );
}

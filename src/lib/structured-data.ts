import { IDENTITY } from "@/constants/identity";
import { LIVE_PROJECTS } from "@/constants/live-projects";
import { SITE_URL } from "@/lib/site-url";

/**
 * The schema.org entities this site is the home of.
 *
 * The @ids are fixed IRIs, not derived from SITE_URL: every other site Lorenzo
 * runs (HealthCalc, Remedi, VivanceData...) points its `creator` or `founder`
 * at exactly these strings, so a preview deployment must not mint a new one.
 */
export const PERSON_ID = "https://lscaturchio.xyz/#person";
export const VIVANCEDATA_ORG_ID = "https://vivancedata.com/#organization";

/** WebSite, Person and VivanceData, emitted on every page by the root layout. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: IDENTITY.name,
        description:
          "Personal site for Lorenzo Scaturchio: RAG systems, machine learning, web development, and writing.",
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: IDENTITY.name,
        url: "https://lscaturchio.xyz",
        image: "https://lscaturchio.xyz/images/portrait.webp",
        jobTitle: IDENTITY.role,
        description: IDENTITY.tagline,
        // The hero: "Right now that work is VivanceData".
        worksFor: { "@id": VIVANCEDATA_ORG_ID },
        sameAs: [
          "https://social.lscaturchio.xyz/@gr8monk3ys",
          "https://github.com/gr8monk3ys",
          "https://linkedin.com/in/lorenzo-scaturchio",
          "https://www.instagram.com/lorenzo.scaturchio",
          "https://letterboxd.com/gr8monk3ys/",
          "https://www.goodreads.com/user/show/168274083-lorenzo",
          "https://leetcode.com/u/gr8monk3ys/",
          "https://substack.com/@gr8monk3ys",
        ],
      },
      {
        "@type": "Organization",
        "@id": VIVANCEDATA_ORG_ID,
        name: "VivanceData",
        // www is the host that serves; the apex 308s to it.
        url: "https://www.vivancedata.com",
        founder: { "@id": PERSON_ID },
      },
    ],
  };
}

/** The live projects as an ItemList, each one credited to the Person. */
export function projectsJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#projects`,
    name: `Projects by ${IDENTITY.name}`,
    itemListElement: LIVE_PROJECTS.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "WebSite",
        name: project.name,
        url: project.url,
        description: project.summary,
        creator: { "@id": PERSON_ID },
      },
    })),
  };
}

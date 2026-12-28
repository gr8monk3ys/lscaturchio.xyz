// Source of truth is the resume repo (~/code/resume): `default/sections/
// experience.tex` for the roles that fit a one-page resume, and
// `docs/linkedin-copy.md` for the canonical longform prose, which also carries
// the roles the one-pager drops for space (VICE Lab).
//
// Reconciled 2026-08-30. Corrections made in that pass, so they are not
// silently reintroduced:
//   - JGI "98% accuracy" was wrong. The model is KNN for plant-microbe
//     interaction prediction and its score is F1 0.68.
//   - Upwork "98%" is gone from the resume (2026-12-26): the public profile
//     shows no such score.
//   - Upwork "average efficiency increase of 25%" and "reducing operational
//     costs by up to 20%" appear in neither the resume nor the LinkedIn copy.
//     Removed rather than carried forward.
//   - VICE Lab Cython work is a 30% runtime reduction, not 20%, and the Vue.js
//     dashboard carries no engagement metric in any source.
//   - Sizzle was described without any of its real numbers; the resume has
//     them.
//   - G&M Trailer Repair was missing entirely.
//
// Reconciled again 2026-10-28: the resume retitled two roles ("AI/ML
// Freelancer" -> "Consultant AI Engineer", "Bioinformatics Data Analyst" ->
// "Data Engineer") and the site had kept the old titles.
//
// Reconciled again 2026-12-28 against Upwork's own contract list: the first
// contract is February 2026, for 3 clients, and none of it was ML work. The
// entry had said August 2022, 4 clients, RAG and classification.
//
// Same day: the Joint Genome Institute job was a research internship over two
// summers, as his April 2022 resume had it, not a "Data Engineer" job for
// fifteen months.
//
// Keep the two in sync. The site claiming roles, dates or numbers the resume
// does not is worse than either being stale alone.
export const timeline = [
  {
    company: "Sizzle",
    title: "Machine Learning Engineer",
    date: "June 2024 - May 2025",
    description:
      "Built and ran an end-to-end computer vision pipeline for estimating macro-nutrients from food images, and explained its behaviour and its limits to people who did not build it.",
    responsibilities: [
      "Deployed the pipeline on GCP Vertex AI and BigQuery, serving 5k+ daily inference requests in production.",
      "Integrated the fine-tuned vision model into a production REST API in Kotlin, holding a <200ms p95 target for 10+ B2B clients.",
      "Turned vague quality complaints into concrete labeling guidelines across a 50k+ image dataset, raising model accuracy by 12 percentage points.",
    ],
  },
  {
    company: "Upwork",
    title: "Freelance Software Engineer",
    date: "February 2026 - Present",
    description:
      "Six small fixed-price contracts for 3 clients, four of them for the same person's mobile app.",
    responsibilities: [
      "Maintained a React Native app on iOS and Android: fixed layout faults and a blank startup screen, and added a version check that prompts people to update.",
      "Shipped that app's releases to the App Store and Google Play.",
      "Traced a podcast's removal from Apple Podcasts to a broken feed redirect, and confirmed the fix within a day of being hired.",
    ],
  },
  {
    company: "G&M Trailer Repair, Inc.",
    title: "Operations Coordinator",
    date: "2022 - Present",
    description:
      "Asked to organize the files at a paper-run trailer shop; the real problem was records nobody could query.",
    responsibilities: [
      "Rebuilt receipts, pick tickets, and job scheduling into searchable Excel systems and a Kanban board inside Microsoft Teams — the suite the crew already used.",
      "Built and owned the parts inventory, an hour log normalizing labor against per-client rates, and PTO accrual formulas, automating the repetitive steps in VBA and invoicing in QuickBooks.",
      "Coordinated repair intake and dispatch for a fleet running roughly 200 trailers a month, working daily with a primarily Spanish-speaking crew.",
    ],
  },
  {
    company: "Joint Genome Institute",
    title: "Research Intern",
    date: "May 2020 - August 2020, May 2021 - August 2021",
    description:
      "Built data processing pipelines in R for genomic homology comparison, with a team of researchers.",
    responsibilities: [
      "Cut processing time by 90%, shortening iteration cycles for the research teams.",
      "Engineered ETL pipelines for genome reference data, cutting preprocessing from 4 hours to 10 minutes.",
      "Delivered a KNN classification model for plant-microbe interaction prediction (F1 0.68), and walked researchers through what that number did and did not support.",
      "Presented pipeline capabilities and architecture to 1,000+ end users and senior leadership at the annual user meeting.",
    ],
  },
  {
    company: "VICE Lab",
    title: "Computational Systems Intern",
    date: "January 2020 - May 2021",
    description:
      "Ran hydropower models on a proprietary supercomputer, and made the results readable without an engineer present.",
    responsibilities: [
      "Parallelized model execution on Slurm HPC, cutting total runtime by 50%.",
      "Ported core Python logic to Cython for a further 30% runtime reduction.",
      "Built a Vue.js visualization layer stakeholders could read without an engineer's help.",
    ],
  },
];

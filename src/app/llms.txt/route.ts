import { IDENTITY } from "@/constants/identity";
import { LIVE_PROJECTS } from "@/constants/live-projects";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-static";

/**
 * /llms.txt (https://llmstxt.org): who Lorenzo is and where his work lives, in
 * Markdown an assistant can read in one fetch. Built from the same constants
 * as the hero and the JSON-LD, so it cannot say something the site does not.
 */
function llmsTxt(): string {
  const page = (path: string) => `${SITE_URL}${path}`;
  const projects = LIVE_PROJECTS.map((project) => {
    const caseStudy = project.slug
      ? ` Case study: ${page(`/projects/${project.slug}`)}`
      : "";
    return `- [${project.name}](${project.url}): ${project.summary}${caseStudy}`;
  });

  return [
    `# ${IDENTITY.name}`,
    "",
    `> ${IDENTITY.tagline}`,
    "",
    "He builds AI and web tools that show their sources: retrieval that cites what it read, automation that only decides what it safely can. Right now that work is VivanceData, which brings it to construction, HVAC, logistics and manufacturing businesses. He also writes essays about technology, attention and work.",
    "",
    "## Business",
    "",
    "- [VivanceData](https://www.vivancedata.com): his AI consulting business, for construction, HVAC, logistics and manufacturing businesses.",
    "",
    "## Live projects",
    "",
    ...projects,
    "",
    "## On this site",
    "",
    `- [Work with me](${page("/work-with-me")}): AI engineering: retrieval and search systems with citations and evals, agent workflows and automation, and architecture reviews for LLM applications.`,
    `- [Projects](${page("/projects")}): case studies, with what each project does and how it was built.`,
    `- [Essays](${page("/blog")}): on technology, attention and work.`,
    `- [About](${page("/about")})`,
    `- [Now](${page("/now")}): what he is doing now.`,
    `- [Contact](${page("/contact")})`,
    "",
    "## Elsewhere",
    "",
    "- [GitHub](https://github.com/gr8monk3ys)",
    "- [LinkedIn](https://linkedin.com/in/lorenzo-scaturchio)",
    "",
  ].join("\n");
}

export function GET(): Response {
  return new Response(llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

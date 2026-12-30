# lscaturchio.xyz

My personal site: 88 essays, the projects, and a box you can ask questions that answers from what I wrote.

[lscaturchio.xyz](https://lscaturchio.xyz) · [Essays](https://lscaturchio.xyz/blog) · [Design](DESIGN.md) · [Operations](docs/operations.md)

![Home page at night: my name in my own handwriting on dark green, beside a wheel of letters with one pale line running from letter to letter to spell it](docs/screenshot.png)

## Things you might not expect

- **The line on the wheel is a signature.** Consonants stand on the outer ring, vowels on the inner one, and
  the line visits each letter of a name once. Every essay title gets one. Type your own name on the home page
  to see yours. The whole rule is one file, [`src/lib/seal.ts`](src/lib/seal.ts).
- **The headings are my handwriting**, made into a font.
- **Every number on the site needs a source.** Where nothing was measured, the page says so.
- **The chat names the essays it used.** Vector search and Postgres full-text search are fused into one
  ranking of essays. With no model configured it still points to the closest ones.
- **Essays are files.** An essay is `src/app/blog/<slug>/content.mdx` and nothing else. The feed, the chat
  corpus, the embeddings and the audio are all regenerated from it, and CI fails if the corpus drifts.

## One engineering note

A write endpoint cannot forget a layer. Every public one is built with `withWriteRoute`
([`src/lib/api/write-route.ts`](src/lib/api/write-route.ts)), which runs the same chain in the same order:

```
rate limit -> auth -> CSRF -> body/Zod -> guard -> handler -> envelope
```

Each layer is a required field, so leaving one out is a type error. A route can only declare an exception, and
every exception carries a written reason:

```bash
grep -rn 'reason:' src/app/api
```

<details>
<summary>The chain on the contact form, layer by layer</summary>

The route is [`src/app/api/contact/route.ts`](src/app/api/contact/route.ts).

1. **Rate limit.** Charged against its named policy, `CONTACT` (3 per 5 minutes per client), before anything
   else runs. Each policy has its own buckets, so the contact form and the newsletter signup never spend each
   other's allowance. Upstash Redis when configured, an in-memory map otherwise. If Redis errors, the request
   falls back to memory instead of failing ([`src/lib/rate-limit.ts`](src/lib/rate-limit.ts)).
2. **Auth.** Public, with the reason written in the route.
3. **CSRF.** The `Origin` header is checked against the site URL and the exact hostnames Vercel injects for
   this deployment, never a name prefix: anyone can register `lscaturchio-<x>.vercel.app`
   ([`src/lib/csrf.ts`](src/lib/csrf.ts)).
4. **Zod.** `contactFormSchema` trims and bounds each field. A failure is a 400 with the field error
   ([`src/lib/validations.ts`](src/lib/validations.ts)).
5. **Guard.** A hidden field, the time the form was open, then Vercel BotID
   ([`src/lib/form-guard/guard.ts`](src/lib/form-guard/guard.ts)). A bot sees the same answer a person would.
6. **Sanitize at the sink.** The email body is built from escaped text, and the subject has `\r\n` stripped so
   a name cannot inject mail headers ([`src/lib/sanitize.ts`](src/lib/sanitize.ts)).

Validation and sanitizing are separate on purpose. Zod decides whether the request is well formed. The
sanitizers decide what is safe in one output, HTML or a header.

</details>

## Run it

Needs [Bun](https://bun.sh), Node 24 and a Postgres `DATABASE_URL` for the build. Everything else in
`.env.example` is optional.

```bash
git clone https://github.com/gr8monk3ys/lscaturchio.xyz.git && cd lscaturchio.xyz
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev                    # http://localhost:3000
```

## Development

```bash
bun run verify          # lint, types, unit tests with coverage, build
bun run verify:e2e      # Playwright, builds and serves the app itself
bun run predeploy       # both
```

CI runs the same steps on every pull request. `uptime.yml` probes production every hour and opens an issue
only after two runs in a row find it down. A refusal at the edge that never reached the app is reported as
blocked, not as an outage.

Next.js 16, React 19, TypeScript, Tailwind and Neon Postgres, deployed on Vercel from `main`. A second site,
[Grasping Straws](sites/straws), lives here too and shares its colours through `theme/theme.css`. House style
for the essays is in [`docs/writing-style.md`](docs/writing-style.md).

## License

GPL-3.0. See [LICENSE](LICENSE).

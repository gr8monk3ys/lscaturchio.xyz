# Top features

The five things a reader or client must be able to do, each with the check the `verify` skill's Drive step runs
against `bun run dev -p 3110` with no secrets. `doc-gardening` reruns these weekly and fixes this file when one
drifts.

| Feature | Check | Expect |
|---|---|---|
| Land on the site | `curl -sS localhost:3110 \| grep -o '<title>[^<]*</title>'` | `<title>Lorenzo Scaturchio — builds AI that shows its sources</title>` |
| Read an essay | `curl -sS localhost:3110/blog/against-optimization \| grep -o '<h1[^>]*>[^<]*'` | an h1 ending `Against Optimization` |
| Ask the essays a question | `bun run smoke:chat -- --base-url http://localhost:3110 --skip-health --attempts 2` | `ok attempt=1`; `provider=fallback` without an LLM key. Production adds `--require-non-fallback` (`smoke:chat:prod`) |
| Subscribe by RSS | `curl -sS -o /dev/null -w '%{http_code} %{content_type}' localhost:3110/api/rss` | `200 application/xml;charset=utf-8` |
| Hire me | `curl -sS -o /dev/null -w '%{http_code}' localhost:3110/work-with-me` | `200` |

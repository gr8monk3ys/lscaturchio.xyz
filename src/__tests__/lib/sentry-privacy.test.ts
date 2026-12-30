import { createServer, request, type Server } from "http"
import type { AddressInfo } from "net"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import * as Sentry from "@sentry/nextjs"

import { sentryPrivacy } from "@/lib/sentry-privacy"

// Built here because Sentry also sends the source lines around an error.
const secret = (name: string) => ["private", name].join("-")
const ip = Array(4).fill(9).join(".")

/** Starts Sentry the way the server does, against a local stand-in for Sentry. */
describe("Sentry leaves private request data out", () => {
  const sent: string[] = []
  let server: Server
  let port: number
  let onRequestError: typeof import("@/instrumentation").onRequestError

  beforeAll(async () => {
    server = createServer((req, res) => {
      const chunks: Buffer[] = []
      req.on("data", (chunk) => chunks.push(chunk))
      req.on("end", () => {
        sent.push(Buffer.concat(chunks).toString())
        // The simulated browser refuses other sites unless they say this.
        res.setHeader("access-control-allow-origin", "*")
        res.end("{}")
      })
    })
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
    port = (server.address() as AddressInfo).port
    vi.stubEnv("SENTRY_DSN", `http://public@127.0.0.1:${port}/1`)
    vi.stubEnv("SENTRY_ENVIRONMENT", "production")
    await import("../../../sentry.server.config")
    ;({ onRequestError } = await import("@/instrumentation"))
  })

  afterAll(async () => {
    await Sentry.close()
    vi.unstubAllEnvs()
    server.close()
  })

  it("in error reports and the steps before an error", async () => {
    // A real request: Sentry reads the body off it, whatever `httpBodies` says.
    const site = createServer((req, res) => {
      req.on("data", () => {})
      req.on("end", async () => {
        const target = req.url ?? ""
        Sentry.addBreadcrumb({ category: "navigation", data: { from: target, to: target } })
        await fetch(`http://127.0.0.1:${port}/lookup?key=${secret("outgoing")}`)
        await onRequestError(
          new Error("contact failed"),
          { path: target, method: "POST", headers: {} },
          { routerKind: "App Router", routePath: "/api/contact", routeType: "route", renderSource: "" }
        )
        res.end()
      })
    })
    await new Promise<void>((resolve) => site.listen(0, "127.0.0.1", resolve))
    await new Promise<void>((resolve, reject) => {
      const req = request(
        {
          host: "127.0.0.1",
          port: (site.address() as AddressInfo).port,
          path: `/api/contact?ticket=${secret("query")}`,
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${secret("bearer")}`,
            "x-api-key": secret("key"),
            cookie: `__session=${secret("session")}`,
            "x-forwarded-for": ip,
          },
        },
        (res) => res.resume().on("end", resolve)
      )
      req.on("error", reject)
      req.end(JSON.stringify({ email: secret("body") }))
    })
    site.close()
    await Sentry.flush(5000)

    const all = sent.join("\n")
    expect(all).toContain("contact failed")
    expect(all).toContain('"path":"/api/contact"')
    expect(all).toContain('"to":"/api/contact"')
    expect(all.match(/private-\w+/g)).toBeNull()
    expect(all).not.toContain(ip)
  })
  it("drops the page a visitor came from, which older browser versions of Sentry add", () => {
    const event = {
      request: {
        url: "https://example.com/",
        headers: { Referer: `https://example.com/?t=${secret("referer")}`, "User-Agent": "Firefox" },
      },
    }
    const clean = { url: "https://example.com/", headers: { "User-Agent": "Firefox" } }
    expect(sentryPrivacy.beforeSend({ type: undefined, ...structuredClone(event) }).request).toEqual(clean)
    expect(
      sentryPrivacy.beforeSendTransaction({ type: "transaction", ...structuredClone(event) }).request
    ).toEqual(clean)
  })

  it("hides the page address that an inline script error carries as a file name", () => {
    const files = ["app:///_next/static/chunks/main.js?v=1", "node_modules/next/dist/shared/lib/router.js"]
    const frames = (page: string) => [page, ...files].map((name) => ({ filename: name, abs_path: name }))
    const stacktrace = { frames: frames(`app:///reset-password?token=${secret("query")}`) }
    const event = { type: undefined, exception: { values: [{ stacktrace }] } }
    sentryPrivacy.beforeSend(event)
    expect(stacktrace.frames).toEqual(frames("app:///reset-password"))
  })
})

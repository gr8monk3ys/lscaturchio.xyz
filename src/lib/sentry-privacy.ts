import type { BrowserOptions, Event } from "@sentry/nextjs"

const isAddress = /^(https?:\/)?\//
const withoutQuery = (address: string) => address.split(/[?#]/)[0]

/** Cuts the query string off every address, where sign-in links keep their token. */
function cutQueries(data: Record<string, unknown> = {}) {
  for (const [key, value] of Object.entries(data)) {
    if (/\.(query|fragment)$/.test(key)) delete data[key]
    else if (typeof value === "string" && isAddress.test(value)) data[key] = withoutQuery(value)
  }
}

const isScript = /^[^?#]*\.[cm]?[jt]sx?([?#]|$)/
/** An error in a script written into the page has the page address as its file name. */
function cleanFrames(event: Pick<Event, "exception">) {
  for (const { stacktrace } of event.exception?.values ?? []) {
    for (const frame of stacktrace?.frames ?? []) {
      const { filename, abs_path } = frame
      if (filename && !isScript.test(filename)) frame.filename = withoutQuery(filename)
      if (abs_path && !isScript.test(abs_path)) frame.abs_path = withoutQuery(abs_path)
    }
  }
}

function cleanEvent(event: Pick<Event, "request" | "contexts" | "exception">) {
  cleanFrames(event)
  // The full address of the page that failed
  cutQueries(event.contexts?.nextjs)
  const { request } = event
  if (!request) return
  // Sentry 10 sends incoming bodies whatever `httpBodies` says.
  delete request.data
  if (request.url) request.url = withoutQuery(request.url)
  for (const name of Object.keys(request.headers ?? {})) {
    if (name.toLowerCase() !== "user-agent") delete request.headers?.[name]
  }
}

/**
 * Limits what Sentry gets about a request to its method and path, plus the
 * browser name in reports from the browser. Spread into every `Sentry.init`.
 */
export const sentryPrivacy = {
  // Name every category. Setting `dataCollection` at all switches the ones left
  // out to "collect".
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    stackFrameVariables: false,
  } satisfies Required<
    Omit<
      NonNullable<BrowserOptions["dataCollection"]>,
      "queryParams" | "graphQL" | "frameContextLines"
    >
  >,
  beforeSend(event) {
    cleanEvent(event)
    return event
  },
  beforeSendTransaction(event) {
    cleanEvent(event)
    cutQueries(event.contexts?.trace?.data)
    event.spans?.forEach((span) => {
      cutQueries(span.data)
      // Some steps are named after an address, such as "GET /picks?ticket=..."
      span.description = span.description?.replace(/(\/[^\s?#]*)[?#]\S*/g, "$1")
    })
    return event
  },
  beforeBreadcrumb(breadcrumb) {
    cutQueries(breadcrumb.data)
    return breadcrumb
  },
} satisfies BrowserOptions

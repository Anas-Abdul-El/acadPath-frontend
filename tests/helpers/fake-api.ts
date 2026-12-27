import { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { afterEach, beforeEach } from "vitest"

import { api } from "@/api/client"
import { queryClient } from "@/api/query-client"
import { clearAccessToken } from "@/api/token"

type Reply = { status?: number; body?: unknown }
type Call = { route: string; body: unknown; authorization: unknown }

/**
 * Replaces the network under the real axios client, so pages, hooks and interceptors all run
 * for real. Call it at the top of a test file, then set replies with `on("POST /auth/login", …)`.
 * A route without a reply fails the request like a server error would.
 */
export function setupFakeApi() {
  const originalAdapter = api.defaults.adapter
  const replies = new Map<string, Reply>()
  const calls: Call[] = []

  beforeEach(() => {
    replies.clear()
    calls.length = 0
    clearAccessToken()
    queryClient.clear()

    api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const route = `${config.method?.toUpperCase()} ${config.url}`
      const body: unknown = typeof config.data === "string" ? JSON.parse(config.data) : config.data
      calls.push({ route, body, authorization: config.headers.get("Authorization") })

      const reply = replies.get(route) ?? { status: 500, body: { error: { message: `No fake reply for ${route}` } } }
      const status = reply.status ?? 200
      const response = { data: reply.body, status, statusText: "", headers: {}, config }
      if (status >= 400) throw new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, response)
      return response
    }
  })

  afterEach(() => {
    api.defaults.adapter = originalAdapter
  })

  return {
    on: (route: string, reply: Reply) => void replies.set(route, reply),
    /** The calls made to one route, oldest first. */
    callsTo: (route: string) => calls.filter((call) => call.route === route),
  }
}

export const failure = (status: number, message: string, details?: { path: string; message: string }[]): Reply => ({
  status,
  body: { error: { message, details } },
})

// theme-test.html runs with no backend, Rerun server or network: fetch and WebSocket are answered here, per section,
// the same way every time. Imported first by main.tsx, so every module after it sees the stubs.

type State = {
    grpc: { port: string } | { url: string }
    source: { kind: string; address: string }
    reachable: boolean | null
    reload: number
    rerun: string | null
}

/** how a section answers: the backend's state, whether this browser reaches the gRPC server, the CORS check */
type Section = {
    state: State | null
    reach?: "yes" | "no" | "pending"
    allowed?: boolean
    clicks?: string[]
}

const local: State = {
    grpc: { port: "9877" },
    source: { kind: "default", address: "rerun+http://@host:9877/proxy" },
    reachable: false,
    reload: 0,
    rerun: "/usr/local/bin/rerun",
}
// the viewer on the bundled sample recording (theme-test-sample.py)
const viewer: State = { ...local, source: { kind: "default", address: "@app/theme-test/sample.rrd" }, reachable: null }

export const SECTIONS: Record<string, Section> = {
    viewer: { state: viewer },
    // these two over "no server" rather than the viewer, so they don't wait on Rerun's 30 MB wasm
    settings: { state: local, clicks: ["Settings"] },
    error: { state: local, clicks: ["Settings", "Save"] },
    "no-server": { state: local },
    "server-down": {
        state: {
            ...local,
            grpc: { url: "rerun+http://10.0.0.5:9877/proxy" },
            source: { kind: "default", address: "rerun+http://10.0.0.5:9877/proxy" },
        },
    },
    unreachable: { state: { ...local, reachable: true }, reach: "no" },
    refused: { state: { ...local, reachable: true }, reach: "yes", allowed: false },
    looking: { state: { ...local, reachable: true }, reach: "pending" },
    "backend-down": { state: null },
}

const name = new URLSearchParams(location.search).get("section")
export const SECTION = name && SECTIONS[name] ? name : null

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

function answer(method: string, url: URL): Promise<Response> {
    const section = SECTIONS[SECTION ?? "viewer"]
    if (url.origin !== location.origin) {
        // anything but the reach check (the viewer, which `refused` starts for a moment before the CORS check answers,
        // as the app does) waits forever: no error toast in Rerun's viewer, the same on every load
        if (url.pathname !== "/" || url.search) {
            return new Promise<Response>(() => {})
        }
        // this browser's reach check of the gRPC server
        return section.reach === "yes"
            ? Promise.resolve(new Response(null, { status: 200 }))
            : section.reach === "pending"
            ? new Promise<Response>(() => {})
            : Promise.reject(new TypeError("Failed to fetch"))
    }
    const path = url.pathname.replace(/^.*?\/(api|gateways)\//, "$1/")
    if (path === "api/state") {
        return Promise.resolve(section.state ? json(section.state) : json({ error: "backend down" }, 502))
    }
    if (path === "api/grpc/check") {
        return Promise.resolve(json({ allowed: section.allowed ?? true }))
    }
    if (path === "gateways/dimos/active") {
        return Promise.resolve(json({ running: false }))
    }
    if (method === "POST" && path === "api/settings") {
        return Promise.resolve(
            json({ error: "couldn't save the gRPC server: 9877x isn't a port (theme test sample)" }, 400),
        )
    }
    return Promise.resolve(json({ error: "not in the theme test's stubs" }, 404))
}

const realFetch = globalThis.fetch
globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href)
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase()
    // the page's own built files (Rerun's wasm, the sample recording) and Desktop's theme still load
    if (url.origin === location.origin && !/\/(api|gateways)\//.test(url.pathname)) {
        return realFetch(input, init)
    }
    return answer(method, url)
}

/** every socket (the zenoh-gateway): stays connecting, quietly */
globalThis.WebSocket = class extends EventTarget {
    static CONNECTING = 0
    static OPEN = 1
    static CLOSING = 2
    static CLOSED = 3
    readyState = 0
    binaryType = "arraybuffer"
    onopen = null
    onclose = null
    onmessage = null
    onerror = null
    constructor(readonly url: string | URL) {
        super()
    }
    send() {}
    close() {
        this.readyState = 3
    }
} as unknown as typeof WebSocket

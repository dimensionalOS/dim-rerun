// theme-test.html: every themed state of the page (the viewer with its toolbar and hint, Settings open, an error, and
// each "no viewer" message) with fixed answers instead of the backend, for screenshots in every skin.
// ?section=<name> shows one section full-page (the screenshot tool captures one screen); no section stacks them all.
import { SECTION, SECTIONS } from "./stubs.ts"

import { createRoot } from "react-dom/client"
import { useEffect } from "react"
import { AppProvider, memorySource } from "dimos-react"
import { App } from "../App.tsx"

function find(target: string): HTMLElement | null {
    const candidates = [...document.querySelectorAll<HTMLElement>("button, [role=tab]")]
    return candidates.find((el) => el.getAttribute("aria-label") === target) ??
        candidates.find((el) => el.textContent?.trim() === target) ?? null
}

/** html[data-theme-test-ready] once the section is drawn: its clicks done, and in `viewer` Rerun's viewer up (its
 * 30 MB wasm takes seconds) */
function markReady() {
    const done = () => document.documentElement.dataset.themeTestReady = "1"
    if (SECTION !== "viewer") {
        return done()
    }
    const poll =
        () => (document.querySelector('[data-testid="onboard-looking"]') ? requestAnimationFrame(poll) : done())
    requestAnimationFrame(poll)
}

/** clicks each target (a button's text or label) in turn, as soon as it's on the page */
function Clicks({ targets }: { targets: string[] }) {
    useEffect(() => {
        let index = 0
        let tries = 0
        let raf = 0
        const step = () => {
            if (index >= targets.length || tries > 600) {
                return markReady()
            }
            const element = find(targets[index])
            if (element) {
                element.click()
                index++
                tries = 0
            } else {
                tries++
            }
            raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
        return () => cancelAnimationFrame(raf)
    }, [])
    return null
}

const root = createRoot(document.getElementById("root")!)
if (SECTION) {
    root.render(
        <AppProvider url={false} source={memorySource()}>
            <App />
            <Clicks targets={SECTIONS[SECTION].clicks ?? []} />
        </AppProvider>,
    )
} else {
    // every section, one screen each, in its own frame
    const skin = document.documentElement.dataset.skin ?? "portal"
    root.render(
        <div className="theme-test-index">
            {Object.keys(SECTIONS).map((name) => (
                <section key={name}>
                    <h2>{name}</h2>
                    <iframe title={name} src={`?section=${name}&skin=${encodeURIComponent(skin)}`} />
                </section>
            ))}
        </div>,
    )
}

# Theme inventory: dim-rerun

Where the app's own code sets a visual value (colors, gradients, shadows, radii, fonts, colors-as-opacity, 3D/canvas
colors), before Desktop's theme system changes. Taken at 46d373a (v0.3.4 + docs).

Classes: **(a)** reads a Desktop theme token today (named); **(b)** hardcoded, or not themed, but should come from the
theme (token proposed); **(c)** legitimately fixed (data, brand, image, third-party).

The page is one view: Rerun's own web viewer (wasm, drawn by Rerun, not by CSS) filling the window, a floating toolbar
over it, a hint at the bottom, and an EmptyState in place of the viewer when there's nothing to show. Every control is a
dimos-react (v0.3.7) component, which reads the tokens itself; they are listed, not counted.

## Theme test page

`frontend/theme-test.html` (built to `dist/theme-test.html`, served at `/apps/dim-rerun/theme-test.html`). `?skin=<id>`
picks the skin, `?section=<name>` shows one section full-page; no section stacks every section, one screen each, in
iframes. No backend: `src/theme_test/stubs.ts` answers `api/state`, the gRPC reach check, `api/grpc/check` and
`gateways/dimos/active` per section, and silences the zenoh-gateway socket. The viewer plays
`public/theme-test/sample.rrd` (made by `frontend/theme-test-sample.py` with rerun-sdk 0.32: a room scan, a box, a robot
path, a scalar). Frozen clock (2026-06-18 15:00 UTC), seeded `Math.random`, animations and transitions off.

| Section        | What it shows                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `viewer`       | Rerun's viewer on the sample recording, the toolbar (Rerun label, connected status, Settings), the "Nothing is sending" info hint |
| `settings`     | the toolbar expanded: gRPC and open fields, Save, close (over the `no-server` state, so it needs no wasm)                         |
| `error`        | the danger Alert under the toolbar (a Save the backend refused; over `no-server`)                                                 |
| `no-server`    | EmptyState, info: nothing serves Rerun data here (Start a server / Open the Launcher / Settings)                                  |
| `server-down`  | EmptyState, warn: a remote Rerun server doesn't answer                                                                            |
| `unreachable`  | EmptyState, warn: this browser can't reach the server                                                                             |
| `refused`      | EmptyState, warn: the server won't let this page read it                                                                          |
| `looking`      | EmptyState, busy: spinner while looking for a server                                                                              |
| `backend-down` | EmptyState, warn: the app's own server isn't answering; status "lost"                                                             |

`html[data-theme-test-ready]` is set once a section is drawn; in `viewer` that waits for Rerun's 30 MB wasm to start
(several seconds on a CPU-only headless Chrome), so shoot after it, not after a fixed time. Shots need WebGL 2: headless
Chrome with `--disable-gpu` only gets it with `--enable-unsafe-swiftshader`.

## dimos-react components (themed inside dimos-react, not counted)

- `frontend/src/App.tsx`: Alert (info hint :395, danger error :485), Button (primary / default / ghost),
  ConnectionStatus (:418), EmptyState (:370, info / warn / busy), Hud (:394, :414), IconButton, Label, Spinner (:388),
  TextInput, Toolbar (floating, :415)

## Values set by the app's own code

| Component / view                                       | File:line                        | Value                                                                                                                                                               | Class | Token (today, or proposed)                                                                                                                          |
| ------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| page behind the viewer                                 | frontend/src/App.tsx:360         | `background: "var(--bg)"` (inline style)                                                                                                                            | a     | --bg                                                                                                                                                |
| first-paint fallback before /theme.css loads           | frontend/index.html:10           | `background: var(--bg, #05070d)`                                                                                                                                    | a     | --bg (the `#05070d` fallback is the bundled Portal page color, kept by dim-app's vendor.js)                                                         |
| Rerun's viewer (panels, time bar, 3D background, text) | frontend/src/App.tsx:107         | `created.start(address, host, { hide_welcome_screen, width, height })`: no `theme`, so Rerun uses its saved choice or the system's light/dark                       | b     | pass the skin's light/dark (`theme: dark ? "dark" : "light"` from dimos-react's `useTheme()`, the new `mode.dark`); Rerun's own colors stay Rerun's |
| Rerun's viewer, its own palette                        | @rerun-io/web-viewer 0.32 (wasm) | Rerun's egui dark/light themes                                                                                                                                      | c     | third-party: not reachable from CSS                                                                                                                 |
| recorded data colors in the viewer                     | the recording                    | point / line / box colors                                                                                                                                           | c     | data                                                                                                                                                |
| app icon                                               | icon.svg:4-18                    | tile gradient `#3a0c22 → #07070f`, sheen/rim `#fff` @ .13/.45, glyph `#ffa0c8 → #ff2d55`, scan rows `#fff/#e2e2e2/#c2c2c2`, bloom `#fffaf0` @ .24, glyph opacity .6 | c     | brand (the icon migration to icon.* vars is a separate step)                                                                                        |

The sample recording's colors (`theme-test-sample.py`) are test data, not counted.

## Counts

- (a) reads a theme token: 2
- (b) should come from the theme: 1 (Rerun's viewer doesn't follow the skin's light/dark)
- (c) legitimately fixed: 3 rows (Rerun's own palette, recorded data, the app icon)

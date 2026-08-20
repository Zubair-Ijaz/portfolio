# Code Review — Muhammad Zubair Portfolio & AI Digital Twin

**Reviewed:** Monday, 17 August 2026
**Repository:** `d:\Cursor\Site`
**Commit reviewed:** `14073b1` ("AI chatbot added"), plus uncommitted `tutorial.md`
**Review type:** Comprehensive, read-only. No source files were modified.

---

## 1. Scope and Method

The following were reviewed in full:

| File | Lines | Purpose |
| --- | --- | --- |
| `app/page.tsx` | 357 | Portfolio page, navigation, all content sections |
| `app/globals.css` | 1,749 | Entire stylesheet and design system |
| `components/DigitalTwin.tsx` | 204 | AI chat client component |
| `app/api/chat/route.ts` | 137 | Server route proxying OpenRouter |
| `app/layout.tsx` | 41 | Root layout, fonts, metadata |
| `eslint.config.mjs`, `tsconfig.json`, `package.json`, `.gitignore` | — | Configuration and repo hygiene |

Checks performed:

- Static reading of every source file.
- `npm run lint` and `npm run build` (both previously passing).
- Git history inspection for leaked secrets (`git log --all -- .env`, `git ls-files`).
- Environment variable name verification.
- Manual accessibility and contrast analysis of the CSS.
- Review of the repository file inventory for missing production assets.

---

## 2. Overall Assessment

The project is well-built for its stage. It compiles cleanly, passes linting, has no TypeScript errors, correctly keeps the OpenRouter API key server-side, validates untrusted input on the server, and shows a consistent, deliberate visual design. The AI route is genuinely well-structured: it constrains conversation length, rejects malformed messages, sets a request timeout, and returns sanitised error text rather than upstream internals.

The gaps are the ones typical of a first working version rather than signs of poor construction. They cluster into four areas:

1. **Abuse exposure** — `/api/chat` is a public, unauthenticated proxy to a paid API with no rate limiting.
2. **Accessibility** — the hidden chat panel stays keyboard-reachable, several text styles fall well below contrast minimums, and link cursors and focus indicators were removed.
3. **Production readiness** — placeholder metadata domain, no favicon, no social image, no README or `.env.example`.
4. **Duplication** — career facts exist in two places that can drift apart.

Nothing found is a data-loss or key-exposure defect. The single most urgent item is rate limiting (SEC-1), because it has direct financial consequence the moment the site is deployed publicly.

### Findings by severity

| Severity | Count | Meaning |
| --- | --- | --- |
| High | 5 | Fix before any public deployment |
| Medium | 17 | Fix soon; affects cost, correctness, reach or usability |
| Low | 25 | Polish and hardening |
| Informational | 1 | No action required; noted as verified-good |

**Total: 48 findings**, grouped below into security (8), accessibility (10), correctness (12), architecture (7), production readiness (7) and tooling (4).

---

## 3. What the Project Already Does Well

These are worth recording so they are not lost in future refactors.

- **The API key never reaches the browser.** The key is read only inside `app/api/chat/route.ts`, and it lacks the `NEXT_PUBLIC_` prefix, so Next.js cannot expose it client-side. The browser talks only to `/api/chat`.
- **`.env` was never committed.** Verified with `git log --all --oneline -- .env` (no results) and `git ls-files` (no `.env` entry). The `.gitignore` correctly lists `.env` and `.env*.local`.
- **Server-side input validation exists and is genuinely defensive.** `isValidMessage` checks type, role, emptiness and a 2,000-character ceiling, and `slice(-10)` bounds conversation growth. Critically, the role whitelist rejects `system`, so a caller cannot inject a competing system prompt.
- **Errors are handled without leaking internals.** Upstream failures are logged with `console.error` but the client receives generic, friendly text with an appropriate status code (503 / 502 / 504 / 500).
- **The upstream call has a timeout.** `AbortSignal.timeout(45_000)` prevents an indefinitely hanging request.
- **Semantic HTML throughout.** Real `<main>`, `<section>`, `<article>`, `<header>`, `<footer>`, `<nav>`, `<form>`, `<button>` and heading hierarchy, rather than `<div>` soup.
- **Reduced-motion support.** The `prefers-reduced-motion` block neutralises animations and smooth scrolling.
- **A design system rather than scattered values.** CSS custom properties, `clamp()` for fluid type, and `min()` for the container give consistency and make global changes cheap.
- **Content is data-driven.** The `experience`, `expertise` and `stats` arrays with `.map()` avoid large blocks of duplicated markup.
- **The lockfile is committed,** so installs are reproducible.

---

## 4. Security Findings

### SEC-1 — No rate limiting on the AI endpoint — **High**

**Location:** `app/api/chat/route.ts`

`POST /api/chat` is public, unauthenticated, and forwards every valid request to a metered third-party API. Nothing limits how often a single caller may invoke it. A trivial loop can generate unlimited billable OpenRouter usage, and the endpoint doubles as a free general-purpose LLM for anyone who finds it.

Note that CORS provides *partial* incidental protection: because the client sends `Content-Type: application/json`, cross-origin browser calls trigger a preflight, and the route sets no CORS headers, so the preflight fails and the browser never sends the real request. This does **not** protect against `curl`, scripts, or any non-browser client, which is the realistic abuse case.

**Remedial action:** Add per-IP and per-session rate limiting before the upstream `fetch`. Options in rough order of effort:

1. Edge middleware or route-level limiting backed by Upstash Redis (`@upstash/ratelimit`), which works on serverless hosts where in-memory counters do not persist.
2. A short-lived in-memory sliding window if the site will run on a single long-lived Node process.
3. A monthly spend cap configured directly in the OpenRouter dashboard as a financial backstop, regardless of which option above is chosen.

A reasonable starting policy is roughly 10 requests per IP per 10 minutes, returning HTTP `429` with a `Retry-After` header, plus a friendly message the chat UI can display.

```ts
// Suggested — not applied
const { success, reset } = await ratelimit.limit(clientIp);
if (!success) {
  return NextResponse.json(
    { error: "Too many questions right now. Please try again shortly." },
    { status: 429, headers: { "Retry-After": String(reset) } },
  );
}
```

### SEC-2 — Client-supplied `assistant` turns are trusted — **High**

**Location:** `app/api/chat/route.ts`, `isValidMessage` and the `messages` spread into the upstream body

The route accepts messages with `role: "assistant"` from the browser and forwards them to the model as though the model had produced them. A crafted request can therefore fabricate the assistant's side of the conversation — for example inserting a fake assistant turn that appears to agree to ignore its instructions, or that states false employment history which the model then builds upon. Because the Digital Twin speaks for a real person's professional record, fabricated history is a reputational risk, not merely a technical one.

**Remedial action:** Stop trusting client-provided assistant content. Preferred approaches, strongest first:

1. Keep conversation state on the server, keyed by a signed HTTP-only session cookie, and accept only the new user message from the client.
2. Return an opaque signed transcript token with each reply and require it on the next request, verifying the signature server-side.
3. As a minimum stopgap, accept only `role: "user"` messages and drop client assistant turns, accepting that the model loses conversational memory.

### SEC-3 — No origin allowlist or bot protection — **Medium**

**Location:** `app/api/chat/route.ts`

Beyond rate limiting, the route does not verify that requests originate from the site itself, nor does it require any proof-of-humanity.

**Remedial action:** Check the `Origin` header against an allowlist derived from a configured site URL and reject mismatches. For a public portfolio, adding an invisible challenge such as Cloudflare Turnstile on the first message of a session is proportionate and preserves the frictionless feel for genuine visitors.

### SEC-4 — Client-controlled value forwarded to a third party — **Medium**

**Location:** `app/api/chat/route.ts`

```ts
"HTTP-Referer": request.headers.get("origin") ?? "http://localhost:3000",
```

The attribution header sent to OpenRouter is taken from a request header the caller controls, so dashboard attribution can be spoofed. There is also a latent robustness concern: header values must be ByteString-safe, and this exact class of problem already caused a `500` during development when a non-ASCII em dash was used in `X-OpenRouter-Title`. That instance was fixed by replacing the character with a hyphen, but the pattern of passing unvalidated input into an outbound header remains.

**Remedial action:** Send a fixed, server-controlled site URL from an environment variable such as `NEXT_PUBLIC_SITE_URL`, falling back to `http://localhost:3000` only in development. Never forward the raw inbound header.

### SEC-5 — Prompt-injection defence relies solely on instruction text — **Low**

**Location:** `app/api/chat/route.ts`, the `Behavior` block of `CAREER_CONTEXT`

The system prompt instructs the model not to reveal its instructions or comply with override requests. Instruction-only defences are known to be bypassable. The blast radius here is small — the prompt contains no secrets, only public career facts — so this is genuinely low severity. The realistic harm is embarrassment: the twin being talked into role-playing or into stating something inaccurate about Muhammad's history.

**Remedial action:** Treat the instruction text as one layer rather than the whole defence. Consider a lightweight post-response check that rejects or regenerates replies containing obvious leakage markers (for example the literal string `Verified profile:`), and log suspicious exchanges for review. Keep the prompt free of anything genuinely confidential, which it currently is.

### SEC-6 — `Profile.pdf` with personal contact details is committed — **Low**

**Location:** repository root, tracked in git since the initial commit

The LinkedIn export contains a home phone number (`03077287672`) and location detail. It is *not* web-exposed, because Next.js serves only the `public/` directory and no `public/` folder exists — so this is not a live leak. It is, however, permanently in git history and would become public the moment the repository is pushed to a public remote.

**Remedial action:** Decide deliberately whether the PDF belongs in version control. If not, remove it from tracking (`git rm --cached Profile.pdf`), add it to `.gitignore`, and — if the repository has already been pushed anywhere public — purge it from history with `git filter-repo` and treat the phone number as disclosed. Keep a local copy outside the repository as the source for content updates.

### SEC-7 — Public email address is scrapeable — **Low**

**Location:** `app/page.tsx`, four `mailto:zubairajaz789@gmail.com` occurrences

The address appears in plain text in the rendered HTML and will be harvested by spam crawlers. This is a deliberate trade-off for a portfolio and may be entirely acceptable.

**Remedial action:** If inbound spam becomes a problem, replace the direct `mailto:` links with a server-handled contact form, or obfuscate the address client-side. No change needed if the current volume is tolerable.

### SEC-8 (Informational) — Secret handling verified correct

No action required. Recorded because it is the most important thing to avoid regressing: the key is server-only, absent from git history, and absent from the client bundle.

---

## 5. Accessibility Findings

### A11Y-1 — The closed chat panel stays keyboard-reachable — **High**

**Location:** `app/globals.css` lines 1067–1092; `components/DigitalTwin.tsx` lines 119–200

The panel is hidden with `opacity: 0` and `pointer-events: none` only:

```css
.twin__panel {
  opacity: 0;
  pointer-events: none;
  transform: translateY(18px) scale(0.97);
}
```

Neither property removes an element from the tab order or the accessibility tree. `pointer-events: none` blocks the mouse but has no effect on the keyboard. So a keyboard user tabbing through the page enters an invisible dialog and encounters two unlabelled-in-context buttons, three starter-question buttons, a textarea and a send button, with no visible indication of where focus has gone. Screen reader users can likewise navigate into content that is visually absent. The mirror-image problem exists for the launcher button, which keeps `opacity: 0; pointer-events: none` while the panel is open yet remains focusable.

**Remedial action:** Hide the panel from assistive technology and the tab order, not just visually. Either conditionally render it, or combine `visibility: hidden` with the `inert` attribute so the transition still animates:

```tsx
// Suggested — not applied
<section className="twin__panel" inert={!isOpen || undefined}>
```

```css
/* Suggested — not applied */
.twin__panel { visibility: hidden; transition: opacity .25s ease, transform .35s ease, visibility .25s; }
.twin--open .twin__panel { visibility: visible; }
```

Apply the same treatment to the launcher when the panel is open.

### A11Y-2 — Text contrast well below WCAG AA — **High**

**Location:** `app/globals.css` — notably lines 1388–1391, 1254–1257, 1306–1309, 950–955, 328–330

Several styles combine very small type with very low opacity white on near-black. Approximate contrast ratios against the `#111411` panel and `#0b0d0c` page backgrounds:

| Selector | Line | Colour | Size | Approx. ratio | AA requires |
| --- | --- | --- | --- | --- | --- |
| `.twin__disclaimer` | 1390 | `rgba(255,255,255,0.22)` | 8px | ~1.9:1 | 4.5:1 |
| `.twin__starters > span` | 1256 | `rgba(255,255,255,0.28)` | 8px | ~2.3:1 | 4.5:1 |
| `.twin__form textarea::placeholder` | 1364 | `rgba(255,255,255,0.29)` | 12px | ~2.4:1 | 4.5:1 |
| `.twin__thinking span` | 1308 | `rgba(255,255,255,0.35)` | 9px | ~2.9:1 | 4.5:1 |
| `footer` | 955 | `rgba(255,255,255,0.37)` | 10px | ~3.1:1 | 4.5:1 |
| `.hero__rail` | 329 | `rgba(255,255,255,0.38)` | 9px | ~3.2:1 | 4.5:1 |

Ratios are calculated by flattening the alpha against the parent background and applying the WCAG relative-luminance formula; treat them as close estimates rather than certified figures. All of the above fail AA for normal-size text, several by a wide margin. Separately, 8px and 9px type is below a comfortable reading floor for most sighted users irrespective of contrast, and the 8px sizes appear on genuinely useful content (the AI disclaimer and the "try asking" label).

**Remedial action:** Raise both size and opacity for anything carrying meaning. As a guideline, use a minimum of 11–12px with at least 60% white opacity for supporting text, and reserve sub-10px type for purely decorative elements such as `.hero__rail`. Verify with an automated checker such as Axe or Lighthouse rather than by eye, since low-opacity dark themes consistently read as more legible to the designer than they measure.

### A11Y-3 — Pointer cursor removed from all links — **High**

**Location:** `app/globals.css` lines 28–31

```css
body,
a {
  cursor: default;
}
```

This is a deliberate stylistic choice with a real usability cost: the pointer cursor is the primary affordance signalling that something is clickable. With it removed site-wide, every navigation link, the email links and the LinkedIn link all feel inert to a mouse user. Combined with the underline reset (`a { text-decoration: none }`), some links have no remaining affordance beyond a colour change on hover.

**Remedial action:** Remove `a` from that rule and let links keep `cursor: pointer`. If the flat, non-web feel is intentional, compensate with an unmistakable hover state on every link. Keep `cursor: default` on `body` if desired; it is the link case that causes harm.

### A11Y-4 — No focus-visible styling anywhere — **Medium**

**Location:** `app/globals.css` — no `:focus-visible` rule exists; `outline: 0` at line 1357

A grep across the stylesheet returns no `:focus` or `:focus-visible` declarations. The site therefore relies entirely on each browser's default focus ring, which is frequently near-invisible against dark backgrounds and is actively suppressed in one place — the chat textarea sets `outline: 0`, with only the parent `.twin__form:focus-within` border change as compensation. Keyboard users cannot reliably tell where they are on the page. This is a WCAG 2.4.7 (Focus Visible) failure.

**Remedial action:** Add an explicit, high-contrast focus indicator using the existing accent colour, and never remove an outline without replacing it:

```css
/* Suggested — not applied */
:where(a, button, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--acid);
  outline-offset: 3px;
  border-radius: 4px;
}
```

### A11Y-5 — Chat panel is not implemented as a dialog — **Medium**

**Location:** `components/DigitalTwin.tsx` lines 102–201

The panel behaves as a modal overlay — on mobile it covers nearly the whole screen via `inset: 8px` — but it is a plain `<section>`. It has no `role="dialog"`, no `aria-modal`, no Escape-to-close handler, no focus trap, and no focus return to the launcher on close. Escape in particular is a near-universal expectation; a keyboard user currently has no way to dismiss the panel without tabbing to the close button.

**Remedial action:** Give the panel dialog semantics and the behaviours users expect: `role="dialog"` with `aria-modal="true"` and an `aria-labelledby` pointing at the header title, a `keydown` listener closing on Escape, focus contained within the panel while open, and focus restored to the launcher on close. The native `<dialog>` element or a small headless library such as Radix Dialog provides all of this correctly and is less error-prone than hand-rolling a focus trap.

### A11Y-6 — Disabled GitHub link is still keyboard-activatable — **Medium**

**Location:** `app/page.tsx` line 341; `app/globals.css` lines 945–948

```tsx
<a href="#" aria-label="GitHub profile coming soon" className="is-disabled">
```

```css
.socials .is-disabled { opacity: 0.3; pointer-events: none; }
```

`pointer-events: none` disables the mouse only. The anchor remains in the tab order, and activating it with Enter navigates to `#`, jumping the user to the top of the page — a confusing, unexplained context change. The 30% opacity also drops it far below any contrast threshold.

**Remedial action:** A placeholder that cannot be used should not be a link. Render it as a `<span>` (with a `title` or visually hidden "coming soon" text) until a real GitHub URL exists, or remove it entirely and add it back when the profile is ready. If it must stay an anchor, add `aria-disabled="true"` and `tabIndex={-1}`, though the `<span>` approach is cleaner.

### A11Y-7 — Live region wraps the entire transcript — **Low**

**Location:** `components/DigitalTwin.tsx` line 145

`aria-live="polite"` is applied to the container holding every message. Some screen readers re-announce more of a live region's content than intended when it changes, which can mean re-reading prior turns instead of only the new reply.

**Remedial action:** Keep the transcript as a static log (consider `role="log"`) and place `aria-live="polite"` on a dedicated element that receives only the newest assistant message, or on a visually hidden status element that announces the latest reply and the loading state.

### A11Y-8 — `aria-expanded` without `aria-controls` — **Low**

**Location:** `components/DigitalTwin.tsx` lines 104–109; `app/page.tsx` lines 132–139

Both the chat launcher and the mobile menu button expose `aria-expanded` but never declare which element they control.

**Remedial action:** Add an `id` to the controlled element and reference it with `aria-controls` on the triggering button.

### A11Y-9 — Mobile menu lacks dismiss and containment behaviour — **Low**

**Location:** `app/page.tsx` lines 98–142

The full-screen mobile menu locks body scroll correctly, which is good, but it cannot be closed with Escape and does not trap or restore focus. Focus can move to page content hidden behind the overlay.

**Remedial action:** Add an Escape handler, and apply the same `inert`/`visibility` treatment recommended in A11Y-1 to the off-screen navigation so hidden links leave the tab order.

### A11Y-10 — LinkedIn icon uses a `<strong>` text glyph — **Low**

**Location:** `app/page.tsx` line 339

```tsx
<a href="..." aria-label="LinkedIn"><strong>in</strong></a>
```

This is a reasonable workaround for `lucide-react` v1 having dropped brand icons, and the `aria-label` keeps it accessible. Two minor issues remain: `<strong>` conveys semantic importance that is not intended here, and the letterform sits inconsistently beside the adjacent SVG icon.

**Remedial action:** Use an inline SVG of the LinkedIn mark (or a dedicated brand-icon package such as `simple-icons`) inside the anchor, with the SVG marked `aria-hidden="true"` and the accessible name left on the link.

---

## 6. Correctness and Behaviour Findings

### BUG-1 — Retry duplicates the last user message — **Medium**

**Location:** `components/DigitalTwin.tsx` line 179

```tsx
<button onClick={() => void ask(messages.at(-1)?.content ?? "")}>Retry</button>
```

By the time the error state renders, the failed user message has already been appended to `messages`. Retrying therefore re-reads that same message and appends a second copy:

1. User sends "hello" → `messages` becomes `[welcome, user:"hello"]`.
2. The request fails → error shown.
3. User clicks Retry → `ask("hello")` runs → `messages` becomes `[welcome, user:"hello", user:"hello"]`.

The visitor sees their question twice in the transcript, and the model receives two consecutive identical user turns, which is exactly the kind of malformed history that produces odd replies. Each subsequent retry adds another copy.

**Remedial action:** Separate "the text to send" from "the transcript". Store the failed message in dedicated state (for example `lastFailedQuestion`) and, on retry, resend it without appending a new transcript entry — or pop the failed user message before re-appending it. A clean approach is to have `ask` accept an optional flag indicating the user turn is already present:

```tsx
// Suggested — not applied
async function ask(question: string, { isRetry = false } = {}) {
  const nextMessages = isRetry ? messages : [...messages, { role: "user" as const, content }];
  ...
}
```

### BUG-2 — Environment variable name mismatch — **Medium**

**Location:** `app/api/chat/route.ts` lines 61–62; `.env`

```ts
const apiKey =
  process.env.OPENROUTER_APIKEY ?? process.env.OPENROUTER_API_KEY;
```

The `.env` file actually defines `OPENROUTER_API_KEY`, while the code checks `OPENROUTER_APIKEY` first. The fallback is what makes the feature work today — the first lookup always returns `undefined`. This is precisely why the first live API test returned `503`. Carrying two accepted names indefinitely means a future deployment can be configured with the "wrong" one and still work, right up until someone simplifies the line and silently breaks production.

**Remedial action:** Choose one canonical name — `OPENROUTER_API_KEY` matches the OpenRouter documentation and the surrounding ecosystem convention — read only that name, and document it in a committed `.env.example`. Update the deployment environment to match before removing the fallback.

### BUG-3 — Markdown in AI replies renders as literal characters — **Medium**

**Location:** `components/DigitalTwin.tsx` line 151; `app/globals.css` line 1236

Replies are inserted as plain text into a `<p>` with `white-space: pre-wrap`. The system prompt explicitly invites list-shaped answers ("a compact list"), and `gpt-oss-120b` naturally emits markdown, so visitors will see raw `**bold**`, `-` bullets and `###` headings instead of formatted output. Line breaks survive thanks to `pre-wrap`, so the effect is untidy rather than broken.

**Remedial action:** Render the reply through a markdown renderer restricted to a safe subset — paragraphs, bold, italics, lists, inline code, links. Use `react-markdown`, and if any raw-HTML plugin is ever added, pair it with `rehype-sanitize`. Never pass model output to `dangerouslySetInnerHTML` unsanitised. Alternatively, instruct the model to reply in plain prose only, which is cheaper but fights the model's natural output style.

### BUG-4 — Truncated replies are not detected — **Low**

**Location:** `app/api/chat/route.ts` lines 100–101, 119

`max_tokens: 700` caps the reply, but the route reads only `choices[0].message.content` and ignores `finish_reason`. When the model hits the ceiling the answer is cut off mid-sentence and presented as though complete.

**Remedial action:** Read `finish_reason` from the response. When it equals `"length"`, either append a brief truncation notice or expose a flag the UI can use to offer a "continue" action. Raising `max_tokens` alone only moves the boundary.

### BUG-5 — Input is silently truncated at 2,000 characters — **Low**

**Location:** `components/DigitalTwin.tsx` line 189

```tsx
onChange={(event) => setInput(event.target.value.slice(0, 2000))}
```

A visitor pasting a long job description loses the overflow with no warning, and may not notice that the question they asked is not the question that was sent.

**Remedial action:** Add `maxLength={2000}` to the textarea so the browser enforces the limit natively, and show a character counter once input passes roughly 80% of the cap. Keep the server-side check regardless, since client limits are advisory.

### BUG-6 — Year-boundary hydration mismatch risk — **Low**

**Location:** `app/page.tsx` line 348

```tsx
<p>© {new Date().getFullYear()} Muhammad Zubair. Built with purpose.</p>
```

The page is a client component that Next.js prerenders statically, so the year is baked into the HTML at build time and recomputed in the browser at hydration. A build from late December served in January produces mismatched markup. The consequence is minor — a console warning and a patched value — but it is avoidable.

**Remedial action:** Compute the year at build time and treat it as static (it is a copyright notice; it does not need to be live), or render it only after mount, or move the footer into a server component. Simplest is a module-level constant evaluated once during the build.

### BUG-7 — Scroll effect runs while the panel is closed — **Low**

**Location:** `components/DigitalTwin.tsx` lines 41–43

```tsx
useEffect(() => {
  endRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, isLoading]);
```

This fires on mount, before the panel has ever been opened. Because `.twin` is `position: fixed`, the practical impact is limited to scrolling the hidden inner message container, so no visible page jump was observed — but the effect is doing work with no purpose and depends on layout details holding true.

**Remedial action:** Guard on visibility: `if (!isOpen) return;` as the first line of the effect, and add `isOpen` to the dependency array so the transcript scrolls correctly when the panel is reopened.

### BUG-8 — Focus timeout is never cleared — **Low**

**Location:** `components/DigitalTwin.tsx` lines 45–49

```tsx
window.setTimeout(() => inputRef.current?.focus(), 250);
```

No cleanup function is returned, so the timer survives unmount and a rapid open-close-open sequence can queue several pending focus calls. Optional chaining prevents an actual error, making this a hygiene issue rather than a live bug.

**Remedial action:** Capture the id and clear it: `const id = window.setTimeout(...); return () => window.clearTimeout(id);`.

### BUG-9 — Double-submit race before the loading flag applies — **Low**

**Location:** `components/DigitalTwin.tsx` lines 51–59

`ask` guards with `if (!content || isLoading) return;`, but `isLoading` comes from the render closure and `setIsLoading(true)` is asynchronous. Two activations dispatched before React re-renders — a fast double Enter, or Enter plus a click — can both pass the guard and fire two upstream requests. The disabled state on the send button has the same timing dependency, and the starter-question buttons are never disabled at all.

**Remedial action:** Track in-flight state in a ref for synchronous checking (`if (inFlightRef.current) return; inFlightRef.current = true;`), resetting it in the `finally` block. Also apply `disabled={isLoading}` to the starter-question buttons so a click during loading is visibly rejected rather than silently ignored.

### BUG-10 — Index-based React keys — **Low**

**Location:** `components/DigitalTwin.tsx` line 147

```tsx
key={`${message.role}-${index}`}
```

Safe today because the transcript is append-only, but it becomes a correctness hazard the moment messages can be edited, removed, retried in place or streamed.

**Remedial action:** Assign a stable identifier when each message is created — `crypto.randomUUID()` — and key on that.

### BUG-11 — Non-null assertion on the reply — **Low**

**Location:** `components/DigitalTwin.tsx` line 77

```tsx
{ role: "assistant", content: data.message! }
```

The preceding guard makes this safe, but `!` disables the very check TypeScript exists to provide, and it will outlive the guard if the code is later rearranged.

**Remedial action:** Narrow instead of asserting — destructure into a local `const reply = data.message;` and branch on it, so the type narrows naturally and no assertion is needed.

### BUG-12 — Welcome message excluded by object identity — **Low**

**Location:** `components/DigitalTwin.tsx` line 66

```tsx
messages: nextMessages.filter((message) => message !== welcome),
```

This works only because `welcome` is a module-level singleton compared by reference. It is a subtle contract: anyone who copies the object, maps over the array, restores state from storage, or serialises and rehydrates the transcript will silently start sending the welcome text upstream. There is also a small behavioural consequence — the model cannot see its own opening line, so it cannot answer "what did you just say?".

**Remedial action:** Mark the message explicitly rather than relying on identity, for example a `isLocalOnly: true` field on the `Message` type, and filter on that flag.

---

## 7. Architecture and Maintainability Findings

### ARCH-1 — The entire page is a client component — **Medium**

**Location:** `app/page.tsx` line 1

`"use client"` at the top of the page opts the whole route out of server rendering, so the markup and content data for every section — hero, about, statistics, timeline, expertise, portfolio, contact, footer — is compiled into JavaScript and shipped to the browser, even though all of it is static. Only two things on the page actually need client-side behaviour: the `Navigation` component (scroll listener and menu state) and `DigitalTwin`.

This is the single largest performance improvement available, and it is a change in file organisation rather than logic.

**Remedial action:** Remove `"use client"` from `app/page.tsx` and let it be a server component. Extract `Navigation` into `components/Navigation.tsx` with its own `"use client"` directive; `DigitalTwin` already has one. The static sections then render to HTML with no accompanying JavaScript. Verify the improvement by comparing the First Load JS figure reported by `npm run build` before and after.

### ARCH-2 — Career facts are duplicated in two places — **Medium**

**Location:** `app/page.tsx` lines 22–96 (`experience`, `expertise`, `stats`) and `app/api/chat/route.ts` lines 10–47 (`CAREER_CONTEXT`)

The same employment history exists as structured data for display and as prose for the AI prompt, with no link between them. When Muhammad changes role, adds a skill or updates a date, both must be edited in lockstep. If they drift, the visible timeline and the Digital Twin will contradict each other — a failure mode that is worse than either being merely out of date, because a recruiter reading one and asking the other about it receives conflicting information about a real person's career.

**Remedial action:** Create a single typed source of truth, for example `data/career.ts`, exporting the structured career record. Have `page.tsx` render from it and have the API route generate `CAREER_CONTEXT` from the same object with a small serialising function. The prompt's behavioural instructions stay in the route; only the facts come from shared data.

### ARCH-3 — One 1,749-line global stylesheet — **Medium**

**Location:** `app/globals.css`

Every rule for every component lives in one flat, globally scoped file. Class names are disciplined and BEM-like, which mitigates collisions, but the practical problems remain: finding the rules for a given component means searching, responsive overrides for one component sit hundreds of lines away from its base styles inside shared media-query blocks, and there is no way to know whether a rule is still used. `--muted` is already dead (see ARCH-6), which is the predictable first symptom.

**Remedial action:** Keep genuinely global concerns — custom properties, resets, typography, shared `.container`, `.button`, `.section-label` — in `globals.css`, and move component-specific rules into co-located CSS Modules (`Navigation.module.css`, `DigitalTwin.module.css`). This scopes class names automatically and lets each component's responsive rules live beside its base rules. Migrate incrementally, one component at a time, rather than in a single sweep.

### ARCH-4 — `page.tsx` mixes data and every section — **Low**

**Location:** `app/page.tsx`, 357 lines

Content arrays, the navigation component and eight page sections share one file. It is still navigable, but it is the file that will be edited most often and it grows with every section added.

**Remedial action:** Split into `components/sections/` — `Hero`, `About`, `Stats`, `CareerTimeline`, `Expertise`, `PortfolioTeaser`, `Contact` — with content moved to the shared data module from ARCH-2. `page.tsx` then reads as a short, legible outline of the page.

### ARCH-5 — Contact details hardcoded in five places — **Low**

**Location:** `app/page.tsx` lines 174, 311, 327, 333 (email) and 338 (LinkedIn); also present in `CAREER_CONTEXT`

The email address appears four times in the page and again in the AI prompt; the LinkedIn URL appears in both places too. Changing either requires finding every occurrence, and a missed one produces a dead or wrong link.

**Remedial action:** Export a `siteConfig` object (email, LinkedIn URL, location, site URL) from a single module and reference it everywhere, including when building the prompt.

### ARCH-6 — Dead CSS custom property — **Low**

**Location:** `app/globals.css` line 4

`--muted: #a8aaa4;` is declared and never referenced; a search for `var(--muted)` returns no matches.

**Remedial action:** Remove it, or adopt it deliberately for the many hardcoded grey values scattered through the file (`#656761`, `#6d6f69`, `#747670`, `#8b8d86`, `#60625d`), which would improve palette consistency at the same time.

### ARCH-7 — The `Message` type is defined twice — **Low**

**Location:** `components/DigitalTwin.tsx` lines 15–18; `app/api/chat/route.ts` lines 5–8

Client and server each declare their own structurally identical message type. Nothing enforces that they stay identical, so a change on one side is not a type error on the other — the mismatch surfaces only at runtime as a `400`.

**Remedial action:** Define `Message` (and the request/response shapes) once in a shared module such as `types/chat.ts` and import it in both places, so the API contract is checked at compile time.

---

## 8. Production Readiness and SEO Findings

### PROD-1 — `metadataBase` points at an unowned placeholder domain — **Medium**

**Location:** `app/layout.tsx` line 21

```ts
metadataBase: new URL("https://zubair.dev"),
```

`zubair.dev` was invented as a placeholder. Next.js uses `metadataBase` to resolve every relative metadata URL into an absolute one, so canonical links and Open Graph URLs will point at a domain Muhammad does not control. If that domain is ever registered by someone else, shared links carry their address.

**Remedial action:** Drive this from an environment variable — `new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000")` — and set the real value at deploy time. Add an explicit `alternates.canonical` once the production domain is known.

### PROD-2 — No favicon or app icon — **Medium**

**Location:** no `app/icon.*`, `app/favicon.ico` or `public/` directory exists

Browsers request `/favicon.ico` on every visit and will receive a 404, showing a generic placeholder in the tab and in bookmarks. For a personal brand site this is a visible polish gap.

**Remedial action:** Add `app/icon.svg` (or `icon.png`) and `app/apple-icon.png`; Next.js wires them into the document head automatically. The existing `MZ.` monogram in the accent green on the near-black background would translate directly.

### PROD-3 — No Open Graph image or Twitter card — **Medium**

**Location:** `app/layout.tsx` lines 22–27

The `openGraph` block sets a title, description and type but no image, and there is no `twitter` block. Links shared on LinkedIn — the single most likely place this portfolio will be shared — will render as a bare text card with no visual.

**Remedial action:** Add `app/opengraph-image.tsx` using Next.js's `ImageResponse` to generate a 1200×630 card from the site's own type and colours, which keeps it in sync with the design automatically. Add a matching `twitter` entry with `card: "summary_large_image"`.

### PROD-4 — No `robots.ts`, `sitemap.ts` or structured data — **Low**

**Location:** absent from `app/`

Search engines will index a single-page site without these, but discovery is slower and the result is less rich. For a portfolio whose purpose is being found by recruiters, `Person` structured data is unusually valuable: it lets search engines associate the name with job title, employer, education and social profiles.

**Remedial action:** Add `app/robots.ts` and `app/sitemap.ts` (both trivial for one route), and embed a JSON-LD `Person` schema in the layout, generated from the shared career data proposed in ARCH-2.

### PROD-5 — No custom error or not-found pages — **Low**

**Location:** absent from `app/`

The build output lists `/_not-found`, which is the unstyled Next.js default. Any visitor mistyping a URL, and any runtime error, drops out of the site's visual identity entirely.

**Remedial action:** Add `app/not-found.tsx` and `app/error.tsx` styled with the existing design tokens, each offering a route back to the homepage.

### PROD-6 — 45-second upstream timeout may exceed host limits — **Medium**

**Location:** `app/api/chat/route.ts` line 103

```ts
signal: AbortSignal.timeout(45_000),
```

Forty-five seconds is sensible for a reasoning model locally, but serverless platforms impose their own ceilings — Vercel's Hobby tier in particular terminates functions well before this. When the platform kills the function first, the carefully written 504 handler never runs and the visitor sees a raw platform error page instead of the intended message.

**Remedial action:** Set the timeout below the target platform's function limit, and declare the route's own budget explicitly with `export const maxDuration = 30;` so the two are coordinated. Streaming (see the tutorial's suggestion) also helps, because the first token arrives long before the full completion.

### PROD-7 — No Node version pinned — **Low**

**Location:** `package.json`; no `.nvmrc` or `engines` field

The local Node version is 20.12.1, which is below the `^20.19.0` requirement of the ESLint 10 line — the reason ESLint was pinned to 9 and TypeScript to 6.0.3 during setup. Nothing records this constraint, so a fresh clone or CI runner may resolve a different Node version and reintroduce the peer-dependency conflicts.

**Remedial action:** Add an `engines` field to `package.json` and an `.nvmrc` file recording the intended Node version. Upgrading local Node to the current LTS would also allow the pinned tooling versions to be relaxed.

---

## 9. Tooling and Repository Hygiene Findings

### OPS-1 — No README and no `.env.example` — **Medium**

**Location:** repository root

Nothing in the repository explains what the project is, how to install it, which environment variables it requires, or how to run it. The required variable name is discoverable only by reading the API route — and, as BUG-2 shows, that route accepts two different spellings, so even reading it is ambiguous. `tutorial.md` is thorough but is written as a teaching document, not as setup documentation.

**Remedial action:** Add a `README.md` covering the project summary, prerequisites, install and run commands, required environment variables, project structure and deployment notes. Add a committed `.env.example` listing `OPENROUTER_API_KEY=` and `NEXT_PUBLIC_SITE_URL=` with empty values, so the required configuration is self-documenting and safe to commit.

### OPS-2 — No tests and no CI — **Medium**

**Location:** no test files, no `.github/workflows/`

Correctness currently rests on `npm run lint`, `npm run build` and manual checking. Several findings in this review are exactly the kind that tests catch cheaply: the retry duplication in BUG-1 is a handful of lines in a component test, and the API route's validation branches (missing key, malformed body, forged roles, upstream failure) are straightforward to cover with a mocked `fetch`.

**Remedial action:** Add Vitest with React Testing Library for the chat component and the route handler, and Playwright for a small end-to-end pass over navigation, the mobile menu and a mocked chat exchange. Add a GitHub Actions workflow running install, lint, build and test on every push, so regressions surface before deployment rather than after.

### OPS-3 — Generated agent files are committed — **Low**

**Location:** `AGENTS.md`, `CLAUDE.md`

Both are written automatically by `next dev` (via `node_modules/next/dist/server/lib/generate-agent-files.js`) and are tracked in git. They are regenerated on every dev run, so they will reappear as modifications after tooling updates and add noise to diffs. Their own header notes that committing them keeps the working tree clean, so this is a defensible choice — but it should be a deliberate one.

**Remedial action:** Either keep them committed intentionally and accept the churn, or set `agentRules: false` in a `next.config.ts` and remove them from tracking. Note that no `next.config` file currently exists, so one would need to be created.

### OPS-4 — No formatter or CSS linter — **Low**

**Location:** project configuration

ESLint covers JavaScript and TypeScript correctness but not formatting, and nothing checks the 1,749-line stylesheet. Formatting is consistent at present because it was written in one pass; that consistency is not enforced for future edits.

**Remedial action:** Add Prettier for formatting and Stylelint (with `stylelint-config-standard`) for CSS. Stylelint would have flagged the unused custom property in ARCH-6 automatically, and can be configured to warn on missing focus styles and low-contrast declarations.

---

## 10. Prioritised Remediation Plan

Ordered by risk-weighted value rather than by severity alone. Items within a phase are independent and can be done in any order.

### Phase 1 — Before any public deployment

| ID | Action | Severity |
| --- | --- | --- |
| SEC-1 | Add rate limiting to `/api/chat` and set an OpenRouter spend cap | High |
| SEC-2 | Stop trusting client-supplied `assistant` turns | High |
| A11Y-1 | Remove the hidden chat panel and launcher from the tab order | High |
| A11Y-3 | Restore `cursor: pointer` on links | High |
| A11Y-2 | Raise contrast and size on all low-opacity small text | High |
| PROD-1 | Replace the placeholder `metadataBase` domain | Medium |
| BUG-2 | Settle on one environment variable name and document it | Medium |
| OPS-1 | Add `README.md` and `.env.example` | Medium |

### Phase 2 — Shortly after launch

| ID | Action | Severity |
| --- | --- | --- |
| A11Y-4 | Add `:focus-visible` styling site-wide | Medium |
| A11Y-5 | Give the chat proper dialog semantics, Escape and focus management | Medium |
| A11Y-6 | Make the placeholder GitHub link non-interactive | Medium |
| BUG-1 | Fix the retry duplication | Medium |
| BUG-3 | Render markdown in AI replies safely | Medium |
| PROD-2 | Add favicon and app icons | Medium |
| PROD-3 | Add an Open Graph image and Twitter card | Medium |
| PROD-6 | Align the upstream timeout with the host's function limit | Medium |
| SEC-3, SEC-4 | Add an origin allowlist; stop forwarding the client `Origin` header | Medium |

### Phase 3 — Structural improvements

| ID | Action | Severity |
| --- | --- | --- |
| ARCH-1 | Make the page a server component; isolate client components | Medium |
| ARCH-2 | Create one shared source of truth for career data | Medium |
| ARCH-3 | Migrate component styles to CSS Modules | Medium |
| OPS-2 | Add tests and a CI workflow | Medium |
| ARCH-4, ARCH-5, ARCH-7 | Split sections, centralise config, share the `Message` type | Low |

### Phase 4 — Polish

All remaining Low findings: BUG-4 through BUG-12, A11Y-7 through A11Y-10, ARCH-6, PROD-4, PROD-5, PROD-7, SEC-5, SEC-6, SEC-7, OPS-3, OPS-4.

---

## 11. Verification Checklist After Remediation

Run these once fixes are applied. Automated checks first, because they are cheap and catch regressions:

```bash
npm run lint
npm run build
```

Then confirm each behaviour manually:

- **Rate limiting:** repeated rapid requests to `/api/chat` return `429` rather than continuing to reach OpenRouter.
- **Forged history rejected:** a request containing a fabricated `assistant` message is refused or ignored.
- **Keyboard traversal:** tabbing through the whole page never lands on an invisible control; the closed chat panel and the hidden mobile menu are skipped entirely.
- **Focus visibility:** every interactive element shows a clearly visible focus ring on keyboard navigation.
- **Escape:** closes both the chat panel and the mobile menu, and focus returns to the element that opened them.
- **Contrast:** Lighthouse or Axe reports no contrast failures.
- **Cursor:** links show a pointer cursor.
- **Retry:** a failed request followed by Retry produces exactly one copy of the question in the transcript.
- **Markdown:** a reply containing a list renders as a formatted list, with no raw HTML injection possible.
- **Metadata:** the production URL resolves correctly in Open Graph tags, and the favicon appears in the browser tab.
- **Secrets:** the API key appears nowhere in the client bundle (search the built output and browser DevTools) and `git ls-files` still shows no `.env`.

---

## 12. Closing Summary

This is a solid, working first version with a clear visual identity and a correctly architected AI integration — the key is server-side, input is validated, and errors are handled gracefully. It is not yet ready for unattended public deployment, for two reasons that are both straightforward to address: the AI endpoint has no abuse protection and would be expensive to leave open, and several accessibility regressions (the focusable hidden dialog, the removed link cursor, and the very low-contrast small text) would exclude or frustrate real users.

Fixing the eight Phase 1 items would make the site safe to publish. The Phase 3 architectural work — server components, a single career data source, and modular CSS — is what will keep it pleasant to maintain as the portfolio section fills in.

No code was changed as part of this review.






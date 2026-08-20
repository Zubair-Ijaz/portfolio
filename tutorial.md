# Building Muhammad Zubair's Portfolio and AI Digital Twin

This tutorial explains the portfolio website in this project from the perspective of a complete frontend beginner. It covers the technologies, project structure, visual design, React components, responsive CSS, the Next.js API route, and the OpenRouter-powered Digital Twin.

You do not need prior Next.js or React experience. Basic familiarity with files, folders, and a code editor will help, but important terms are explained as they appear.

---

## 1. What We Built

The project is a professional, single-page portfolio for Muhammad Zubair. It includes:

- A full-screen introduction, or **hero**, with calls to action.
- An About section.
- Career statistics.
- A career timeline.
- Education details.
- Technical expertise cards.
- A list of core technologies.
- A future portfolio area.
- Contact and LinkedIn links.
- A responsive navigation menu.
- An AI-powered **Digital Twin** that answers questions about Muhammad's career.
- Layouts for desktop, tablet, and mobile screens.
- Accessibility support and reduced-motion support.

The visual direction combines a restrained enterprise layout with more energetic details:

- Near-black backgrounds create a serious, technical feel.
- Acid green and bright orange add edge and personality.
- Large typography creates a strong visual hierarchy.
- Borders, grids, labels, and numbered sections suggest precision.
- Soft animation and hover states make the page feel polished.

---

## 2. Technology Summary

### HTML

HTML describes the meaning and structure of a web page. Elements such as headings, paragraphs, links, buttons, sections, and forms are HTML.

In this project, HTML-like markup is written inside React components using **JSX**:

```tsx
<section className="about" id="about">
  <h2>About me</h2>
  <p>I build enterprise software.</p>
</section>
```

JSX looks like HTML but can include JavaScript expressions and reusable components.

### CSS

CSS controls the presentation of HTML:

- Color
- Typography
- Spacing
- Alignment
- Responsive layout
- Animation
- Hover and focus behavior

The main stylesheet is `app/globals.css`.

### JavaScript

JavaScript adds behavior to the page. For example, it:

- Opens and closes the mobile menu.
- Detects when the page has been scrolled.
- Opens the AI chat panel.
- Sends chat messages to the server.
- Updates the conversation when a response arrives.

### TypeScript

TypeScript is JavaScript with extra type checking. It can catch many mistakes before the code reaches a browser.

For example:

```ts
type Message = {
  role: "user" | "assistant";
  content: string;
};
```

This says a `Message` must have:

- A `role` that is exactly `"user"` or `"assistant"`.
- A `content` value that is text.

### React

React is a library for building interfaces from reusable pieces called **components**.

A component is a function that returns JSX:

```tsx
function Greeting() {
  return <p>Hello!</p>;
}
```

The project uses components for the page, navigation, and Digital Twin.

### Next.js

Next.js is a framework built around React. It adds:

- File-based pages and routes.
- Server-side code.
- Production optimization.
- Metadata support.
- Font optimization.
- API endpoints.
- Development and production commands.

This project uses the **App Router**, where routes live inside the `app` folder.

### OpenRouter

OpenRouter provides one API for accessing different AI models. The Digital Twin sends its conversations to:

```text
https://openrouter.ai/api/v1/chat/completions
```

The selected model is:

```text
openai/gpt-oss-120b
```

The OpenRouter API key stays on the server and is never sent to the visitor's browser.

### Lucide React

Lucide React provides the interface icons used throughout the site, including arrows, menus, mail, location, chat, and send icons.

---

## 3. Project Structure

The important project files are:

```text
Site/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── DigitalTwin.tsx
├── .env
├── .gitignore
├── eslint.config.mjs
├── next-env.d.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── tutorial.md
```

Here is what each main file does:

- `app/page.tsx`: Builds the visible portfolio page.
- `app/layout.tsx`: Defines the site-wide HTML layout, fonts, and metadata.
- `app/globals.css`: Styles the entire site.
- `components/DigitalTwin.tsx`: Builds and controls the chat interface.
- `app/api/chat/route.ts`: Securely contacts OpenRouter from the server.
- `.env`: Stores the private OpenRouter API key.
- `package.json`: Lists dependencies and development commands.
- `tsconfig.json`: Configures TypeScript.
- `eslint.config.mjs`: Configures automated code-quality checks.

---

## 4. Running the Project

Open a terminal in the project folder and install its dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Then visit:

```text
http://localhost:3000
```

The development server watches the files. When you save a change, Next.js normally updates the browser automatically.

Before publishing, create a production build:

```bash
npm run build
```

Run the code-quality checks:

```bash
npm run lint
```

The available commands come from `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint ."
  }
}
```

---

## 5. Environment Variables and API Security

The `.env` file contains the OpenRouter API key. It should look like one of these forms:

```env
OPENROUTER_APIKEY=your_private_key_here
```

or:

```env
OPENROUTER_API_KEY=your_private_key_here
```

Never put the real key in frontend code, screenshots, tutorials, or Git commits.

The `.gitignore` file includes `.env`, so Git will not intentionally track it:

```gitignore
.env
.env*.local
```

In Next.js, environment variables without the `NEXT_PUBLIC_` prefix are only available to server code. That is why the API route can access the key while `DigitalTwin.tsx` cannot.

This separation is essential. If the browser contacted OpenRouter directly, it would need to receive the key, allowing visitors to copy and misuse it.

---

## 6. The Root Layout

The site-wide layout is in `app/layout.tsx`.

### Importing fonts

```tsx
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
```

`next/font/google` downloads and optimizes fonts as part of the Next.js build. It avoids manually adding font `<link>` elements.

Two fonts are configured:

```tsx
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
```

Each font is assigned to a CSS custom property:

- `--font-inter`
- `--font-manrope`

The variables are attached to the `<body>`:

```tsx
<body className={`${inter.variable} ${manrope.variable}`}>
  {children}
</body>
```

The CSS can then use them:

```css
body {
  font-family: var(--font-inter), sans-serif;
}

h1,
h2 {
  font-family: var(--font-manrope), sans-serif;
}
```

Inter is used for smaller interface text. Manrope is used for display headings.

### Page metadata

The layout exports metadata:

```tsx
export const metadata: Metadata = {
  title: "Muhammad Zubair | Software Engineer",
  description:
    "Software engineer specializing in Python, Odoo, enterprise systems, and full-stack development.",
};
```

Metadata helps:

- Browser tabs display the correct title.
- Search engines understand the page.
- Shared links receive useful descriptions.

---

## 7. Building the Main Page

The main route is `app/page.tsx`. Because it is inside `app`, it becomes the `/` page.

The file begins with:

```tsx
"use client";
```

Next.js components are server components by default. `"use client"` tells Next.js that this component needs browser features such as state, effects, click handlers, and access to `window`.

### Importing icons and React tools

Icons are imported as React components:

```tsx
import {
  ArrowDown,
  ArrowUpRight,
  Blocks,
  Braces,
  Check,
  Menu,
  Server,
  X,
} from "lucide-react";
```

They can then be rendered like HTML:

```tsx
<ArrowUpRight size={16} />
```

React hooks are also imported:

```tsx
import { useEffect, useState } from "react";
```

- `useState` remembers information while the page is open.
- `useEffect` runs code after React renders a component.

---

## 8. Data-Driven Sections

Rather than repeating nearly identical JSX, career experience is stored as data:

```tsx
const experience = [
  {
    period: "2025 — NOW",
    company: "HIT Tech.",
    role: "Software Engineer",
    summary: "Engineering business-critical Odoo systems...",
    achievements: [
      "Owns end-to-end delivery across key business modules",
      "Leads version migrations",
      "Builds responsive OWL experiences",
    ],
    tags: ["Python", "Odoo 18", "OWL", "PostgreSQL"],
  },
];
```

The array is displayed using `map`:

```tsx
{experience.map((job, index) => (
  <article className="job" key={job.company}>
    <div className="job__index">0{index + 1}</div>
    <div className="job__meta">
      <span>{job.period}</span>
      <h3>{job.company}</h3>
      <p>{job.role}</p>
    </div>
  </article>
))}
```

`map` takes every item from an array and turns it into JSX.

The `key` helps React identify each repeated item. Keys should be stable and unique among siblings.

The expertise cards and statistics use the same pattern. This approach:

- Reduces repeated code.
- Keeps content easy to update.
- Makes the visual structure consistent.
- Makes future content easier to add.

---

## 9. Responsive Navigation

The `Navigation` component stores two pieces of state:

```tsx
const [open, setOpen] = useState(false);
const [scrolled, setScrolled] = useState(false);
```

`open` tracks whether the mobile menu is visible. `scrolled` tracks whether the visitor has moved down the page.

### Detecting scrolling

```tsx
useEffect(() => {
  const onScroll = () => setScrolled(window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll);

  return () => window.removeEventListener("scroll", onScroll);
}, []);
```

Step by step:

1. `onScroll` checks the vertical scroll distance.
2. Scrolling more than 24 pixels changes `scrolled` to `true`.
3. An event listener runs that function whenever the page scrolls.
4. The returned cleanup function removes the event listener if the component is removed.
5. The empty array `[]` means the effect runs once when the component starts.

The state changes the header's class:

```tsx
<header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
```

This is a template string with a conditional expression. When `scrolled` is true, `nav--scrolled` is added.

CSS then applies a blurred background:

```css
.nav--scrolled {
  height: 72px;
  background: rgba(11, 13, 12, 0.88);
  backdrop-filter: blur(18px);
}
```

### Opening the mobile menu

```tsx
<button
  aria-label={open ? "Close menu" : "Open menu"}
  aria-expanded={open}
  onClick={() => setOpen(!open)}
>
  {open ? <X /> : <Menu />}
</button>
```

Clicking the button reverses `open`.

If the menu is open:

- The close icon is displayed.
- The navigation receives the `is-open` class.
- `aria-expanded` informs assistive technology that the menu is expanded.

Another effect prevents the page behind the menu from scrolling:

```tsx
useEffect(() => {
  document.body.style.overflow = open ? "hidden" : "";

  return () => {
    document.body.style.overflow = "";
  };
}, [open]);
```

---

## 10. Semantic Page Structure

The page uses semantic elements:

- `<main>` contains the main content.
- `<header>` contains navigation and chat headers.
- `<nav>` contains site navigation.
- `<section>` groups major topics.
- `<article>` represents each career entry or expertise card.
- `<footer>` contains final page information.
- `<h1>`, `<h2>`, and `<h3>` define a heading hierarchy.

Semantic HTML is important for:

- Accessibility.
- Search engine optimization.
- Browser features.
- Code readability.

Each major section has an `id`:

```tsx
<section id="journey">
```

Navigation links point to these IDs:

```tsx
<a href="#journey">Journey</a>
```

This creates same-page navigation without needing separate routes.

---

## 11. Understanding the CSS Design System

The stylesheet starts with reusable variables:

```css
:root {
  --ink: #0b0d0c;
  --paper: #f1f0ea;
  --muted: #a8aaa4;
  --acid: #c7ff25;
  --orange: #ff5a35;
  --line: rgba(11, 13, 12, 0.15);
  --container: 1220px;
}
```

CSS custom properties are reusable values. Instead of typing `#c7ff25` everywhere, the code uses:

```css
color: var(--acid);
```

This creates a small design system and makes global changes easier.

### Global box sizing

```css
* {
  box-sizing: border-box;
}
```

By default, padding and borders can make an element wider than its declared width. `border-box` includes them inside that width, which makes layout sizing easier.

### Smooth anchor scrolling

```css
html {
  scroll-behavior: smooth;
  scroll-padding-top: 88px;
}
```

- `scroll-behavior` animates movement to page anchors.
- `scroll-padding-top` prevents the fixed navigation from covering headings.

### The shared container

```css
.container {
  width: min(calc(100% - 64px), var(--container));
  margin-inline: auto;
}
```

This says:

- Use the available screen width minus 64 pixels.
- Never become wider than 1,220 pixels.
- Center the container horizontally.

`min()` selects the smaller of its values.

---

## 12. Hero Section Styling

The hero fills the initial screen:

```css
.hero {
  position: relative;
  min-height: 850px;
  height: 100svh;
  overflow: hidden;
  background: var(--ink);
  color: white;
}
```

`100svh` means 100% of the small viewport height. This behaves more reliably on mobile browsers than older `100vh` layouts.

### Responsive typography

```css
.hero__title {
  font-size: clamp(58px, 7.3vw, 112px);
}
```

`clamp(minimum, preferred, maximum)` creates fluid text:

- It never becomes smaller than 58 pixels.
- It normally follows 7.3% of the viewport width.
- It never becomes larger than 112 pixels.

### Decorative grid

The background grid is created entirely in CSS:

```css
.hero__grid {
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 88px 88px;
}
```

One gradient draws horizontal lines. The rotated gradient draws vertical lines.

### Entrance animation

```css
.reveal {
  opacity: 0;
  animation: enter 0.8s ease forwards;
}

@keyframes enter {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

The element begins transparent and lower than its final position. It then fades and moves upward.

`forwards` keeps the final animation state.

---

## 13. Grid Layouts

CSS Grid is used throughout the page.

The About section has two columns:

```css
.about__grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 10vw;
}
```

`fr` means a fraction of the available space. The first column receives slightly more space.

Statistics use four equal columns:

```css
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
```

Experience entries use three columns:

```css
.job {
  display: grid;
  grid-template-columns: 80px 0.7fr 1.3fr;
}
```

Those columns contain:

1. The entry number.
2. Company and date information.
3. The detailed description.

---

## 14. Responsive Design

Media queries apply different CSS at smaller widths:

```css
@media (max-width: 900px) {
  /* Tablet rules */
}

@media (max-width: 650px) {
  /* Mobile rules */
}
```

For example, the About section changes from two columns to one:

```css
@media (max-width: 900px) {
  .about__grid {
    grid-template-columns: 1fr;
  }
}
```

The expertise cards change to one column on mobile:

```css
@media (max-width: 650px) {
  .expertise__grid {
    grid-template-columns: 1fr;
  }
}
```

The navigation links become a full-screen mobile menu. The chat launcher shrinks to a circular icon. The chat panel then fills almost the entire screen.

Responsive design is not simply making everything smaller. It changes the layout so that content remains readable and controls remain easy to use.

---

## 15. Hover States and Motion

Expertise cards invert their colors on hover:

```css
.expertise-card:hover {
  background: var(--ink);
  color: white;
}
```

Buttons move upward:

```css
.button:hover {
  transform: translateY(-3px);
}
```

Transitions prevent abrupt visual changes:

```css
.button {
  transition:
    transform 0.25s ease,
    background 0.25s ease,
    color 0.25s ease;
}
```

The site respects a visitor's reduced-motion setting:

```css
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

This improves accessibility for people who experience discomfort from animation.

---

## 16. Adding the Digital Twin to the Page

The Digital Twin is imported into `app/page.tsx`:

```tsx
import DigitalTwin from "@/components/DigitalTwin";
```

The `@/` alias points to the project root. This alias is configured in `tsconfig.json`.

The component is rendered near the end of the page:

```tsx
<DigitalTwin />
```

Its CSS uses `position: fixed`, so the launcher remains in the bottom-right corner even when the visitor scrolls.

---

## 17. Digital Twin State

The chat interface is in `components/DigitalTwin.tsx`.

Its message type is:

```tsx
type Message = {
  role: "user" | "assistant";
  content: string;
};
```

The component stores:

```tsx
const [isOpen, setIsOpen] = useState(false);
const [messages, setMessages] = useState<Message[]>([welcome]);
const [input, setInput] = useState("");
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
```

These values mean:

- `isOpen`: Whether the chat panel is open.
- `messages`: The conversation shown to the visitor.
- `input`: The current textarea text.
- `isLoading`: Whether the program is waiting for OpenRouter.
- `error`: A friendly error message, if a request fails.

Whenever state changes, React renders the affected interface again.

---

## 18. References and Automatic Scrolling

The component creates references:

```tsx
const endRef = useRef<HTMLDivElement>(null);
const inputRef = useRef<HTMLTextAreaElement>(null);
```

A ref allows React code to access a real browser element.

When messages change, the chat scrolls to the end:

```tsx
useEffect(() => {
  endRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, isLoading]);
```

When the panel opens, the textarea receives keyboard focus:

```tsx
useEffect(() => {
  if (isOpen) {
    window.setTimeout(() => inputRef.current?.focus(), 250);
  }
}, [isOpen]);
```

The question mark in `inputRef.current?.focus()` is optional chaining. It calls `focus()` only if the element exists.

---

## 19. Sending a Question

The main chat function is conceptually:

```tsx
async function ask(question: string) {
  const content = question.trim();
  if (!content || isLoading) return;

  const nextMessages = [
    ...messages,
    { role: "user", content },
  ];

  setMessages(nextMessages);
  setIsLoading(true);

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: nextMessages }),
  });

  const data = await response.json();

  setMessages((current) => [
    ...current,
    { role: "assistant", content: data.message },
  ]);

  setIsLoading(false);
}
```

The real version also includes:

- Error handling.
- Input limits.
- Removal of the local welcome message.
- A safe loading reset using `finally`.

### Important syntax

`async` allows the function to wait for asynchronous operations.

`await` pauses that function until a Promise finishes:

```tsx
const response = await fetch("/api/chat");
```

The spread syntax copies existing messages:

```tsx
const nextMessages = [...messages, newMessage];
```

`JSON.stringify` converts JavaScript data into JSON text for the HTTP request.

---

## 20. Form and Keyboard Behavior

The chat uses a real form:

```tsx
<form onSubmit={submit}>
  <textarea />
  <button type="submit">Send</button>
</form>
```

This supports familiar browser and keyboard behavior.

The code sends on Enter while allowing Shift+Enter for a new line:

```tsx
function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    void ask(input);
  }
}
```

`preventDefault()` stops Enter from inserting a line break.

The send button is disabled when there is no useful input or a response is already loading:

```tsx
disabled={!input.trim() || isLoading}
```

This prevents empty messages and accidental duplicate requests.

---

## 21. Conditional Rendering

React can show an element only when a condition is true:

```tsx
{isLoading && <LoaderCircle />}
```

The starter questions appear only at the beginning:

```tsx
{messages.length === 1 && (
  <div className="twin__starters">
    {/* Suggested questions */}
  </div>
)}
```

Errors appear only when the `error` string contains text:

```tsx
{error && (
  <div className="twin__error">
    <span>{error}</span>
    <button>Retry</button>
  </div>
)}
```

This approach keeps the JSX closely connected to the state that controls it.

---

## 22. The Secure Chat API Route

The server endpoint is `app/api/chat/route.ts`.

In the App Router, exporting a function named after an HTTP method creates the route:

```tsx
export async function POST(request: Request) {
  // Handle POST /api/chat
}
```

The browser calls `/api/chat`, and the route calls OpenRouter.

The flow is:

```text
Visitor
   ↓
DigitalTwin.tsx
   ↓ POST /api/chat
Next.js API route
   ↓ private API key
OpenRouter
   ↓ AI answer
Next.js API route
   ↓ safe JSON
DigitalTwin.tsx
```

---

## 23. Career Context and AI Grounding

The API route contains a `CAREER_CONTEXT` string. It gives the model verified information from the profile:

```ts
const CAREER_CONTEXT = `
You are the Digital Twin of Muhammad Zubair.

Verified profile:
- Current Software Engineer at HIT Tech.
- Previously worked at SubscriptionFlow.
- Previously worked at ITB Vision.
- Specializes in Python, Odoo, Django, Flask, REST APIs, and ERP systems.
- Studied Computer Science at UMT.

Behavior:
- Never invent employers, dates, metrics, or technologies.
- If the profile does not support an answer, say so.
`.trim();
```

This is a **system prompt**. A system prompt defines the AI's role, known facts, and behavioral boundaries.

Grounding the model matters because a general AI model does not automatically know which facts belong to Muhammad. Without context, it might answer vaguely or invent details.

The instructions specifically tell it:

- Which facts are verified.
- How detailed answers should be.
- How to describe career fit.
- When to admit that information is unavailable.
- That it is an AI representative.

---

## 24. Validating Browser Input

Data sent by a browser cannot automatically be trusted. The route validates every message:

```ts
function isValidMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;

  const message = value as Record<string, unknown>;

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0 &&
    message.content.length <= 2000
  );
}
```

This checks:

- A message exists.
- It is an object.
- Its role is allowed.
- Its content is text.
- Its content is not empty.
- Its content is no longer than 2,000 characters.

The route also keeps only the latest ten messages:

```ts
const messages = body.messages.slice(-10);
```

This limits request size, cost, and conversation growth.

The latest message must come from the visitor:

```ts
messages[messages.length - 1].role !== "user"
```

Invalid requests receive HTTP status `400`, meaning “Bad Request.”

---

## 25. Reading the API Key

The route supports both likely environment variable spellings:

```ts
const apiKey =
  process.env.OPENROUTER_APIKEY ??
  process.env.OPENROUTER_API_KEY;
```

`??` is the nullish coalescing operator. It uses the value on the right when the value on the left is missing.

If neither exists:

```ts
return NextResponse.json(
  { error: "The Digital Twin is not configured yet." },
  { status: 503 },
);
```

The `503` status means “Service Unavailable.”

---

## 26. Calling OpenRouter

The server sends:

```ts
const response = await fetch(
  "https://openrouter.ai/api/v1/chat/completions",
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": request.headers.get("origin") ?? "http://localhost:3000",
      "X-OpenRouter-Title": "Muhammad Zubair - Digital Twin",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: CAREER_CONTEXT },
        ...messages,
      ],
      temperature: 0.35,
      max_tokens: 700,
    }),
    signal: AbortSignal.timeout(45_000),
  },
);
```

### Headers

`Authorization` proves that the application is allowed to use OpenRouter:

```text
Bearer private_api_key
```

`Content-Type` says the request body is JSON.

`HTTP-Referer` and `X-OpenRouter-Title` identify the application to OpenRouter.

### Request body

`model` selects the model.

`messages` includes:

1. The private career instructions.
2. The recent visitor conversation.

`temperature` controls variation. A lower value such as `0.35` encourages more consistent, factual answers.

`max_tokens` limits the maximum response size.

`AbortSignal.timeout(45_000)` stops the request after 45 seconds rather than leaving it open indefinitely.

---

## 27. Returning the AI Answer

OpenRouter returns a larger response object. The relevant answer is extracted:

```ts
const answer = data.choices?.[0]?.message?.content?.trim();
```

Optional chaining prevents an immediate crash if part of the expected structure is missing.

The route sends a small result back to the browser:

```ts
return NextResponse.json({ message: answer });
```

The browser never receives:

- The OpenRouter API key.
- Server environment variables.
- Internal error details.

The server logs technical errors but returns user-friendly text:

```ts
console.error("OpenRouter request failed:", response.status);

return NextResponse.json(
  { error: "The Digital Twin is temporarily unavailable." },
  { status: 502 },
);
```

---

## 28. Digital Twin Styling

The launcher is fixed to the viewport:

```css
.twin {
  position: fixed;
  right: 24px;
  bottom: 22px;
  z-index: 200;
}
```

The closed launcher looks like a compact capsule. The open panel is positioned over it:

```css
.twin__panel {
  position: absolute;
  right: 0;
  bottom: 0;
  width: min(410px, calc(100vw - 32px));
  height: min(650px, calc(100svh - 32px));
}
```

The panel is initially hidden:

```css
.twin__panel {
  opacity: 0;
  pointer-events: none;
  transform: translateY(18px) scale(0.97);
}
```

When the parent has `twin--open`, it becomes visible:

```css
.twin--open .twin__panel {
  opacity: 1;
  pointer-events: auto;
  transform: none;
}
```

`pointer-events: none` ensures an invisible panel cannot intercept clicks.

On mobile, the panel becomes an almost full-screen interface:

```css
@media (max-width: 650px) {
  .twin__panel {
    position: fixed;
    inset: 8px;
    width: auto;
    height: auto;
  }
}
```

---

## 29. Loading and Error States

A professional interface must show what is happening.

While waiting, the component adds an animated thinking state:

```tsx
{isLoading && (
  <div className="twin__thinking">
    <i />
    <i />
    <i />
    <span>Reviewing career context</span>
  </div>
)}
```

The three dots use delayed animations:

```css
.twin__thinking i {
  animation: twinDot 1.1s infinite ease-in-out;
}

.twin__thinking i:nth-child(2) {
  animation-delay: 0.15s;
}

.twin__thinking i:nth-child(3) {
  animation-delay: 0.3s;
}
```

If the request fails:

- A readable message appears.
- The visitor can retry.
- The conversation remains visible.
- The loading state is cleared in `finally`.

```tsx
try {
  // Request
} catch (requestError) {
  setError("I couldn’t answer that right now.");
} finally {
  setIsLoading(false);
}
```

`finally` runs whether the request succeeds or fails.

---

## 30. Accessibility Choices

The project includes several accessibility details:

### Descriptive labels

Icon-only buttons have labels:

```tsx
<button aria-label="Send question">
  <Send />
</button>
```

Without `aria-label`, a screen reader might only announce “button.”

### Live conversation updates

```tsx
<div className="twin__messages" aria-live="polite">
```

`aria-live="polite"` asks screen readers to announce new messages without abruptly interrupting current speech.

### Native elements

The interface uses real:

- Buttons for actions.
- Links for navigation.
- Forms for submission.
- Textareas for typed messages.

Native elements include built-in keyboard and accessibility behavior.

### Focus

The chat textarea is focused when the panel opens, allowing the visitor to type immediately.

### Motion preferences

Animations are effectively disabled when the visitor requests reduced motion.

---

## 31. How to Change the Content

### Change a career entry

Edit the `experience` array in `app/page.tsx`:

```tsx
{
  period: "2025 — NOW",
  company: "HIT Tech.",
  role: "Software Engineer",
  summary: "Your revised summary",
  achievements: [
    "First achievement",
    "Second achievement",
  ],
  tags: ["Python", "Odoo"],
}
```

### Add a new skill

Find the core stack array:

```tsx
["Python", "Odoo", "Django", "Flask"]
```

Add another string:

```tsx
["Python", "Odoo", "Django", "Flask", "Docker"]
```

Only add skills that accurately represent the profile.

### Change a color

Edit a variable in `app/globals.css`:

```css
:root {
  --acid: #c7ff25;
}
```

Every use of `var(--acid)` will update.

### Add a portfolio link

When case studies are ready, replace the portfolio email link with the real URL:

```tsx
<a href="https://your-portfolio-url.com">
  View selected work
</a>
```

### Update the Digital Twin's knowledge

Edit `CAREER_CONTEXT` in `app/api/chat/route.ts`.

The visible page and AI context are separate. When career information changes, update both so they stay consistent.

---

## 32. How to Add Another Page

Next.js creates routes from folders.

To create `/portfolio`, add:

```text
app/
└── portfolio/
    └── page.tsx
```

Then write:

```tsx
export default function PortfolioPage() {
  return (
    <main>
      <h1>Selected Work</h1>
    </main>
  );
}
```

Next.js automatically serves it at:

```text
http://localhost:3000/portfolio
```

No separate router configuration is required.

---

## 33. Testing Checklist

After making changes, check the following.

### Desktop

- Navigation remains visible.
- Hero content fits without overlapping.
- Section links scroll to the correct places.
- Expertise hover states work.
- Email and LinkedIn links open correctly.
- Chat opens, sends, receives, minimizes, and resets.

### Mobile

- The menu button opens and closes the navigation.
- The page does not scroll behind the open menu.
- Text is readable without horizontal scrolling.
- Buttons are large enough to tap.
- The Digital Twin fills the available screen.
- The keyboard does not hide important chat controls.

### Failure behavior

- An empty chat message cannot be submitted.
- Multiple messages cannot be sent while loading.
- A failed request displays an error.
- The API key is absent from browser developer tools.

### Automated checks

```bash
npm run lint
npm run build
```

Both commands should complete without errors.

---

## 34. Five Suggestions for Future Improvement

1. **Split the main page into smaller components.**  
   `app/page.tsx` currently contains navigation, content data, and every page section. Extracting components such as `Hero`, `About`, `CareerTimeline`, `Expertise`, and `Contact` would make the code easier for beginners to navigate, easier to test, and safer to update.

2. **Stream Digital Twin responses.**  
   The current chat waits for the full OpenRouter answer before displaying it. Streaming the answer token by token would make longer responses feel faster and more conversational. This would require a streaming API response and incremental updates in `DigitalTwin.tsx`.

3. **Add rate limiting and abuse protection.**  
   Input length and conversation size are limited, but a public deployment should also limit how frequently an IP address or session can call the AI endpoint. A service such as Upstash Redis could store request counts and help control cost and automated abuse.

4. **Move career content into one shared source.**  
   Career facts currently exist in both `app/page.tsx` and the API route's system prompt. A shared typed data file could generate both the visible timeline and Digital Twin context, preventing the two versions from becoming inconsistent after future updates.

5. **Add automated browser and accessibility tests.**  
   The project passes linting and production compilation, but Playwright tests could verify navigation, mobile behavior, chat interactions, and links in a real browser. An accessibility tool such as Axe could automatically detect contrast, labeling, focus, and semantic issues during development.

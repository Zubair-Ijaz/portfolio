"use client";

import {
  ArrowDown,
  ArrowUpRight,
  Blocks,
  Braces,
  Check,
  ChevronRight,
  Code2,
  Mail,
  MapPin,
  Menu,
  Server,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import DigitalTwin from "@/components/DigitalTwin";

const experience = [
  {
    period: "2025 — NOW",
    company: "HIT Tech.",
    role: "Software Engineer",
    summary:
      "Engineering business-critical Odoo systems, from bespoke modules and customer portals to high-availability server environments.",
    achievements: [
      "Owns end-to-end delivery across Inventory, Sales, Accounting, CRM, HR and POS",
      "Leads version migrations with a focus on data integrity and minimal downtime",
      "Builds responsive OWL experiences and extends Odoo Website & Theme Prime",
    ],
    tags: ["Python", "Odoo 18", "OWL", "PostgreSQL"],
  },
  {
    period: "2022 — 2024",
    company: "SubscriptionFlow",
    role: "Software Engineer",
    summary:
      "Connected complex subscription operations through custom ERP workflows and a broad ecosystem of third-party integrations.",
    achievements: [
      "Integrated QuickBooks, NetSuite, HubSpot, Slack, Zendesk and DocuSign",
      "Reduced manual operations through custom scripting and workflow automation",
      "Delivered technical documentation, test coverage and deployment tooling",
    ],
    tags: ["REST APIs", "Integrations", "Automation", "ERP"],
  },
  {
    period: "2021 — 2022",
    company: "ITB Vision",
    role: "Python Developer",
    summary:
      "Built and modernized Python web applications with real-time data, maintainable APIs and reliable reporting.",
    achievements: [
      "Developed Django applications with real-time REST integrations",
      "Improved performance and maintainability across legacy Python systems",
      "Created custom Odoo reports and business modules",
    ],
    tags: ["Django", "Python", "REST", "Odoo"],
  },
];

const expertise = [
  {
    icon: Blocks,
    number: "01",
    title: "Enterprise Systems",
    copy: "Custom ERP architecture that maps cleanly to real operations—from finance and inventory to CRM and HR.",
  },
  {
    icon: Braces,
    number: "02",
    title: "Backend Engineering",
    copy: "Maintainable Python services, business logic and APIs designed for performance, scale and clarity.",
  },
  {
    icon: Workflow,
    number: "03",
    title: "Smart Integrations",
    copy: "Reliable connections between platforms that automate work, preserve data integrity and remove friction.",
  },
  {
    icon: Server,
    number: "04",
    title: "Production Reliability",
    copy: "Deployments, migrations, backups and performance tuning that keep critical systems available.",
  },
];

const stats = [
  ["4+", "Years building"],
  ["10+", "Platform integrations"],
  ["v15→v18", "Odoo migrations"],
  ["360°", "Product ownership"],
];

function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <a className="logo" href="#top" aria-label="Muhammad Zubair, home">
        MZ<span>.</span>
      </a>
      <nav className={`nav__links ${open ? "is-open" : ""}`} aria-label="Main navigation">
        <a href="#about" onClick={close}>About</a>
        <a href="#journey" onClick={close}>Journey</a>
        <a href="#expertise" onClick={close}>Expertise</a>
        <a href="#portfolio" onClick={close}>Portfolio</a>
        <a className="nav__contact" href="#contact" onClick={close}>
          Let&apos;s talk <ArrowUpRight size={16} />
        </a>
      </nav>
      <button
        className="nav__toggle"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}

export default function Home() {
  return (
    <main id="top">
      <Navigation />

      <section className="hero">
        <div className="hero__grid" aria-hidden="true" />
        <div className="orb orb--one" aria-hidden="true" />
        <div className="orb orb--two" aria-hidden="true" />
        <div className="container hero__inner">
          <div className="hero__eyebrow reveal">
            <span className="status-dot" />
            Available for ambitious projects
          </div>
          <h1 className="hero__title reveal reveal--delay-1">
            Engineering systems
            <br />
            that <span>move business</span>
            <br />
            forward.
          </h1>
          <div className="hero__bottom reveal reveal--delay-2">
            <p>
              I&apos;m Muhammad Zubair, a software engineer turning complex
              enterprise problems into resilient, scalable products.
            </p>
            <div className="hero__actions">
              <a className="button button--primary" href="#journey">
                Explore my work <ArrowDown size={18} />
              </a>
              <a className="button button--ghost" href="mailto:zubairajaz789@gmail.com">
                Get in touch
              </a>
            </div>
          </div>
        </div>
        <div className="hero__rail" aria-label="Professional focus">
          <span>PYTHON</span><i />
          <span>ODOO</span><i />
          <span>FULL STACK</span><i />
          <span>ENTERPRISE</span>
        </div>
      </section>

      <section className="section about" id="about">
        <div className="container">
          <div className="section-label"><span>01</span> About</div>
          <div className="about__grid">
            <h2>
              I make complexity
              <br />
              feel <em>simple.</em>
            </h2>
            <div className="about__copy">
              <p className="lead">
                My work sits at the intersection of deep technical craft and
                real business impact.
              </p>
              <p>
                Based in Lahore, I specialize in Python, Odoo and full-stack
                development. I&apos;ve spent the last four years building ERP
                modules, modern web applications and integrations that help
                teams work faster and make better decisions.
              </p>
              <p>
                I care about the details—from a clean data model to the final
                interaction—and I&apos;m most at home solving the problems
                others call too complicated.
              </p>
            </div>
          </div>
          <div className="stats">
            {stats.map(([value, label]) => (
              <div className="stat" key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section journey" id="journey">
        <div className="container">
          <div className="section-label section-label--light"><span>02</span> Career journey</div>
          <div className="section-heading">
            <h2>Built in production.</h2>
            <p>A career shaped by real systems, real users and measurable outcomes.</p>
          </div>
          <div className="timeline">
            {experience.map((job, index) => (
              <article className="job" key={job.company}>
                <div className="job__index">0{index + 1}</div>
                <div className="job__meta">
                  <span>{job.period}</span>
                  <h3>{job.company}</h3>
                  <p>{job.role}</p>
                </div>
                <div className="job__detail">
                  <p className="job__summary">{job.summary}</p>
                  <ul>
                    {job.achievements.map((item) => (
                      <li key={item}><Check size={15} />{item}</li>
                    ))}
                  </ul>
                  <div className="tags">
                    {job.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="education">
            <div>
              <span>EDUCATION</span>
              <h3>BS Computer Science</h3>
            </div>
            <div>
              <p>University of Management &amp; Technology</p>
              <span>2017 — 2021 · Lahore</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section expertise" id="expertise">
        <div className="container">
          <div className="section-label"><span>03</span> Expertise</div>
          <div className="section-heading section-heading--dark">
            <h2>Technology with intent.</h2>
            <p>Not just code that works. Systems built to endure, adapt and create leverage.</p>
          </div>
          <div className="expertise__grid">
            {expertise.map((item) => {
              const Icon = item.icon;
              return (
                <article className="expertise-card" key={item.title}>
                  <span className="expertise-card__number">{item.number}</span>
                  <Icon className="expertise-card__icon" strokeWidth={1.4} />
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                  <ChevronRight className="expertise-card__arrow" />
                </article>
              );
            })}
          </div>
          <div className="stack">
            <span>CORE STACK</span>
            <div className="stack__items">
              {["Python", "Odoo", "Django", "Flask", "PostgreSQL", "Java", "JavaScript", "XML / QWeb", "OWL", "REST APIs"].map(
                (item) => <span key={item}>{item}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="portfolio" id="portfolio">
        <div className="portfolio__noise" aria-hidden="true" />
        <div className="container portfolio__inner">
          <div className="portfolio__mark"><Sparkles /></div>
          <span className="portfolio__eyebrow">SELECTED WORK</span>
          <h2>Case studies are<br />on the way.</h2>
          <p>
            I&apos;m documenting the systems, integrations and products I&apos;ve
            shipped. A deeper look at the thinking behind the work is coming soon.
          </p>
          <a className="button button--outline" href="mailto:zubairajaz789@gmail.com?subject=Portfolio enquiry">
            Request a private walkthrough <ArrowUpRight size={18} />
          </a>
          <div className="portfolio__ticker" aria-hidden="true">
            <span>CRAFT</span><i>✦</i><span>SYSTEMS</span><i>✦</i><span>IMPACT</span><i>✦</i>
          </div>
        </div>
      </section>

      <section className="contact" id="contact">
        <div className="container">
          <div className="contact__top">
            <div>
              <span className="contact__eyebrow">HAVE A COMPLEX PROBLEM?</span>
              <h2>Let&apos;s build<br />what&apos;s next.</h2>
            </div>
            <a className="contact__circle" href="mailto:zubairajaz789@gmail.com" aria-label="Email Muhammad Zubair">
              <ArrowUpRight />
              <span>START A<br />CONVERSATION</span>
            </a>
          </div>
          <div className="contact__details">
            <a href="mailto:zubairajaz789@gmail.com">
              <Mail size={18} /> zubairajaz789@gmail.com
            </a>
            <span><MapPin size={18} /> Lahore, Pakistan</span>
            <div className="socials">
              <a href="https://www.linkedin.com/in/zubair-ijaz" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <strong>in</strong>
              </a>
              <a href="#" aria-label="GitHub profile coming soon" className="is-disabled">
                <Code2 size={19} />
              </a>
            </div>
          </div>
          <footer>
            <a className="logo logo--footer" href="#top">MZ<span>.</span></a>
            <p>© {new Date().getFullYear()} Muhammad Zubair. Built with purpose.</p>
            <a href="#top">Back to top <ArrowDown className="arrow-up" size={16} /></a>
          </footer>
        </div>
      </section>
      <DigitalTwin />
    </main>
  );
}

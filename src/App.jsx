import { useEffect, useRef, useState } from "react";
import HeroStack from "./components/stack/HeroStack";
import {
  person,
  sections,
  personal,
  clientWork,
  tools,
  about,
  contact,
} from "./content";
import StickyNote from "./components/StickyNote";
import Wand from "./components/Wand";
import EcgTrace from "./components/EcgTrace";
import FlowDiagram from "./components/FlowDiagram";
import CountUp from "./components/CountUp";
import Spine from "./components/Spine";
import Lightbox from "./components/Lightbox";
import { prefersReducedMotion } from "./lib/motion";

const asset = (p) => import.meta.env.BASE_URL + p;

function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!("IntersectionObserver" in window) || !els.length) return;
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const current = ids.find((id) => seen.get(id));
        setActive(current ?? null);
      },
      // a section counts as current while it crosses a band near the top of the screen
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const SECTION_IDS = sections.map((s) => s.id);

/* Section headings fade and rise 12px once as they come into view. Only headings below the first
   screen are hidden, and only once this script runs, so nothing is ever stuck invisible. */
function useReveal() {
  useEffect(() => {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const els = [...document.querySelectorAll(".reveal")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    els.forEach((el) => el.classList.add("is-hidden"));
    // fires a little before a heading reaches the viewport, so it is already showing when it arrives
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.remove("is-hidden");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px 25% 0px" },
    );
    els.forEach((el) => io.observe(el));
    // a jump from the nav or any in-page link shows every heading at once, with no fade
    const showAll = () => {
      io.disconnect();
      els.forEach((el) => {
        el.classList.add("no-fade");
        el.classList.remove("is-hidden");
      });
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", showAll);
    };
    const onClick = (e) => {
      if (e.target.closest?.('a[href^="#"]')) showAll();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", showAll);
    return () => {
      showAll();
      els.forEach((el) => el.classList.remove("no-fade"));
    };
  }, []);
}

const SpineDot = () => (
  <span className="spine-dot" data-spine-dot aria-hidden="true" />
);

function Nav() {
  const active = useActiveSection(SECTION_IDS);
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="wordmark" href="#top">
          {person.name}
        </a>
        <nav aria-label="Sections">
          <ul className="nav-list">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                >
                  <span className="nav-long">{s.label}</span>
                  <span className="nav-short">{s.short}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          className="button button--small topbar-resume"
          href={asset(person.resume)}
          download
        >
          Résumé
        </a>
      </div>
    </header>
  );
}

function Links({ email = true }) {
  return (
    <div className="link-row">
      <a className="resume-button" href={asset(person.resume)} download>
        <span className="resume-label">Download résumé</span>
        <span className="resume-meta">
          PDF
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M8 2v8M4.5 6.5 8 10l3.5-3.5M3 13.5h10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="square"
            />
          </svg>
        </span>
      </a>
      {email && (
        <a className="button" href={`mailto:${person.email}`}>
          Email me
        </a>
      )}
      <a
        className="text-link"
        href={person.links.linkedin}
        target="_blank"
        rel="noreferrer"
      >
        LinkedIn
      </a>
      <a
        className="text-link"
        href={person.links.github}
        target="_blank"
        rel="noreferrer"
      >
        GitHub
      </a>
    </div>
  );
}

function SectionHead({ index, label, title, intro }) {
  return (
    <div className="section-head">
      <SpineDot />
      <div className="reveal">
        <p className="section-label">
          {index}. {label}
        </p>
        <h2>{title}</h2>
        {intro && <p className="section-intro">{intro}</p>}
      </div>
    </div>
  );
}

function Stack({ items }) {
  return (
    <ul className="stack" aria-label="Built with">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

function Project({ data, demo, id }) {
  return (
    <article className="project" id={id}>
      <div className="project-text">
        <h3>{data.name}</h3>
        <p className="project-what">{data.what}</p>
        {data.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <Stack items={data.stack} />
      </div>
      <div className="project-demo">{demo}</div>
    </article>
  );
}

function Case({ c }) {
  return (
    <article className="case" id={`case-${c.flow}`}>
      <div className="case-lead">
        <p className="case-kind">{c.kind}</p>
        <h3>{c.client}</h3>
        <p className="case-context">{c.context}</p>
        {c.results.length > 0 && (
          <dl className="results">
            {c.results.map((r) => (
              <div key={r.label}>
                <dt>
                  <CountUp figure={r.figure} />
                </dt>
                <dd>{r.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="case-work">
        <FlowDiagram type={c.flow} />
        {c.groups.map((g) => (
          <div key={g.label}>
            <h4>{g.label}</h4>
            <ul>
              {g.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}

function Tool({ t, onZoom }) {
  return (
    <article className={`tool${t.shot ? " has-shot" : ""}`}>
      {t.shot && (
        <figure className="shot">
          <a
            href={asset(t.shot.src)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open the ${t.name} screenshot full size`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
                return;
              e.preventDefault();
              onZoom({ ...t.shot, url: asset(t.shot.src) });
            }}
          >
            <img
              src={asset(t.shot.src)}
              width={t.shot.w}
              height={t.shot.h}
              alt={t.shot.alt}
              loading="lazy"
              decoding="async"
            />
            <span className="shot-hint" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="14" height="14">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.4 10.4 14 14M7 5v4M5 7h4" />
              </svg>
              <span className="shot-hint-click">Click to enlarge</span>
              <span className="shot-hint-tap">Tap to enlarge</span>
            </span>
          </a>
        </figure>
      )}
      <div className="tool-text">
        <h3>{t.name}</h3>
        <p className="project-what">{t.what}</p>
        <p>{t.body}</p>
        <Stack items={t.stack} />
      </div>
    </article>
  );
}

export default function App() {
  const { fluentNotes, alohomora, ecg } = personal;
  const lightbox = useRef(null);
  useReveal();
  return (
    <>
      <a className="skip-link" href="#personal">
        Skip to the work
      </a>
      <Nav />
      <main id="top">
        <Spine />
        <section className="hero wrap" aria-labelledby="headline">
          <div className="hero-copy">
            <h1 id="headline">
              {person.headline[0]}
              <br />
              {person.headline[1].replace(/\.$/, "")}
              <span className="stop" aria-hidden="true" />
              <span className="visually-hidden">.</span>
            </h1>
            <p className="hero-intro">{person.intro}</p>
            <Links />
          </div>
          <HeroStack />
        </section>

        <section
          id="personal"
          className="section wrap"
          aria-labelledby="h-personal"
        >
          <SectionHead
            index={1}
            label="Personal projects"
            title={<span id="h-personal">{personal.title}</span>}
          />
          <Project
            id="fluent-notes"
            data={fluentNotes}
            demo={<StickyNote downloadHref={person.links.fluentNotes} />}
          />
          <Project
            id="alohomora"
            data={alohomora}
            demo={<Wand features={alohomora.features} />}
          />
          <article className="project project--wide" id="ecg">
            <div className="project-text">
              <h3>{ecg.name}</h3>
              <p className="project-what">{ecg.what}</p>
              {ecg.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <EcgTrace />
            <ul className="papers">
              {ecg.papers.map((p) => (
                <li key={p.href}>
                  <a href={p.href} target="_blank" rel="noreferrer">
                    {p.title}
                  </a>
                  <span>Published in {p.venue}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section
          id="client-work"
          className="section section--blue"
          aria-labelledby="h-client"
        >
          <div className="wrap">
            <SectionHead
              index={2}
              label="Client work at Dassault Systèmes"
              title={<span id="h-client">{clientWork.title}</span>}
              intro={clientWork.intro}
            />
            <div className="cases">
              {clientWork.cases.map((c) => (
                <Case key={c.client} c={c} />
              ))}
            </div>
            <div className="lessons">
              <h3>{clientWork.lessons.title}</h3>
              <ul>
                {clientWork.lessons.items.map((l) => (
                  <li key={l.name}>
                    <h4>{l.name}</h4>
                    <p>{l.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="tools" className="section wrap" aria-labelledby="h-tools">
          <SectionHead
            index={3}
            label="Tools I built at Dassault Systèmes"
            title={<span id="h-tools">{tools.title}</span>}
            intro={tools.intro}
          />
          <div className="tools">
            {tools.items.map((t) => (
              <Tool
                key={t.id}
                t={t}
                onZoom={(s) => lightbox.current?.open(s)}
              />
            ))}
          </div>
        </section>

        <section className="section wrap about" aria-labelledby="h-about">
          <div className="section-head">
            <SpineDot />
            <h2 id="h-about" className="about-title reveal">
              Background
            </h2>
          </div>
          <div className="about-grid">
            <ol className="timeline" aria-label="Timeline, oldest first">
              {about.timeline.map((t) => (
                <li key={t.what}>
                  <span className="tl-dot" data-spine-dot aria-hidden="true" />
                  <span className="tl-when">{t.when}</span>
                  <span className="tl-what">{t.what}</span>
                  {t.note && <span className="tl-note">{t.note}</span>}
                </li>
              ))}
            </ol>
            <div className="about-stack">
              <h3>What I work with</h3>
              <dl className="skills">
                {about.stack.map((s) => (
                  <div key={s.group}>
                    <dt>{s.group}</dt>
                    <dd>{s.items}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="contact wrap" aria-labelledby="h-contact">
          <h2 id="h-contact" className="reveal">
            {contact.title}
          </h2>
          <p className="hero-intro">{contact.body}</p>
          <p className="contact-email">
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </p>
          <Links email={false} />
        </section>
      </main>
      <footer className="footer wrap">
        <p>Sanah Naik, Pune. Built with React and Vite.</p>
      </footer>
      <Lightbox ref={lightbox} />
    </>
  );
}

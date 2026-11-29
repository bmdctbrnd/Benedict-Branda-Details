"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import resumeData from "@/data/resume.json";
import {
  CareerOverview,
  ContactSection,
  EducationSection,
  SkillGroups,
} from "@/components/PortfolioSections";
import type { Resume } from "@/types/resume";

const resume: Resume = resumeData;
const experienceStart = 2;
const educationIndex = experienceStart + 1;
const contactIndex = educationIndex + 1;
const slideCount = contactIndex + 1;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const motivationalQuotes = [
  "Make quality a habit, not a checkpoint.",
  "Every reliable release begins with thoughtful testing.",
  "Small improvements build resilient software.",
  "Code with confidence. Ship with care.",
  "Curiosity turns bugs into better systems.",
  "Consistency compounds into excellence.",
];

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getServerMotionPreference() {
  return false;
}

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [transitionDirection, setTransitionDirection] = useState<
    "next" | "previous"
  >("next");
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    getServerMotionPreference,
  );

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setTransitionDirection("next");
      setActiveSlide((current) => (current + 1) % slideCount);
      setQuoteIndex(Math.floor(Math.random() * motivationalQuotes.length));
    }, 15000);

    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReducedMotion]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        setTransitionDirection("next");
        setActiveSlide((current) => (current + 1) % slideCount);
        setQuoteIndex(Math.floor(Math.random() * motivationalQuotes.length));
      } else if (event.key === "ArrowLeft") {
        setTransitionDirection("previous");
        setActiveSlide((current) => (current - 1 + slideCount) % slideCount);
        setQuoteIndex(Math.floor(Math.random() * motivationalQuotes.length));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const showSlide = (index: number) => {
    if (index === activeSlide) return;
    setTransitionDirection(index > activeSlide ? "next" : "previous");
    setActiveSlide(index);
    setQuoteIndex(Math.floor(Math.random() * motivationalQuotes.length));
  };
  const moveToPreviousSlide = () => {
    setTransitionDirection("previous");
    setActiveSlide((current) => (current - 1 + slideCount) % slideCount);
    setQuoteIndex(Math.floor(Math.random() * motivationalQuotes.length));
  };
  const moveToNextSlide = () => {
    setTransitionDirection("next");
    setActiveSlide((current) => (current + 1) % slideCount);
    setQuoteIndex(Math.floor(Math.random() * motivationalQuotes.length));
  };
  const transitionClass =
    transitionDirection === "next" ? "slide-enter-next" : "slide-enter-previous";

  return (
    <div
      className="presentation-shell"
      data-theme={isDarkMode ? "dark" : "light"}
    >
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Portfolio home">
          <span className="wordmark-mark" aria-hidden="true">
            BB
          </span>
          <span>{resume.name} / SDET</span>
        </a>
        <nav className="main-nav" aria-label="Presentation sections">
          <button
            type="button"
            aria-current={activeSlide === 0 ? "page" : undefined}
            onClick={() => showSlide(0)}
          >
            Overview
          </button>
          <button
            type="button"
            aria-current={activeSlide === 1 ? "page" : undefined}
            onClick={() => showSlide(1)}
          >
            Skills
          </button>
          <button
            type="button"
            aria-current={activeSlide === experienceStart ? "page" : undefined}
            onClick={() => showSlide(experienceStart)}
          >
            Experience
          </button>
          <button
            type="button"
            aria-current={activeSlide === educationIndex ? "page" : undefined}
            onClick={() => showSlide(educationIndex)}
          >
            Education
          </button>
          <button
            type="button"
            aria-current={activeSlide === contactIndex ? "page" : undefined}
            onClick={() => showSlide(contactIndex)}
          >
            Contact
          </button>
          <a
            className="download-cv"
            href="/Benedict-Ian-D-Branda-CV.pdf"
            download
            aria-label="Download Benedict Ian D. Branda's CV as a PDF"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
            </svg>
            <span>Download CV</span>
          </a>
        </nav>
      </header>

      <main className="presentation-stage" id="top" aria-live="polite">
        <aside className="page-quote" aria-label="Motivational quote">
          <span className="page-quote-mark" aria-hidden="true">
            “
          </span>
          <p>{motivationalQuotes[quoteIndex]}</p>
        </aside>

        {activeSlide === 0 ? (
          <section
            className={`presentation-slide hero ${transitionClass}`}
            aria-labelledby="page-title"
          >
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Software Development Engineer in Test
              </p>
              <div className="hero-heading-row">
                <Image
                  className="hero-profile-picture"
                  src={resume.profileImage}
                  alt={resume.name}
                  width={600}
                  height={600}
                  sizes="(max-width: 680px) 80px, (max-width: 900px) 120px, 160px"
                  preload
                />
                <h1 id="page-title">
                  Quality engineered
                  <br />
                  <span>for what’s next.</span>
                </h1>
              </div>
              <p className="hero-summary">
                Hi! My name is{" "}
                <strong className="summary-name">{resume.name}</strong>.{" "}
                {resume.summary}
              </p>
              <button
                className="button button-dark"
                type="button"
                onClick={() => showSlide(experienceStart)}
              >
                Explore experience <span aria-hidden="true">↘</span>
              </button>
            </div>

            <aside className="focus-panel" aria-label="Quality engineering focus">
              <div className="focus-panel-top">
                <span className="panel-label">Quality engineering</span>
                <span className="panel-mark" aria-hidden="true">
                  &lt;/&gt;
                </span>
              </div>
              <p className="focus-panel-heading">
                Built around the way
                <br />
                software ships.
              </p>
              <div className="focus-line">
                <span className="focus-number">01</span>
                <span>Web &amp; API automation</span>
              </div>
              <div className="focus-line">
                <span className="focus-number">02</span>
                <span>Reusable test frameworks</span>
              </div>
              <div className="focus-line">
                <span className="focus-number">03</span>
                <span>CI/CD quality workflows</span>
              </div>
              <div className="focus-line">
                <span className="focus-number">04</span>
                <span>AI-assisted QA</span>
              </div>
            </aside>
            <div className="hero-caption" aria-hidden="true">
              <span>Automation</span>
              <span className="caption-rule" />
              <span>Confidence</span>
              <span className="caption-rule" />
              <span>Delivery</span>
            </div>
          </section>
        ) : null}

        {activeSlide === 1 ? (
          <section
            className={`presentation-slide content-section skills-section ${transitionClass}`}
          >
            <div className="section-heading">
              <div>
                <p className="section-kicker">01 / Technical toolkit</p>
                <h2>Engineering quality, end to end.</h2>
              </div>
              <p className="section-intro">
                A focused set of tools and practices across test automation,
                integration, and reporting.
              </p>
            </div>
            <SkillGroups groups={resume.skills} />
          </section>
        ) : null}

        {activeSlide === experienceStart ? (
          <section
            className={`presentation-slide content-section experience-section ${transitionClass}`}
          >
            <div className="section-heading">
              <div>
                <p className="section-kicker">02 / Career history</p>
                <h2>Experience in practice.</h2>
              </div>
              <p className="section-intro">
                Roles are shown from most recent to earliest. Scroll to read
                every responsibility.
              </p>
            </div>
            <CareerOverview roles={resume.experience} />
          </section>
        ) : null}

        {activeSlide === educationIndex ? (
          <section
            className={`presentation-slide content-section education-section ${transitionClass}`}
          >
            <div className="section-heading">
              <div>
                <p className="section-kicker">03 / Education</p>
                <h2>Academic foundation.</h2>
              </div>
            </div>
            <EducationSection education={resume.education} />
          </section>
        ) : null}

        {activeSlide === contactIndex ? (
          <section className={`presentation-slide contact-wrap ${transitionClass}`}>
            <ContactSection note={resume.contactNote} contact={resume.contact} />
          </section>
        ) : null}
      </main>

      <footer className="presentation-controls" aria-label="Slide controls">
        <div className="slide-indicators" aria-label="Choose a slide">
          {Array.from({ length: slideCount }, (_, index) => (
            <button
              className={`slide-indicator${activeSlide === index ? " is-active" : ""}`}
              key={index}
              type="button"
              onClick={() => showSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={activeSlide === index ? "step" : undefined}
            />
          ))}
        </div>
        <span className="slide-counter" aria-hidden="true">
          {String(activeSlide + 1).padStart(2, "0")} /{" "}
          {String(slideCount).padStart(2, "0")}
        </span>
        <div className="slide-actions">
          <button
            className="slide-action"
            type="button"
            onClick={moveToPreviousSlide}
            aria-label="Previous slide"
          >
            ←
          </button>
          <button
            className="slide-action autoplay-toggle"
            type="button"
            onClick={() => setIsPlaying((playing) => !playing)}
            aria-label={isPlaying ? "Pause automatic slides" : "Play automatic slides"}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            className="slide-action"
            type="button"
            onClick={moveToNextSlide}
            aria-label="Next slide"
          >
            →
          </button>
          <button
            className="slide-action theme-toggle"
            type="button"
            onClick={() => setIsDarkMode((darkMode) => !darkMode)}
            aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDarkMode}
            title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDarkMode ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" />
              </svg>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}

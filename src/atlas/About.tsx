import { CareerLandscape } from "./ChapterArt";
import { useState } from "react";
import { career, careerStudyUrl } from "./data";
import { PageHeading, Arrow } from "./Shared";
import { Experience } from "./InvestmentIntro";
import Contact from "./Contact";

export default function About() {
  const [chapter, setChapter] = useState(4);
  const item = career[chapter];
  return (
    <div className="a-shell editorial-about">
      <PageHeading
        label="ABOUT / JOSH GUTIERREZ"
        title="Investment strategy"
        accent="& institutional client solutions"
        description="At Prime Buchholz, I tested how portfolios would have fared in a crisis. At Wellington and Loomis Sayles, I explained what drove bond returns. At AEW, I checked the figures behind real estate fund reports. Those questions about risk, performance and valuation came together when I researched real estate stocks for Northeastern’s student-managed 360 Huntington Fund."
      />
      <Experience full />
      <section className="a-section">
        <div className="a-section-head">
          <div>
            <p className="a-eyebrow">CAREER CHAPTERS</p>
            <h2>
              From a portfolio to
              <br />
              <em>a single stock.</em>
            </h2>
          </div>
          <p>
            Choose a chapter to see how that experience connects to my independent and student research. These projects are separate from my work for employers.
          </p>
        </div>
        <div
          className="a-timeline-controls"
          role="group"
          aria-label="Career chapters"
        >
          {career.map((c, i) => (
            <button
              key={c.label}
              aria-pressed={chapter === i}
              onClick={() => setChapter(i)}
            >
              <span>{c.period}</span>
              <strong>{c.label}</strong>
            </button>
          ))}
        </div>
        <CareerLandscape chapter={chapter} />
        <article className="a-career-chapter" key={chapter} aria-live="polite">
          <div>
            <span className="a-eyebrow">
              CHAPTER 0{chapter + 1} / {item.period}
            </span>
            <h3>{item.institution}</h3>
            <p className="a-career-role">{item.role}</p>
            <p>{item.text}</p>
          </div>
          <aside role="note">
            <span className="a-eyebrow">A QUESTION THAT CONNECTS</span>
            <h4>{item.question}</h4>
            <a href={careerStudyUrl(item.related)}>
              Explore the related study <Arrow />
            </a>
          </aside>
        </article>
      </section>
      <section className="a-education">
        <div>
          <p className="a-eyebrow">EDUCATION</p>
          <h2>
            Economics, finance
            <br />
            <em>& student leadership.</em>
          </h2>
        </div>
        <div>
          <article>
            <span>2026 / NORTHEASTERN UNIVERSITY</span>
            <h3>MBA + MS in Finance</h3>
            <p>
              D’Amore-McKim School of Business
              <br />
              Head of Equity Research, student-managed 360 Huntington Fund (Jan–May 2026)
              <br />
              President, Options Club
              <br />
              President, Commodities Club
            </p>
          </article>
          <article>
            <span>2019 / HAMILTON COLLEGE</span>
            <h3>BA in Economics</h3>
            <p>Foundations in economic reasoning and analysis.</p>
          </article>
        </div>
      </section>
      <p className="work-origin">The projects on this site are independent or student research. I chose the questions, directed the work and interpreted the results. They are separate from my professional responsibilities. <a href="/methods/" className="a-text-link">Methods and evidence <Arrow /></a></p>
      <Contact />
    </div>
  );
}

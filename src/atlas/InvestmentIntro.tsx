import { useState } from "react";
import { scenarios } from "../content";
import ResumeLink from "./ResumeLink";
import { Arrow } from "./Shared";

// Use the very same historical methods as the Decision Lab. TE is stored in
// percent, cost in basis points; only the latter is a dollar expense.
const minimum = scenarios.find(s => s.id === "risk")!;
const lower = scenarios.find(s => s.id === "turnover")!;
const savings = Math.round((minimum.cost - lower.cost) * 1_000_000 / 10_000);
const addedRisk = Math.round((lower.te - minimum.te) * 100);
const turnoverCut = Math.round((1 - lower.turnover / minimum.turnover) * 100);

export function ClientNote() {
  const [compare, setCompare] = useState(false);
  return (
    <article className="client-note" aria-labelledby="note-heading">
      <div className="note-meta"><span>Sample client brief</span><span>2014–2025</span></div>
      <h2 id="note-heading">If we exclude gold, should we also trade less?</h2>
      <div className="note-switch" role="group" aria-label="View the portfolio comparison">
        <button type="button" aria-pressed={!compare} aria-controls="note-body" onClick={() => setCompare(false)}>Client view</button>
        <button type="button" aria-pressed={compare} aria-controls="note-body" onClick={() => setCompare(true)}>Analyst view</button>
      </div>
      <div id="note-body" aria-live="polite" aria-atomic="true">
        {compare ? (
          <table className="note-table">
            <caption className="a-contact-sr">Historical ETF portfolios excluding gold. Annual figures.</caption>
            <thead><tr><th scope="col">Annual figures</th><th scope="col">Minimum tracking error</th><th scope="col">Lower turnover</th></tr></thead>
            <tbody>
              <tr><th scope="row">One-way turnover</th>{[minimum, lower].map(s => <td key={s.id}>{s.turnover.toFixed(2)}%</td>)}</tr>
              <tr><th scope="row">Gross tracking error</th>{[minimum, lower].map(s => <td key={s.id}>{s.te.toFixed(2)}%</td>)}</tr>
              <tr><th scope="row">Modeled cost</th>{[minimum, lower].map(s => <td key={s.id}>{s.cost.toFixed(2)} bp</td>)}</tr>
            </tbody>
          </table>
        ) : (
          <>
            <p>If tracking the benchmark comes first, I’d keep the extra trades. Cutting turnover by {turnoverCut}% saved little and increased tracking error.</p>
            <dl className="note-numbers">
              <div><dt>Modeled annual savings per $1M</dt><dd>≈${savings}</dd></div>
              <div><dt>Additional annualized tracking error</dt><dd>+{addedRisk} bp</dd></div>
            </dl>
          </>
        )}
      </div>
      <p className="note-basis">Historical ETF study · Lower turnover vs. minimum tracking error. Assumes 5 bp per dollar bought or sold. No client results.</p>
      <div className="note-links"><a href="/research/customization/">Full study <Arrow /></a><a href="/assets/portfolio-customization-brief.pdf" target="_blank" rel="noreferrer">Brief · PDF <Arrow /></a><a href="/lab/">Test a scenario <Arrow /></a></div>
    </article>
  );
}

// These are professional responsibilities. Project outcomes belong only in
// the independent work section, never in employer descriptions.
const positions = [
  { firm: "AEW Capital Management", dates: "Aug 2024 – Sep 2026", role: "Associate", work: "I checked real estate fund performance and NAV, investigated discrepancies and prepared due diligence responses for institutional investors." },
  { firm: "Loomis Sayles & Company", dates: "Nov 2023 – Aug 2024", role: "Associate, Fixed Income", work: "I combined return, risk and attribution data in Excel to explain fixed income strategy and positioning in institutional RFPs." },
  { firm: "Wellington Management", dates: "Feb 2022 – Jun 2023", role: "Associate, Fixed Income", work: "I built dashboards that showed institutional audiences what drove returns and where portfolios took risk." },
  { firm: "Prime Buchholz", dates: "Aug 2019 – Feb 2022", role: "Performance Analyst", work: "I measured allocation drift, stress-tested portfolios and supported rebalancing research for consultants and investment committees." },
];

export function Experience({ full = false }: { full?: boolean }) {
  return (
    <section className="work-history" id="experience" aria-labelledby="work-heading">
      <div className="history-title">
        <h2 id="work-heading">{full ? "Professional experience" : "Institutional experience"}</h2>
        {full ? <ResumeLink /> : <a className="a-text-link" href="/about/">Full background <Arrow /></a>}
      </div>
      <div className="history-list">
        {positions.map(({firm, dates, role, work}) => (
          <article key={firm}>
            <p className="history-date">{dates}</p>
            <h3>{firm}</h3>
            <p className="history-role">{role}</p>
            <p className="history-duty">{work}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

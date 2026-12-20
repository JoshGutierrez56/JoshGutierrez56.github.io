import ResumeLink from "./ResumeLink";
import { Arrow } from "./Shared";

// These are professional responsibilities. Project outcomes belong only in
// the independent work section, never in employer descriptions.
const positions = [
  { firm: "AEW Capital Management", dates: "Aug 2024 – Sep 2026", role: "Associate", work: "I checked real estate fund performance and net asset values, investigated discrepancies and worked with investment, product, legal and compliance teams to put verified figures into investor responses." },
  { firm: "Loomis Sayles & Company", dates: "Nov 2023 – Aug 2024", role: "Associate, Fixed Income", work: "I built Excel tools to bring returns, risk and attribution together. I explained fixed income strategy and portfolio positioning in proposals for institutional investors." },
  { firm: "Wellington Management", dates: "Feb 2022 – Jun 2023", role: "Associate, Fixed Income", work: "I built dashboards to show what drove bond returns and explained how factor exposures affected portfolio risk." },
  { firm: "Prime Buchholz", dates: "Aug 2019 – Feb 2022", role: "Performance Analyst", work: "I measured allocation drift and stress-tested portfolios for endowment and pension consultants weighing rebalancing decisions." },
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

import { useState } from 'react';
import { github, scenarios } from '../content';
import { Arrow } from './Shared';

// The same three public, full-period aggregates used by the Decision Lab.
// Both thresholds are percentages. Cost is in basis points, not risk units.
const minimum = scenarios.find(s => s.id === 'risk')!;
const lower = scenarios.find(s => s.id === 'turnover')!;
const baseline = scenarios.find(s => s.id === 'proportional')!;
const methods = [minimum, lower, baseline];
const saved = Math.round((minimum.cost - lower.cost) * 1_000_000 / 10_000);
const added = Math.round((lower.te - minimum.te) * 100);
const cut = Math.round(100 * (1 - lower.turnover / minimum.turnover));
const percent = (n: number) => `${n.toFixed(2)}%`;
type Method = (typeof methods)[number];

function Limit({label, choices, current, change}: {
  label: string; choices: number[]; current: number; change: (limit: number) => void;
}) {
  return <div className="mandate-limit" role="group" aria-label={label}>
    <span>{label}</span>
    <div>{choices.map(value => <button key={value} type="button" aria-pressed={value === current}
      aria-controls="mandate-result" onClick={() => change(value)}>
      {value < 2 ? percent(value) : `${value}%`}
    </button>)}</div>
  </div>;
}

export default function Mandate() {
  const [risk, setRisk] = useState(1.50);
  const [turnover, setTurnover] = useState(10);
  const [details, setDetails] = useState(false);
  // Compare unrounded values. A failed screen never silently relaxes either limit.
  const fits = (m: Method) => m.te <= risk && m.turnover <= turnover;
  const eligible = methods.filter(fits).sort((a, b) => a.cost - b.cost);
  const selected = eligible[0];
  const title = !selected ? 'I wouldn’t recommend any of the three.' : selected === minimum ? 'I’d prioritize tracking the benchmark.' : 'I’d favor lower turnover.';
  const why = !selected
    ? <>The closest tracker had <strong>{percent(minimum.turnover)} turnover</strong>, above the {turnover}% limit. The method that traded least had <strong>{percent(lower.te)} tracking error, {Math.round((lower.te - risk) * 100)} bp above the {percent(risk)} limit.</strong></>
    : selected === minimum
    ? `Only the minimum-risk approach met both limits: ${percent(selected.te)} tracking error and ${percent(selected.turnover)} turnover. I’d accept more trading to stay closer to the benchmark.`
    : `${eligible.length === 1 ? 'Only this method met both limits.' : 'All three qualified. This one had the lowest modeled cost.'} Tracking error was ${percent(selected.te)} and turnover was ${percent(selected.turnover)}. I’d confirm the client can accept the extra variability.`;
  const next = !selected
    ? 'Is the turnover limit a hard rule or a way to control costs? If both limits are firm, I’d test a new allocation with both constraints in place.'
    : selected === minimum
    ? 'I’d check taxes and actual trading costs before recommending the extra trades.'
    : `That leaves just ${Math.round(100 * (risk - lower.te))} bp of room under the tracking error limit. I’d check shorter periods and stressed markets before trading.`;

  return <section id="mandate" tabIndex={-1} className="a-shell ed-next" aria-labelledby="second-brief">
    <div className="mandate-brief">
      <p className="ed-label ed-kicker">Portfolio construction · Independent study</p>
      <h2 id="second-brief">Can we meet <em>both limits?</em></h2>
      <p className="mandate-question">A client excludes gold, but the benchmark holds it. They want to stay close to the benchmark and keep trading low. Which approach would I propose?</p>
      <div className="mandate-limits">
        <Limit label="Gross tracking error" choices={[1.50, 1.75]} current={risk} change={setRisk} />
        <Limit label="One-way turnover" choices={[10, 20]} current={turnover} change={setTurnover} />
      </div>
      <p className="mandate-rule">Choose both annual limits. Of the methods that meet them, I’d favor the one with the lowest modeled trading cost. Tracking error measures how much returns vary relative to the benchmark. It isn’t a fee or a loss.</p>
    </div>
    <article className="client-note" aria-label="Sample client response">
      <div className="note-meta"><span>Illustrative mandate</span><span>ETFs · 2014–2025</span></div>
      <div id="mandate-result" aria-live="polite" aria-atomic="true">
        <h3 id="note-heading">{title}</h3>
        <p className="mandate-readout">Limits: {percent(risk)} tracking error · {turnover}% turnover · <span>{eligible.length} of 3 {eligible.length === 1 ? 'qualifies' : 'qualify'}</span></p>
      </div>
      <div className="note-switch" role="group" aria-label="View the portfolio comparison">
        <button type="button" aria-pressed={!details} aria-controls="note-body" onClick={() => setDetails(false)}>Client view</button>
        <button type="button" aria-pressed={details} aria-controls="note-body" onClick={() => setDetails(true)}>Analyst view</button>
      </div>
      <div id="note-body">
        {details ? <>
          <table className="note-table">
            <caption className="a-contact-sr">Annualized gross tracking error, annual one-way turnover and modeled annual cost. Limits are tested on unrounded figures.</caption>
            <thead><tr><th scope="col">Method</th><th scope="col">Tracking error</th><th scope="col">Turnover</th><th scope="col">Cost</th></tr></thead>
            <tbody>{methods.map(m => <tr key={m.id}>
              <th scope="row">{m.name}<span>{fits(m) ? m === selected ? 'Preferred' : 'Qualifies' : m.te > risk && m.turnover > turnover ? 'Over both' : m.te > risk ? 'Over risk' : 'Over turnover'}</span></th>
              <td>{percent(m.te)}</td><td>{percent(m.turnover)}</td><td>{m.cost.toFixed(2)} bp</td>
            </tr>)}</tbody>
          </table>
          <p className="mandate-evidence">Full precision: <a download href="/assets/no-gold-summary.csv">3 rows · CSV ↓</a> <a href={`${github}/JoshGutierrez56/tree/main/mandate`}>Python <Arrow /></a></p>
        </> : <>
          <p className="mandate-why">{why}</p>
          <p className="mandate-next">{next}</p>
          <div>
            <p className="mandate-trade">Lower turnover vs. the closest tracker · {cut}% less trading</p>
            <dl className="note-numbers">
              <div><dt>Estimated savings per $1M a year</dt><dd>≈${saved}</dd></div>
              <div><dt>Tracking error vs. closest tracker</dt><dd>+{added} bp</dd></div>
            </dl>
          </div>
        </>}
      </div>
      <p className="note-basis">Historical simulation. Limits apply to full-period figures, not each year. Trading costs assume 5 bp per dollar bought or sold.</p>
      <div className="note-links"><a href="/research/customization/">Full study <Arrow /></a><a href="/assets/mandate-brief.pdf" aria-label="Base case · PDF: 1.50% tracking error and 10% turnover limits" target="_blank" rel="noreferrer">Base case · PDF <Arrow /></a><a href="/lab/">Test a scenario <Arrow /></a></div>
    </article>
  </section>;
}

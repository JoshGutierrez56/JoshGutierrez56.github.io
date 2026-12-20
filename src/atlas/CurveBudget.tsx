import { useState } from 'react';
import slope from './slope.json';

// Day offsets are calendar days. Only the first two markers inform the stress.
const { series, cutoff } = slope;
const first = series[0], meetingEve = series[cutoff], last = series[series.length - 1];
const shock = Math.abs(meetingEve[1] - first[1]);
const later = last[1] - meetingEve[1];
const signed = (n: number) => n > 0 ? '+' : n < 0 ? '−' : '';
const bp = (n: number) => `${signed(n)}${Math.abs(n)} bp`;
const duration = (hundredths: number) => `${signed(hundredths)}${(Math.abs(hundredths) / 100).toFixed(2)} yr`;
const x = (day: number) => +(600 * day / last[0]).toFixed(2);
const y = (value: number) => 2 * (40 - value);
const path = (rows: number[][]) => rows.map(([d,v]) => `${x(d)},${y(v)}`).join(' ');
const beforeLine = path(series.slice(0, cutoff+1)), afterLine = path(series.slice(cutoff));
const labels = ['Jun 17', 'Sep 17', 'Dec 31'];

function SpreadPlot() {
  return <figure className="slope-figure">
    <figcaption>10-year yield minus 2-year yield <span>2024 · bp</span></figcaption>
    <div className="slope-frame" role="img" aria-label={`Treasury yield gap: ${bp(first[1])} on June 17, ${bp(meetingEve[1])} on September 17 and ${bp(last[1])} on December 31. The solid line ends the day before the first Fed cut. The dashed line shows the subsequent change.`}>
      <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={`M0 ${y(0)}H600 M${x(meetingEve[0])} 0V180`} stroke="#a9b9cf" vectorEffect="non-scaling-stroke" fill="none" />
        <polyline points={beforeLine} stroke="#1647c4" strokeWidth="2.5" />
        <polyline points={afterLine} stroke="#38516d" strokeDasharray="4 4" strokeWidth="2" />
      </svg>
      <span className="slope-zero" style={{top:`${y(0)/1.8}%`}}>0</span>
      {[first, meetingEve, last].map(([day, value],i) => <span key={day} className={`slope-marker slope-${i}`} style={{left:`${x(day)/6}%`, top:`${y(value)/1.8}%`}}>
        <b>{bp(value)}</b>
      </span>)}
    </div>
    <div className="slope-dates" aria-hidden="true"><span>{labels[0]}</span><span style={{left:`${x(meetingEve[0])/6}%`}}>{labels[1]}</span><span>{labels[2]}</span></div>
    <div className="slope-source"><span>Source: U.S. Treasury par yields</span><a download href="/assets/curve-risk-2024.csv">135 dates · CSV ↓</a></div>
  </figure>;
}

export const workbook = '/assets/josh-gutierrez-curve-risk.xlsx';

export default function CurveBudget({proposed,onApply}: {proposed: number; onApply: (amount:number) => void}) {
  const [budget,setBudget] = useState(10);
  // Use integer hundredths of a year, always rounding magnitude DOWN. A limit is not a target.
  const cap = Math.floor(100 * budget / shock);
  const limited = Math.sign(proposed) * Math.min(Math.abs(proposed), cap);
  const changed = proposed !== limited;
  const columns = [proposed, limited];
  return <section id="size" className="curve-budget" aria-labelledby="size-heading" tabIndex={-1}>
    <div className="slope-story">
      <p className="ed-label">Before the first cut · Sep 17, 2024</p>
      <h2 id="size-heading">I’d start <em>neutral.</em></h2>
      <p>A Fed cut alone tells me little about the gap between 10-year and 2-year yields. In the prior three months both fell, yet the gap widened <strong>{shock} bp</strong> because the 2-year fell faster.</p>
      <p>I’d consider adding 10-year exposure if I expected falling inflation to pull long yields down faster than short yields, by enough to cover costs. If I expected cuts to push short yields down faster, I’d pass.</p>
      <SpreadPlot />
      <p className="slope-after"><strong>What happened next?</strong> Both yields rose through year-end, but the 10-year rose faster. The gap widened another {later} bp. Extra 10-year exposure would have hurt in both markets.</p>
    </div>
    <div className="budget-case">
      <p className="ed-label">Loss budget if we trade · ±{shock} bp stress</p>
      <div className="budget-options" role="group" aria-label="Choose a hypothetical relative loss budget for this stress">
        {[5,10,20,30].map(limit=><button key={limit} type="button" aria-pressed={limit===budget} aria-controls="budget-answer" onClick={()=>setBudget(limit)}>{limit} bp</button>)}
      </div>
      <div id="budget-answer" aria-live="polite" aria-atomic="true">
        <p className="budget-call">{!proposed ? 'Neutral: no active tilt.' : changed ? <>Trim the proposal to <em>{duration(limited)}.</em></> : <>The tilt fits at <em>{duration(limited)}.</em></>}</p>
        <p className="budget-logic">Divide the {budget} bp loss budget by {shock} bp and round down to {(cap/100).toFixed(2)} years. The next step, {((cap+1)/100).toFixed(2)} years, would cost {((cap+1)*shock/100).toFixed(2)} bp. A larger move could still exceed the budget.</p>
        <table className="ed-table budget-results">
          <caption className="a-contact-sr">Estimated relative price effects for the proposed and limited positions</caption>
          <thead><tr><th scope="col">Position</th><th scope="col">Proposed</th><th scope="col">Sized</th></tr></thead>
          <tbody>
            <tr><th scope="row">Active 10Y duration</th>{columns.map((v,i)=><td key={i}>{duration(v)}</td>)}</tr>
            <tr><th scope="row">Adverse stress</th>{columns.map((v,i)=><td key={i}>{bp(-Math.abs(v)*shock/100)}</td>)}</tr>
            <tr><th scope="row">Later move ({bp(later)})</th>{columns.map((v,i)=><td key={i}>{bp(-v*later/100)}</td>)}</tr>
          </tbody>
        </table>
        <p className="budget-note">{changed ? 'Trimming the tilt also gives up potential gains if the curve moves in our favor.' : !proposed ? 'With no active exposure, neither direction changes the relative price.' : 'The proposed tilt already fits. There’s no need to take more risk just to use the budget.'} The later move plays no part in sizing.</p>
      </div>
      <div className="budget-actions">
        {changed ? <button type="button" className="ed-read apply-sized" onClick={()=>{
          onApply(limited);
          const target=document.getElementById('position');
          target?.focus({preventScroll:true});
          target?.scrollIntoView({block:'start'});
        }}>Test {duration(limited)} ↑</button> : <a className="ed-read" href="#position">Adjust the tilt ↑</a>}
        <a className="ed-read" download href={workbook}>Excel model ↓</a>
      </div>
    </div>
  </section>;
}

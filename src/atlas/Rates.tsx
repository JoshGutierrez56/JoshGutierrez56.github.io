import { useState } from 'react';
import data from './curve.json';
import timing from './timing.json';
import { Arrow } from './Shared';
import { contactEmail, linkedin } from '../projectSelection';
import { github } from '../content';
import ResumeLink from './ResumeLink';
import CurveBudget, { workbook } from './CurveBudget';

const tenors = ['3m','2y','10y','30y'] as const;
const sign = (n:number) => n < 0 ? '−' : n > 0 ? '+' : '';
const yearsText = (n:number) => `${sign(n)}${Math.abs(n).toFixed(2)} yr`;
const lookup = (k:string) => data.tenors.find(t => t.key===k)!;
const pct = (bp:number) => `${(bp/100).toFixed(2)}%`;
const signed = (bp:number) => `${sign(bp)}${Math.round(Math.abs(bp)*100)/100} bp`;
const delta = (k:string) => lookup(k).end-lookup(k).start;
const period = (k:string) => k.slice(0,-1)+(k.endsWith('m')?'-month':'-year');
const marker = (p:number[]) => ({left:`${100*p[0]/780}%`,top:`${100*p[1]/407}%`});

export function Surface({article=false}:{article?:boolean}) {
  const [term,setTerm]=useState<typeof tenors[number]>('10y');
  const {a,b,start,end}=lookup(term);
  return <figure className="rate-art" aria-label="Interactive Treasury yield curves">
    <div className="rate-top">
      <span className="ed-label">U.S. Treasury yields</span>
      <div role="group" aria-label="Choose a Treasury maturity" className="rate-terms">
        {tenors.map(t=><button type="button" key={t} aria-label={`${t.toUpperCase()} · ${period(t)} Treasury`} aria-pressed={t===term} onClick={()=>setTerm(t)}>{t.toUpperCase()}</button>)}
      </div>
    </div>
    <div className="rate-graphic" data-term={term}>
      <img src="/assets/treasury-surface.svg" alt="72 daily par yield curves, with the shortest maturities on the left and December at the back." width="780" height="407" fetchPriority="high" />
      <svg className="rate-trace" viewBox="0 0 780 407" fill="none" aria-hidden="true" focusable="false">
        <path d={timing.traces[term]} stroke="#fafbfc" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        <path d={timing.traces[term]} stroke="#123994" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
      </svg>
      {tenors.filter(t=>t!==term).map(t=><span aria-hidden="true" className="rate-knot" key={t} style={marker(lookup(t).a)}>{t.toUpperCase()}</span>)}
      <span className="rate-marker is-start" style={marker(a)} aria-hidden="true"><span className="rate-tag"><b>{pct(start)}</b> Sep 17</span></span>
      <span className="rate-marker is-end" style={marker(b)} aria-hidden="true"><span className="rate-tag"><b>{pct(end)}</b> Dec 31</span></span>
    </div>
    <figcaption>
      <div className="rate-meta"><span className="ed-label rate-date">Sep 17 – Dec 31, 2024 <span aria-hidden="true">/</span> {data.days} curves</span><a href={data.source} aria-label="Treasury source data (CSV)">Treasury <span aria-hidden="true">↗</span></a></div>
      <div aria-live="polite" aria-atomic="true">
        <p className="rate-line">The Fed cut 100 bp. The {period(term)} {end>start?'rose':'fell'} <em>{Math.abs(end-start)} bp.</em></p>
        <span className="a-contact-sr">{pct(start)} on September 17 to {pct(end)} on December 31, 2024. One basis point is 0.01 percentage point.</span>
      </div>
      {!article && <a className="ed-read" href="/rates/">Why I’d stay neutral on the yield curve <Arrow /></a>}
    </figcaption>
  </figure>;
}

export function Cover(){
  return <section className="a-shell edition-hero" aria-labelledby="home-title">
    <div className="edition-copy a-hero-copy">
      <p className="ed-label ed-kicker">Investment strategy &amp; client solutions</p>
      <h1 id="home-title" tabIndex={-1}>Josh <em>Gutierrez</em></h1>
      <p className="ed-intro">I help institutional investors understand what drove returns and which risks they’re taking. I analyzed bond portfolios at Wellington and Loomis Sayles and investigated real estate fund data at AEW.</p>
      <div className="profile-actions ed-actions">
        <a className="ed-primary" href="/rates/">Read the rates brief <Arrow /></a>
        <a className="ed-experience" href="#mandate">Test a mandate <span aria-hidden="true">↓</span></a>
      </div>
      <div className="profile-links ed-social">
        <a href="#experience">Experience ↓</a><a href={`mailto:${contactEmail}`}>Email <Arrow /></a><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow /></a><a href={github} target="_blank" rel="noreferrer">GitHub <Arrow /></a>
      </div>
    </div>
    <Surface />
  </section>;
}

function PositionTest({step,setStep}:{step:number;setStep:(n:number)=>void}) {
  const tilt=step/100;
  const pnl=-tilt*(delta('10y')-delta('2y'));
  return <section id="position" className="position-test" tabIndex={-1} aria-labelledby="shift-title">
    <p className="ed-label">Matched duration · hypothetical portfolio</p>
    <h2 id="shift-title">Move the risk.</h2>
    <p>Move duration between 2-year and 10-year Treasuries without changing the total. The buttons shift 0.25 years; the slider moves in hundredths.</p>
    <div className="tilt-tool">
      <div>
        <label htmlFor="shift">Active 10Y duration: <b>{yearsText(tilt)}</b></label>
        <div className="tilt-control"><button aria-label="Reduce 10-year exposure" onClick={()=>setStep(Math.max(-100,step-25))} disabled={step===-100}>−</button>
          <input id="shift" type="range" min={-1} max={1} step={0.01} value={tilt} onChange={e=>setStep(Math.round(Number(e.target.value)*100))} aria-valuetext={`${tilt.toFixed(2)} years relative to the benchmark`}/>
          <button aria-label="Increase 10-year exposure" onClick={()=>setStep(Math.min(100,step+25))} disabled={step===100}>+</button></div>
        <div className="tilt-legend"><span>More 2-year</span><button type="button" aria-label="Test neutral exposure" onClick={()=>setStep(0)}>Neutral</button><button type="button" onClick={()=>setStep(50)}>Reset</button><span>More 10-year</span></div>
      </div>
      <output htmlFor="shift" aria-live="polite"><strong>{signed(pnl)}</strong><span>Estimated price effect vs. benchmark</span></output>
    </div>
    <table className="ed-table tilt-table"><caption className="a-contact-sr">Key-rate duration differences and contributions</caption><thead><tr><th scope="col">Tenor</th><th scope="col">Active duration</th><th scope="col">Yield move</th><th scope="col">Price effect</th></tr></thead><tbody>
      {['2y','10y'].map((k,i)=>{const years=i?tilt:-tilt;return <tr key={k}><th scope="row">{k.toUpperCase()}</th><td>{yearsText(years)}</td><td>{signed(delta(k))}</td><td>{signed(-years*delta(k))}</td></tr>})}
    </tbody></table>
    <p className="tilt-read">{step===0?'At benchmark exposures, neither yield change helps or hurts relative to the benchmark.':step>0?'The 10-year yield rose more. Extra exposure there cost more than the 2-year underweight saved.':'Less exposure to the 10-year helped more than the added 2-year risk hurt.'}</p>
  </section>;
}

const groups = [
  { label:'Fed decisions', ...timing.fed },
  { label:'Other dates', ...timing.other },
  { label:'Full period', count:data.days-1, two:delta('2y'), ten:delta('10y') }
];

function Timing({tilt}:{tilt:number}) {
  return <section className="paper-story" aria-labelledby="timing-title">
    <p className="ed-label">Daily attribution · Sep 17 – Dec 31, 2024</p>
    <h2 id="timing-title">When did the tilt matter?</h2>
    <p className="timing-read">{tilt>0?'The tilt helped on the three Fed decision dates combined. The entire estimated shortfall came on other dates.':tilt<0?'The tilt cost a little on the three decision dates combined. Gains on the other dates more than offset that cost.':'With no active tilt the timing makes no difference. Try adding half a year of 10-year exposure.'}</p>
    <table className="ed-table timing-table"><caption className="a-contact-sr">Cumulative yield changes and estimated price effects by interval ending date</caption>
      <thead><tr><th scope="col">Ending dates</th><th scope="col">2Y move</th><th scope="col">10Y move</th><th scope="col">Price effect</th></tr></thead>
      <tbody>{groups.map(g=><tr key={g.label}><th scope="row">{g.label} ({g.count})</th><td>{signed(g.two)}</td><td>{signed(g.ten)}</td><td>{signed(tilt*(g.two-g.ten))}</td></tr>)}</tbody>
    </table>
    <p className="ed-small">Each change runs from the previous observation to the date shown. A day’s move includes other news, so this comparison can’t tell us what the Fed caused.</p>
    <details className="meetings"><summary>See the three decision dates</summary>
      <table className="ed-table"><caption className="a-contact-sr">Changes from the previous observation, 2024</caption><thead><tr><th scope="col">Date</th><th scope="col">2Y move</th><th scope="col">10Y move</th><th scope="col">Price effect</th></tr></thead>
      <tbody>{timing.moves.map((m,i)=><tr key={m.date}><th scope="row"><time dateTime={m.date}>{['Sep 18','Nov 7','Dec 18'][i]}</time></th><td>{signed(m.two)}</td><td>{signed(m.ten)}</td><td>{signed(tilt*(m.two-m.ten))}</td></tr>)}</tbody></table>
    </details>
  </section>;
}

export default function Rates(){
  // Signed active 10Y duration, in hundredths of a year throughout the brief.
  const [step,setStep] = useState(50);
  return <article className="a-shell rate-paper">
    <a href="/" className="ed-read">← Josh Gutierrez</a>
    <div className="paper-opener">
      <div><p className="ed-label ed-kicker">Fixed income · Independent client brief</p>
        <h1 tabIndex={-1}>We matched duration. <em>Why did we lag?</em></h1>
        <p>From September 17 to December 31, 2024, the 10-year Treasury yield rose 93 basis points and the 2-year rose 66. Moving half a year of duration from the 2-year to the 10-year would have cost an estimated <strong>13.5 basis points</strong> against the benchmark.</p>
        <div className="brief-actions"><a className="ed-primary" href="/assets/treasury-brief.pdf" target="_blank" rel="noreferrer">One-page brief · PDF <Arrow /></a><a href={workbook} className="ed-read" download>Excel model ↓</a></div>
        <a className="ed-read to-sizing" href="#size">Would I take the trade? ↓</a>
      </div>
      <PositionTest step={step} setStep={setStep}/>
    </div>
    <CurveBudget proposed={step} onApply={setStep} />
    <div className="paper-columns"><aside><p className="ed-label">Client perspective</p><h2>What I’d ask the manager</h2>
      <p>“Did the shortfall come on the days the Fed cut rates?”</p>
      <p>I’d ask for daily exposures and trades. A starting position can illustrate the risk, but only the manager’s records can tell us what the portfolio actually held.</p>
    </aside><div>
      <Timing tilt={step/100} />
      <section className="paper-method"><h2>What the estimate leaves out</h2>
        <p>The Fed lowered its overnight target by 100 bp. That helps explain the question, but it isn’t an input to the calculation. Only the 2-year and 10-year yield changes enter the estimate.</p>
        <p className="ed-small">For each maturity, multiply the yield change in basis points by the negative of the active key-rate duration in years. Add the two effects. The starting example is −0.5 × (93 − 66) = −13.5 bp. One basis point (bp) is 0.01 percentage point.</p>
        <p className="ed-small">The stress uses the June 17 to September 17 change in the 10-year minus 2-year yield gap. It illustrates a decision using historical data, not a forecast, a maximum possible loss or a trade placed in 2024. Daily attribution uses the position selected in the slider.</p>
        <p className="ed-small">This first-order illustration uses fixed, hypothetical exposures and Treasury par yields as proxies. It excludes carry, roll-down, convexity, spread changes, fees and trading. It is not a realized return or an actual client portfolio.</p>
        <a className="ed-read" href={`${github}/JoshGutierrez56/tree/main/rates`} target="_blank" rel="noreferrer">See the Python code and data <Arrow /></a>
      </section>
    </div></div>
    <section className="paper-evidence" aria-labelledby="rates-evidence">
      <div><p className="ed-label">Source data · 2024</p><h2 id="rates-evidence">The Treasury curve</h2><Surface article /></div>
      <div className="paper-data">
      <table className="ed-table"><caption className="a-contact-sr">Treasury par yields, 2024</caption><thead><tr><th scope="col">Maturity</th><th scope="col">Sep 17</th><th scope="col">Dec 31</th><th scope="col">Change</th></tr></thead><tbody>
      {data.tenors.map(t=><tr key={t.key}><th scope="row">{period(t.key)}</th><td>{pct(t.start)}</td><td>{pct(t.end)}</td><td>{signed(t.end-t.start)}</td></tr>)}
      </tbody></table>
      <p className="ed-small">The chart connects ten observed maturities per date. September is in front, December at the back. Spacing is not proportional to maturity. The CSV also includes four-month yields.</p>
      <div className="paper-links"><a href="/assets/treasury-2024.csv" download>72 daily curves · CSV ↓</a><a href={data.source}>Treasury source <Arrow /></a></div>
      <div className="fed-links"><span>2024 Fed decisions</span> {data.decisions.map((href,i)=><a key={href} href={href} target="_blank" rel="noreferrer">{['Sep 18 (−50 bp)','Nov 7 (−25 bp)','Dec 18 (−25 bp)'][i]} <Arrow /></a>)}</div>
      </div>
    </section>
    <div className="paper-byline"><strong>Josh Gutierrez</strong><a className="ed-read" href={`mailto:${contactEmail}`}>Discuss the analysis <Arrow /></a><ResumeLink /></div>
  </article>;
}

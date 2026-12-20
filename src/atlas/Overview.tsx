import { contactEmail, linkedin } from '../projectSelection';
import { github } from '../content';
import { Arrow } from './Shared';
import { projectUrl } from './data';

// An experience explains the question, not the provenance of the linked study.
const studies = [
  {
    area: 'Asset allocation', art: 'allocation', href: projectUrl('customization'),
    question: 'When is it worth trading less?',
    experience: 'At Prime Buchholz, I tracked allocation drift. My ETF study weighs trading costs against tracking error.',
  },
  {
    area: 'Equity research', art: 'equities', href: projectUrl('black-litterman'),
    question: 'How much of a stock should we own?',
    experience: 'I valued REITs for the 360 Huntington Fund. My model shows how position limits can cap a high-conviction trade.',
  },
  {
    area: 'Real estate', art: 'property', href: projectUrl('real-estate-risk'),
    question: 'Can appraisals make a fund look safer?',
    experience: 'At AEW, I investigated discrepancies in fund data. A simulation shows how infrequent appraisals can mask risk.',
  },
  {
    area: 'Fixed income', art: 'rates', href: '/rates/',
    question: 'Why isn’t matching duration enough?',
    experience: 'I explained bond returns at Wellington and Loomis Sayles. This example isolates the cost of a yield curve bet.',
  },
];

export default function Overview() {
  return <section className="a-shell edition-hero work-overview" aria-labelledby="home-title">
    <div className="edition-copy a-hero-copy">
      <p className="ed-label ed-kicker">Investment strategy &amp; client solutions</p>
      <h1 id="home-title" tabIndex={-1}>Josh <em>Gutierrez</em></h1>
      <p className="ed-intro">I’ve spent seven years helping institutional investors weigh rebalancing decisions, understand bond returns and evaluate real estate funds.</p>
      <p className="ed-intro">As Head of Equity Research for Northeastern’s student-managed 360 Huntington Fund, I used performance attribution to help size stock positions. I also served as president of both the Options Club and the Commodities Club.</p>
      <div className="profile-actions ed-actions">
        <a className="ed-primary" href="/research/">Explore research <Arrow /></a>
        <a className="ed-experience" href="#mandate">Test a mandate <span aria-hidden="true">↓</span></a>
      </div>
      <div className="profile-links ed-social">
        <a href="#experience">Experience ↓</a><a href={`mailto:${contactEmail}`}>Email <Arrow /></a><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow /></a><a href={github} target="_blank" rel="noreferrer">GitHub <Arrow /></a>
      </div>
    </div>
    <div className="work-index">
      <h2>From experience to <em>research</em></h2>
      <p>Independent and student projects</p>
      {studies.map(({area, art, href, question, experience}) => (
        <a key={art} className="work-entry" href={href}>
          <img src={`/assets/studies/${art}.svg`} width="140" height="108" alt="" />
          <div>
            <span className="ed-label">{area}</span>
            <h3>{question}</h3>
            <p>{experience}</p>
          </div>
          <Arrow />
        </a>
      ))}
    </div>
  </section>;
}

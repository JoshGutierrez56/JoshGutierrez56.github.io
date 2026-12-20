import { Arrow } from "./Shared";
import { projectUrl } from "./data";

const cases = [
  {
    id: "real-estate-risk", area: "Institutional due diligence",
    question: "Do smoother returns mean less risk?",
    finding: "Adjusting for appraisal smoothing raised quarterly volatility from 3.33% to 8.22% in this example. I’d ask how often the assets were valued before comparing funds.",
    limit: "Synthetic series. The adjustment depends on the model.",
    action: "Review the risk comparison",
  },
  {
    id: "black-litterman", area: "Investment strategy",
    question: "How much weight should a stock idea get?",
    finding: "I used a Black–Litterman framework to connect analyst conviction with portfolio weights, then tested how risk and trading constraints shape the allocation.",
    limit: "Student-fund research prototype, not live performance.",
    action: "Inspect the allocation process",
  },
  {
    id: "pure-news", area: "Research product",
    question: "Is a change in a filing actually new?",
    finding: "A potential $125 million payment looked new in a short excerpt. The prior 10-K had already disclosed it. I’d check the full filing before flagging the change to a portfolio manager.",
    limit: "Frozen demonstration. No predictive advantage established.",
    action: "Trace a disclosure",
  },
];

export default function QuickReview() {
  return (
    <section className="a-quick-review a-shell" aria-labelledby="quick-review-title">
      <div className="quick-review-intro">
        <p className="a-eyebrow">Independent &amp; student work</p>
        <h2 id="quick-review-title">Selected <em>case studies</em></h2>
        <p>Three questions I’d bring to an investment team, with the analysis behind each one.</p>
        <a className="a-text-link" href="/research/">All research <Arrow /></a>
      </div>
      <div className="quick-review-cases">
        {cases.map(({ id, area, question, finding, limit, action }) => (
          <a href={projectUrl(id)} key={id}>
            <span className="a-eyebrow">{area}</span>
            <h3>{question}</h3>
            <p>{finding}</p>
            <span className="quick-review-scope">{limit}</span>
            <span className="quick-review-open">{action} <Arrow /></span>
          </a>
        ))}
      </div>
    </section>
  );
}

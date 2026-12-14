# When 60% less turnover saves only $110

**Portfolio customization | Investment decision brief | Josh Gutierrez**  
Frozen historical study · 2014–2025 · AI-assisted project

## Decision

**Prefer the minimum-tracking-risk implementation for a no-gold account when benchmark fidelity is the priority.** Lower turnover is not automatically the better investment decision: its striking percentage reduction buys modest modeled dollar savings at the baseline cost assumption.

## The trade-off, not a return forecast

Same account restriction, policy benchmark, and monthly decision schedule:

| No-gold implementation | Proportional baseline | Minimum risk | Lower turnover |
|---|---:|---:|---:|
| Annual one-way turnover | 14.15% | 18.23% | 7.25% |
| Realized gross tracking error | 1.75% | 1.37% | 1.64% |
| Modeled annual incurred cost rate | 1.42 bp | 1.82 bp | 0.72 bp |

Relative to minimum risk, lower turnover cuts trading **60.26%**, adds **27.0 bp** of realized tracking error, and saves **1.10 bp/year** in the modeled cost rate: **about $110/year per constant $1 million NAV**. Costs assume 5 bp per dollar bought or sold. This scaling is not exact CAGR drag or actual annual cash expense at changing NAV.

**Sensitivity:** expanding the estimated-risk allowance from 25 to 50 bp raises the realized risk increment from 27.0 to 54.0 bp, but modeled savings rise only from about $110 to $115/year per constant $1 million. At an assumed 25 bp trading cost instead, baseline-allowance savings are about $549. Actual taxes, liquidity and implementation burdens could change the decision; this study does not measure those benefits.

## Why the comparison is credible—and bounded

The minimum-risk method improves on a covariance-unaware proportional baseline. The lower-turnover alternative minimizes weight changes within an **ex ante** risk allowance, not a guaranteed limit on **ex post** risk. Each monthly decision uses lagged 756-day Ledoit–Wolf covariance; old holdings earn the execution-day return before a self-funded close rebalance.

**Not alpha or live client results:** the eight-ETF universe is retrospectively selected; inputs are a frozen, licensed WRDS/CRSP extract. The policy retains gold and is frictionless; account returns deduct assumed costs. Return rankings reflect exposure paths. Public summaries do not reproduce licensed raw data. The accounting challenger does not independently certify optimizer optimality or shared data assumptions.

**Scope:** independent, AI-assisted research—not employer or client work. This brief reconciles and interprets the frozen public results; it is not a new simulation or independent audit.

## Trace the evidence

- [Public project and interactive results](https://joshgutierrez56.github.io/personalized-model-portfolios/)
- [Baseline CSV](https://github.com/JoshGutierrez56/personalized-model-portfolios/blob/412cb55c647141a4d5fa9466556f8d485242a226/outputs/wrds/scenario_summary.csv), [sensitivity CSV](https://github.com/JoshGutierrez56/personalized-model-portfolios/blob/412cb55c647141a4d5fa9466556f8d485242a226/outputs/wrds/sensitivity_summary.csv), [methodology](https://github.com/JoshGutierrez56/personalized-model-portfolios/blob/412cb55c647141a4d5fa9466556f8d485242a226/docs/METHODOLOGY.md)
- [Allocation objective: `portfolio_engine.optimize_portfolio`](https://github.com/JoshGutierrez56/personalized-model-portfolios/blob/412cb55c647141a4d5fa9466556f8d485242a226/portfolio_engine.py#L114)
- [Funded accounting: `walkforward.funded_rebalance`](https://github.com/JoshGutierrez56/personalized-model-portfolios/blob/412cb55c647141a4d5fa9466556f8d485242a226/walkforward.py#L36) · [metric definitions: `summarize_run`](https://github.com/JoshGutierrez56/personalized-model-portfolios/blob/412cb55c647141a4d5fa9466556f8d485242a226/walkforward.py#L204)

Prepared 13 December 2026 from public commit `412cb55`; presentation and CSV reconciliation only.

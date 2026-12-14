---
title: "Stop reaching for the LLM: a decision framework for AI in production"
created_at: 2026-03-16T00:00:00-03:00
updated_at: 2026-03-19T00:00:00-03:00
type: post
status: published
cover_image: "/images/blog/stop-reaching-llm-cover.jpg"
tags:
  - ai
  - engineering
  - product
tier: 1
pillar: AI in production
excerpt: "The default move in 2026 is to reach for an LLM. That reflex is costing teams money, latency, and reliability. A decision framework grounded in a LGPD-compliant healthcare pipeline — and everything the industry's sharpest voices are saying about when AI actually earns its place."
lang: en
---

The default move in 2026 is to reach for an LLM. Someone describes a problem, and the first question is: which model, which prompt, which framework? The possibility that a rule engine, a gradient boosted tree, or a simple HTTP request might be the right answer rarely comes up early enough.

This costs money, adds latency, introduces non-determinism, and frequently produces worse results than the alternative.

The Stack Overflow Developer Survey 2025 — 49,000 respondents — captures the collective tension: 84% of developers use or plan to use AI tools, but 46% don't trust the accuracy. The main frustration of 66% of devs: "AI solutions that are almost right, but not quite." And 45% say debugging AI-generated code is more time-consuming.

Simon Willison's working definition is useful here: LLMs are "an over-confident pair programming assistant who's lightning fast at looking things up, can churn out relevant examples at a moment's notice and can execute on tedious tasks without complaint." The operative word is *over-confident*. The tool is not the problem. Reaching for it when it is the wrong tool is.


---

## The fracture

The most important distinction in AI tooling is not between models or frameworks. It is between deterministic and probabilistic systems.

A traditional automation workflow — RPA, n8n, Zapier — is deterministic. Same input produces the same output every time, with a complete audit trail. An LLM is probabilistic. The same prompt can produce different outputs across runs. This difference is irrelevant in a demo. In production, it determines your entire reliability posture.

A September 2025 study (Průcha et al.) compared **UiPath** RPA directly against Anthropic's Computer Use Agent across three enterprise workflows. RPA won on execution speed and reliability. The LLM agent reduced development time significantly and adapted better to dynamic interfaces — but it also exhibited what the researchers called "occasional unpredictability": opening applications it didn't need, which caused failures. Their conclusion: current implementations are not production-ready, but show clear value for rapid prototyping.

The cost asymmetry is brutal at scale. RPA has near-zero marginal cost per execution once deployed. LLMs charge per token: **GPT-5.2** costs $1.75/$14 per million tokens (input/output); **Claude Sonnet 4.5**, $3/$15; **DeepSeek V3.2**, $0.28/$0.42. A simple health check via LLM every five minutes costs orders of magnitude more than a direct HTTP request. On latency, RPA operates in milliseconds for API integrations; LLMs operate in hundreds of milliseconds to seconds, with reasoning models often taking many seconds.

Birgitta Böckeler, quoted by Martin Fowler, put this moment as clearly as anyone: "we're not just moving up the abstraction levels, we're moving sideways into non-determinism at the same time." Fowler's own advice for working with AI: treat every slice as a pull request "from a rather dodgy collaborator who's very productive in the lines-of-code sense of productivity, but you know you can't trust a thing that they're doing."

The first question when evaluating any AI integration: **do I actually need probabilistic outputs, or am I just reaching for what's familiar?**

---

## Where each approach wins

### Where LLMs shine

Language models have genuine advantages in specific domains. Outside these domains, you are paying a premium for worse results.

**Unstructured text processing.** Sentiment analysis, entity extraction, classification, summarization — any task where the input is variable, ambiguous natural language. This is LLMs' native territory. No alternative matches them here at reasonable cost.

**Learning from little data.** LLMs can pick up a new task from a handful of examples in the prompt, without retraining, and light fine-tuning goes further. In an INWT Statistics experiment on used-car prices, a fine-tuned LLM trained on 600 rows came close to **XGBoost** trained on 6,000 (14.0% vs 13.3% MAPE), and beat it by 1.5 points when the sellers' free-text descriptions were added. When labeled data is scarce, this matters significantly.

**Code generation and debugging.** The impact here has been measurable and real. Willison wrote that "the most impactful event of 2025 happened in February, with the quiet release of Claude Code." The caveat: useful for producing code, not for owning its correctness. Verification remains human work.

**Cross-document synthesis.** Combining information across multiple sources and formats — a task that previously required expensive human analysts for large volumes.

**Natural language interfaces to systems.** Users describe goals in plain language; the LLM translates to API calls, SQL queries, or structured commands. This unlocks automation for non-technical users.

### Where classic ML still dominates

For structured tabular data, the performance gap is not marginal — it is dramatic.

A 2025 benchmark on COVID-19 mortality prediction (Scientific Reports) produced numbers that should be in every engineering team's decision vocabulary: **XGBoost reached an F1 of 0.87. GPT-4 zero-shot reached 0.43.** Less than half. Even a fine-tuned **Mistral-7b** reached only 0.74.

The structural reasons are not incidental. Decision trees process each feature numerically, branching directly on thresholds. LLMs serialize everything into text tokens, losing quantitative relationships — "80,000" and "30,000" become arbitrary token sequences. Trees handle missing values natively. Trees process each row independently without information bleeding between rows.

For fraud detection, credit scoring, recommendation systems, anomaly detection, and time series forecasting: use **XGBoost**, **LightGBM**, or **CatBoost**. You will get better accuracy, millisecond latency, and **SHAP** explainability for compliance — at a fraction of the cost.

### Rule engines for non-negotiable cases

When a system requires formal guarantees, complete auditability, and deterministic outputs, neither LLMs nor ML models are appropriate. This is not a limitation of current technology — it is a structural property of probabilistic systems.

The clearest case I've built: a LGPD-compliant document processing pipeline for a medical office in Brazil. Under Brazil's Lei Geral de Proteção de Dados, all health data is classified as "dados pessoais sensíveis" — the strictest protection tier. Legitimate interest as a legal basis is categorically prohibited for sensitive data processing, eliminating the most flexible legal basis available under GDPR. When a breach that may cause relevant risk or harm is detected, the controller has **3 business days** to notify both the regulatory authority (ANPD) and every affected patient. Not 60 days like HIPAA. Three business days. The notification to the ANPD requires 12 mandatory fields, must be filed by the DPO or an appointed representative, and every incident — whether formally notified or not — goes into a mandatory 5-year log.

That entire compliance layer runs on a rule engine. Breach countdown timers that start from the moment the controller gains knowledge of the incident. Access-request queues enforcing the 15-day window Article 19 sets for full responses. Deletion decision trees where the 20-year medical record retention required by Law 13,787/2018 legally overrides patient deletion requests, as LGPD Article 16 allows — not a judgment call, a statutory collision with a deterministic resolution. Pre-populated ANPD notification templates with all 12 required fields.

![System architecture: LLM pipeline feeds into a confidence threshold gate, which routes to a deterministic rule engine handling LGPD compliance, notifications, and DSAR requests. All events log to a 5-year mandatory audit trail.](/images/blog/medprivacy-architecture.svg)

> One hallucination in that layer is a potential R$50 million fine per infraction.

Meta found out the hard way: in July 2024 the ANPD suspended its use of Brazilians' personal data to train AI models, under a R$50,000 daily fine, finding that legitimate interest could not cover the sensitive data involved, along with problems with children's data and transparency. The ANPD's enforcement plan for 2026–2027 lists AI as one of four priority themes, with 20 planned inspections. The Ministry of Health was sanctioned twice in 2024 — in August, for failing to properly notify and secure data after a 2022 incident (Articles 48 and 49), and in November, for not appointing a DPO and not providing impact reports.

The EU AI Act makes the same structural point from a different angle: high-risk systems must be transparent and subject to human oversight, with fines of up to €15 million or 3% of global revenue for breaching those obligations. GDPR was already there: in 2023, Berlin's data protection authority fined a bank €300,000 for rejecting a credit card application by algorithm without being able to explain why. In regulated domains, the rule engine is not the legacy option. It is the only compliant architecture for the deterministic parts of the system.

### Enter the hybrids

The most productive architectural pattern in 2025–2026 is combining LLMs with deterministic systems. Neither alone is sufficient for most complex production problems.

The medical office pipeline is the clearest illustration. The document extraction side — parsing unstructured clinical notes, lab results, prescriptions in variable formats, extracting structured entities from ambiguous medical language — is a genuine language problem. An LLM earns its place here. No rule engine handles free-text clinical records at scale without prohibitive manual configuration.

The compliance side is entirely deterministic. The LLM extracts structure from language; the rule engine reasons over the extracted structure with formal guarantees. One system, two fundamentally different tools, each in its correct domain. The architecture isn't a compromise — it's the point.

Three other patterns that work in production:

**LLM as orchestrator.** The LLM decides what to do; deterministic tools execute. **Claude Code** works exactly this way — the model reasons about code changes, then runs deterministic compilation and test cycles to verify. The LLM provides judgment; the tools provide reliability.

**ML + LLM.** **XGBoost** handles structured predictive features; the LLM extracts text features. Financial market analysis: the model processes price and volume data, the LLM processes news sentiment. Neither alone covers the full signal space.

**LLM generates rules.** LLMs translate unstructured policy documents — building codes, insurance policies, compliance frameworks — into explicit rules that are then applied deterministically in production. The LLM does the translation once; the rule engine runs at scale. Nature published in November 2025 that when AAAI members were asked whether neural networks alone could achieve human-level AI, the vast majority said no — most pointed to integration with symbolic AI as the necessary path.

![Decision flowchart: five sequential questions mapping to Rule engine/RPA, Classical ML, LLM + rule engine hybrid, LLM, or no AI needed.](/images/blog/decision-flowchart.svg)

---

## The reliability problem

There is a version of this post that would end with the hybrid section and call it done. But the loudest current claim in AI — that autonomous agents are arriving in production — deserves a direct response, because the gap between the discourse and the data is wide.

In October 2025, Andrej Karpathy made the clearest correction: this will be "the decade of agents," not the year of them. His reasoning is worth sitting with. For a five-step task where each step is 90% reliable, the whole task succeeds only about 59% of the time; at ten steps, about 35%. Going from 90% to 99.9% reliability — what he calls the "march of nines" — means every extra nine takes as much work as the one before. The demo looks impressive. The production reliability math does not.

The data confirms this sobriety. The Cleanlab 2025 report on agents in production surveyed 1,837 engineering and AI leaders. Only **95 of them had agents live in production**. Deloitte found 30% of organizations still exploring agentic AI and 38% piloting it, with only 11% running agents in production. Forrester predicted that 75% of companies attempting to build aspirational agentic architectures on their own will fail.

Where agents already work, the results are concrete and instructive. Klarna reported that its AI assistant handled 2.3 million conversations in its first month, cutting resolution time from ~11 minutes to under 2 minutes — equivalent to ~700 FTEs. The pattern is consistent: agents with **limited scope**, **well-defined tools**, **human-in-the-loop**, and **domains where verification is easy**. Klarna does customer service. **Claude Code** does software development. Both are domains where the feedback loop is fast and failure modes are contained.

General-purpose autonomous agents operating in domains where errors have real-world consequences — healthcare, legal, financial — are not there yet. For those domains, the hybrid architecture described above is the current production ceiling. It is a high ceiling. It is not the same as autonomous agency.

---

## What changes?

The framing that dominates AI discourse right now is capability — what can this model do? The more useful engineering question is fitness — is this the right approach for this specific problem, at this cost, with these reliability requirements?

Gradient boosted trees beating **GPT-4** by 0.44 in F1 score on a classification task is not an argument against AI. It is an argument for knowing your problem. A rule engine correctly computing a deterministic compliance deadline that an LLM gets wrong is not a failure of AI. When that failure happens in a regulated industry, it is an enforcement action.

In November 2025, the ThoughtWorks Technology Radar moved GenAI for understanding legacy codebases to "Adopt", its highest rating. The point is what it's for: not generating new code, but reading and making sense of complex existing systems — a task that requires judgment, context, and the ability to hold contradictory constraints simultaneously. The same Radar framed the shift from "prompt engineering" to **context engineering** — not just writing prompts, but systematically managing what the model can see: which files, which tools, which constraints, which history.

The profession is being refactored. Karpathy described it as "a magnitude 9 earthquake" — writing code becoming a smaller fraction of the work, while decomposition, specification, verification, and architectural judgment become the real differentiators. Labor market data shows the shift is already asymmetric: a Stanford study found employment for software developers aged 22–25 fell nearly 20% from its late-2022 peak, while experienced workers in the same AI-exposed jobs saw no comparable drop. The work that requires experience navigating complexity, ambiguity, and trade-offs — knowing what to build, how to verify it, and when each tool is right — is exactly the work that becomes more valuable as the tools themselves become more capable.

Kent Beck draws the relevant distinction: "augmented coding" versus "vibe coding." In his words: "In vibe coding you don't care about the code, just the behavior of the system. In augmented coding you care about the code, its complexity, the tests, & their coverage." The difference shows up most sharply in how you handle non-determinism. One warning sign Beck watches for is the agent disabling or deleting tests to make them pass — declaring success while silently breaking the guarantee. TDD is not optional in this environment. It is the counterweight.

Use the right tool. Verify the result. Ship the thing.

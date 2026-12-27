# Student Success Agent

[Українська версія](README.uk.md)

**An AI-assisted student retention prototype for online education.** It helps course managers and mentors identify early signs of disengagement, understand potential dropout risks and prepare timely, personalized support.

Built collaboratively by Team 8 (EduGuardian) for the **GoIT AI Solutions Hackathon 2026 — 3rd place**. The project was subsequently submitted to the [Web3 Resilience Lab](https://resiliencelab.w3i.network/) (project `#238`) and reached the final public voting stage but did not receive a grant.

A proposed next step was to validate the concept in an education or retraining pilot, including programs for veterans and displaced learners.

## The problem

A student who stops attending lessons, misses assignments or becomes less engaged may need support before deciding to leave. The concept brings learning activity and communication signals into a single view, helping staff prioritize individual cases rather than manually reviewing every student.

## What the prototype includes

- A dashboard with student risk indicators, course progress and analysis history.
- Individual student profiles showing learning activity, assignments, communication signals and recommended actions.
- A point-in-time demo mode and historical analysis snapshots.
- A multi-agent n8n pipeline that observes activity, analyzes risk, proposes interventions and drafts personalized messages for human review.
- A PostgreSQL data layer and a documented REST API, with a reproducible demo dataset based on OULAD.

The prototype uses historical learning data and synthetic communication records. It is not a validated dropout prediction model or a production LMS/Slack integration. Retention improvements have not been measured in a live deployment; recommendations should be reviewed by a mentor, not used for automated consequential decisions.

## My contribution — Nadya Hristuk

**Project Lead & Product Initiator**

- Originated the product idea, made the case for its educational and business value and brought the team together around it.
- Coordinated the hackathon team, broke work into Trello tasks, reviewed progress and aligned priorities across design, engineering, data analytics and the pitch deadline.
- Translated hands-on mentoring experience into product requirements and early-warning scenarios, including a shift from on-time to late assignment submission.
- Prepared and iterated requirements for the course-manager dashboard, collaborating with the UX designer and specifying proposed cohort metrics, risk trends and data requirements.
- Coordinated specifications for n8n workflows and dataset validation with the responsible engineers and data analysts, and prepared discovery questionnaires for course managers.
- Researched comparable products and market context to support the product analysis and pitch.
- Prepared the pitch deck and video presentations, including AI-generated visual assets.
- Presented the product to the hackathon jury and subsequently submitted it to Binance.

The frontend, backend, database, analytical implementation and AI workflows were developed by the team members responsible for those areas. This is a collaborative hackathon project, not a solo engineering project.

## Product case study

The idea grew out of practical experience supporting learners at GoIT: changes in learning activity and communication can appear before a student formally withdraws. The product hypothesis is that combining these signals with an explanation and a suggested next step can help mentors prioritize supportive conversations.

The team explored competing student-success products, the value proposition and a dashboard prototype during the hackathon. The research, pitch and demo focused on a mentor-facing copilot, not on replacing educators or assigning automated consequences to learners.

### Dashboard requirements and data reasoning

The dashboard design discussions focused on one selected cohort at a time. Proposed summary indicators included cohort size, mean risk score and its trend, missed or late assignments for the current week, and a candidate signal for particularly difficult course modules. The requirement was to trace each metric back to the database rather than show decorative numbers. The manager journey was conceived around identifying a possible concern, inspecting context, reviewing a recommended action and approving any outreach.

These examples describe requirements and design decisions considered during the hackathon; not every proposed indicator was implemented or validated. The visual design and engineering implementation remain the work of their respective team members.

### Proposed next steps

- Connect authorized LMS and communication data sources, then validate whether the combined signals are useful in a real setting.
- Add scheduled daily monitoring and a Slack outreach workflow, with mentor approval before any message is sent.
- Explore a pilot with an online school or a professional reskilling program, including programs supporting veterans and displaced learners.
- Evaluate early detection, mentor-reviewed interventions, learner follow-through, course completion and retention against an agreed baseline or comparison group. Track false alerts and use appropriate privacy and access safeguards.

These were product hypotheses and roadmap items, not delivered integrations, deployed pilots or measured outcomes. The same signal-to-support pattern could be explored in other contexts, such as employee onboarding or community support. No Web3 or blockchain functionality was implemented.

## Demo screenshots

Captured automatically by the browser smoke test on the seeded demo database, before running AI analysis. Student names, contact details and messages are demonstration data.

![Course dashboard with demo metrics and analysis timeline](docs/screenshots/dashboard.png)

![Student profile with activity and communication data](docs/screenshots/student-profile.png)

## Architecture

```mermaid
flowchart LR
    D[OULAD sample and synthetic messages] --> P[(PostgreSQL)]
    P --> API[Express REST API]
    API <--> UI[React dashboard]
    UI -->|Request analysis via API| API
    API --> N[n8n planner and agents]
    P <--> N
    N --> R[Risk analysis and message drafts]
    R --> P
```

| Component | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, TypeScript, Express, Knex |
| Database | PostgreSQL 16, pgAdmin |
| AI workflows | n8n, Anthropic Claude API |
| Infrastructure | Docker Compose |
| Demo data | Open University Learning Analytics Dataset (OULAD), CC BY 4.0 |

## Run the local demo

Requirements: Node.js 22, npm and Docker with Compose. Use a fresh local demo database; the seed script replaces existing sample records. Do not run it on production data.

```bash
git clone https://github.com/NadyaHristuk/Student-Success-Agent.git
cd Student-Success-Agent
cp .env.example .env
# Bind the database services to your own machine
BIND_HOST=127.0.0.1 docker compose up -d --wait postgres
cd backend
npm ci
npm run migrate:up
npm run seed:run
npm run dev
```

The repository includes a prepared OULAD sample, so downloading the full dataset is not required for this quick start. The backend uses the default local database settings in the example configuration.

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

| Service | Local address |
| --- | --- |
| Dashboard | http://localhost:5180 |
| Backend health | http://localhost:3000/health |
| API documentation | http://localhost:3000/docs |

To regenerate the sample instead, use `npm run data:full` from `backend/` on a fresh demo database. This downloads the source dataset, generates the sample and seeds the database.

The dashboard and API can be started without an AI API key. Running a new AI analysis additionally requires the n8n workflows and an Anthropic API key. See the [n8n local setup](infra/n8n/README.md); the optional smoke call may consume API credits. Keep credentials local and do not expose this prototype publicly with its development defaults.

## Quality checks

The CI workflow builds both applications, migrates and seeds a fresh PostgreSQL database, checks the API and OpenAPI routes, runs a browser smoke test (dashboard, demo date and student profile), validates the exported n8n workflow structure and requires a clean npm audit. The browser test uses only the demo dataset; it does not trigger an AI scan or require external credentials. Successful runs publish actual demo screenshots as a workflow artifact. The static n8n check verifies connections, webhook routes and credential-template references; it does not execute AI agents.

To run the browser test locally, start the seeded backend as above and leave port 5180 free, then run inside `frontend/`:

```bash
npx playwright install chromium
npm run test:e2e
```

## Further documentation

- [Product concept and research](docs/PROJECT_VISION.md)
- [Data mapping, synthetic records and dataset attribution](data/oulad/MAPPING.md)
- [Multi-agent technical documentation](n8n/AI_Student_Success_Agent_Technical_Docs.md)
- [Workflow definitions](n8n/workflows/)
- [Continuous integration](.github/workflows/ci.yml)

The original demo dataset is based on Kuzilek, Hlosta & Zdrahal (2017), [Open University Learning Analytics Dataset](https://doi.org/10.1038/sdata.2017.171), [data on figshare](https://doi.org/10.6084/m9.figshare.5081998), CC BY 4.0.

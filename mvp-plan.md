# MVP Plan: TAC Ecosystem Intelligence Hub

## Description
A live demo of the Activation + Seeding agents: an AI-powered portfolio dashboard that surfaces blind spots and visualizes resource flows across the Fund of Funds ecosystem.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS + Recharts
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Activation Agent — Claude-powered analysis panel that ingests portfolio KPIs and founder reflections, then surfaces blind spots, redundancies, and underserved areas as ranked insight cards
2. Seeding Flow Visualizer — interactive Sankey diagram showing capital, knowledge, and talent moving between portfolio entities, with click-through to redirect suggestions for winding-down projects
3. Portfolio Dashboard — KPI overview cards per fund/company with health scores, stage tags, and mission alignment indicators
4. AI Chat Interface — ask natural-language questions about the portfolio ('which sectors are over-concentrated?') backed by Claude with structured DB context
5. Insight Feed — persistent log of AI-generated observations with status (new / actioned / dismissed) so the investment team can track ecosystem intelligence over time

## Pages
- Dashboard
- Activation
- Seeding
- Portfolio
- Insights

## API Endpoints
- GET /api/portfolio
- GET /api/portfolio/:id
- POST /api/activation/analyze
- GET /api/seeding/flows
- POST /api/seeding/flows
- GET /api/insights
- PATCH /api/insights/:id
- POST /api/chat

## Data Models
### PortfolioCompany
Fields: id, name, sector, stage, missionTags, capitalDeployed, kpisJson, status, createdAt

### ResourceFlow
Fields: id, fromEntityId, toEntityId, resourceType, amount, note, createdAt

### Insight
Fields: id, agentType, category, title, body, relatedEntityIds, status, createdAt

### FounderReflection
Fields: id, companyId, content, source, createdAt

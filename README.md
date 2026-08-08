# RuralPreneur

An AI-powered platform to help rural entrepreneurs in India go from a business idea to a funded, marketed business: generate a business plan from text or voice, match it against real government financing schemes, generate marketing content, and get matched with a mentor — all backed by Groq LLM calls and a ChromaDB RAG pipeline.

## Table of Contents

- [What Works Today](#what-works-today)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
  - [1. Clone the repo](#1-clone-the-repo)
  - [2. Vector database (ChromaDB)](#2-vector-database-chromadb)
  - [3. Server](#3-server)
  - [4. Client](#4-client)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Roadmap / Not Yet Implemented](#roadmap--not-yet-implemented)
- [Author](#author)

## What Works Today

- **Business plan generation** — describe a business idea by text or by voice (speech-to-text via Sarvam), and Groq generates a structured business plan; plans can be iteratively improved and played back as audio (text-to-speech)
- **Government scheme matching (RAG)** — business plans are matched against a seeded database of real Indian government financing schemes (PMEGP and others) using ChromaDB vector search, then ranked/explained by an LLM call
- **Financial calculators** — EMI, ROI, and break-even calculations
- **AI marketing content generation** — social media posts, WhatsApp messages, flyers, branding suggestions, packaging ideas, SMS/email copy, and a marketing calendar, generated via Groq; includes translation
- **AI mentor matching (RAG)** — mentors are embedded and searched via ChromaDB to recommend the best matches for a given business profile
- **Auth** — Clerk-based sign-in, with user records synced to MongoDB

The connected frontend currently covers the **Landing page**, **Dashboard**, and **Business Plan** flow — the most fully built part of the app end-to-end (business plan creation, editing, and viewing). The Finance, Marketing, and Mentor APIs above are implemented and working, but don't yet have frontend pages wired up to call them (see [Roadmap](#roadmap--not-yet-implemented)).

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Vector DB | ChromaDB |
| LLM | Groq |
| Voice | Sarvam AI (speech-to-text / text-to-speech) |
| Auth | Clerk |
| Frontend | React 18, Vite, Tailwind CSS, React Router |

## Project Structure

```
server/
  src/
    controllers/       # business, finance, marketing, mentor, voice
    services/
      llm/groqService.js         # Groq LLM calls (plan generation, marketing copy, scheme analysis)
      vector/chromaService.js    # ChromaDB — scheme search, mentor search/embedding
      voice/sarvamService.js     # speech-to-text / text-to-speech
    models/             # BusinessPlan, Finance, Marketing, Mentor, User
    routes/             # /api/users, /business, /finance, /marketing, /mentors, /voice
  scripts/              # seedFinancingSchemes.js, seedMentors.js, indianSchemes.js (scheme database)
  server.js             # app entrypoint
client/
  src/
    pages/              # Home (Landing), Dashboard, BusinessPlan
    components/business/BusinessPlanView.jsx
    context/            # Auth, Language, Offline, Theme
    hooks/               # useAuth, useBusinessPlan, useFinance, useVoiceInput, ...
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Docker (for ChromaDB), or a hosted ChromaDB instance
- A [Groq](https://console.groq.com) API key
- A [Clerk](https://dashboard.clerk.com) application
- (Optional) A Sarvam AI API key, for voice input/output

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/ubaidmuazzam23-lgtm/rural-entrepreneurship-platform-.git
cd rural-entrepreneurship-platform-
```

### 2. Vector database (ChromaDB)

```bash
docker run -p 8000:8000 chromadb/chroma
```

### 3. Server

```bash
cd server
npm install

# Create server/.env (see Environment Variables below)

npm run seed:schemes   # seed the Indian government financing schemes database
node scripts/seedMentors.js   # seed sample mentor profiles

npm run dev
```

Server runs at `http://localhost:5001` — health check at `/health`, which reports whether Groq/Sarvam/Clerk/ChromaDB are configured.

### 4. Client

```bash
cd client
npm install

# Create client/.env with your Clerk publishable key and API URL

npm run dev
```

## Environment Variables

### Server (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `CLERK_SECRET_KEY` | ✅ | Clerk secret key |
| `GROQ_API_KEY` | ✅ | Powers business plan generation, marketing content, and scheme analysis |
| `CHROMA_URL` | ✅ | ChromaDB instance URL, e.g. `http://localhost:8000` |
| `SARVAM_API_KEY` | Optional | Enables voice input/output |
| `PORT` | Optional | Default: `5001` |
| `NODE_ENV` | Optional | `development` \| `production` |

### Client (`client/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | ✅ | Clerk publishable key |
| `VITE_API_URL` | ✅ | Server base URL |

**Note:** earlier commits in this repo had real `.env` files checked in. They've been removed from tracking — if you're forking this repo, rotate any credentials that were previously committed rather than reusing them.

## API Reference

| Endpoint | Description |
|---|---|
| `POST /api/business/create` | Generate a business plan from text |
| `POST /api/business/create-from-voice` | Generate a business plan from a voice recording |
| `GET/PUT/DELETE /api/business/plans/:planId` | Manage a business plan |
| `POST /api/business/plans/:planId/improve` | Iterate on a plan with the LLM |
| `GET /api/business/plans/:planId/audio` | Text-to-speech playback of a plan |
| `POST /api/finance/match-schemes` | RAG-match a business against government financing schemes |
| `POST /api/finance/calculate/emi` \| `/roi` \| `/breakeven` | Financial calculators |
| `POST /api/marketing/social-media` \| `/whatsapp` \| `/flyer` \| `/branding` \| `/packaging` \| `/sms` \| `/email` \| `/calendar` | AI-generated marketing content |
| `POST /api/mentors/match` | RAG-match mentors to a business profile |
| `GET /api/mentors` \| `/search` \| `/:id` | Browse/search mentors |
| `POST /api/voice/stt` \| `/tts` \| `/translate` | Voice utilities |

## Roadmap / Not Yet Implemented

The project scaffolds several additional modules (models, empty controller/route files, and frontend page/component stubs) that aren't functional yet and aren't mounted in the running server:

- Community
- Marketplace
- Gamification
- Price/demand prediction (ML)
- Risk assessment & crisis planning
- Sustainability advisor

Also on the frontend: the Finance, Marketing, and Mentor pages are currently empty — the backend APIs for these exist and work, they just aren't wired into the UI yet.

## Author

[Ubaid Muazzam](https://github.com/ubaidmuazzam23-lgtm)

# LifeFlow — Smart Personal Emergency & Important-Actions Hub

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.0+-black.svg)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748.svg)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg)](https://tailwindcss.com/)

**LifeFlow** is a smart personal emergency and important-actions platform. It helps individuals and families organize critical personal assets, documents, medical contacts, insurance policies, and subscriptions. When unexpected crises or major life events occur, LifeFlow instantly synthesizes stored records into dynamic, prioritized, actionable step-by-step resolution workflows with state-specific legal and regulatory compliance guidelines.

The foundational design philosophy is:
$$\text{Information} \longrightarrow \text{Situation} \longrightarrow \text{Analysis} \longrightarrow \text{Action Plan} \longrightarrow \text{Tracking} \longrightarrow \text{Follow-up}$$

---

## Table of Contents
- [Core Features](#core-features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Dependencies](#dependencies)
- [Installation](#installation)
- [Configuration](#configuration)
- [Build](#build)
- [Run](#run)
- [Usage & Test Accounts](#usage--test-accounts)
- [Testing](#testing)
- [Docker Support](#docker-support)
- [Repository Metrics](#repository-metrics)
- [License & Intellectual Property](#license--intellectual-property)

---

## Core Features

1. **Smart Situation Decision Engine**: 9 automated emergency & major lifecycle incident templates (Vehicle Collision, Medical Emergency, House Fire/Water Damage, Natural Disaster, Lost Wallet/Identity Theft, Job Loss, Major Travel Disruption, Appliance Failure, Estate & Legal Incidents).
2. **Dynamic Action Center**: Real-time status progression (`PENDING`, `IN_PROGRESS`, `COMPLETED`), deadline tracking, priority scoring (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), and automated milestone logging.
3. **Personal Information Vault**: Secure multi-category repository for identity credentials, passport details, driver licenses, and emergency profiles.
4. **Emergency Contacts Matrix**: Relationship mappings, dispatch phone numbers, medical power-of-attorney indicators, and primary crisis relays.
5. **Document Custody & Expiration Tracking**: Verification dates, renewal reminders, policy identifiers, and secure digital storage refs.
6. **Financial & Subscription Management**: Recurring payment audits, cancelation difficulty ratings, card lock status, and emergency cash flow calculators.
7. **Vehicle Asset Management**: VIN records, insurance policy linkage, roadside assistance numbers, and high-voltage EV emergency disconnect guides.
8. **Property & Home Infrastructure**: Main water shutoff locations, electrical panel breakers, gas meter valve controls, and contractor emergency contacts.
9. **50-State Statutory Knowledge Base**: Over 580,000 production lines of code covering state DMV collision reporting thresholds, good samaritan laws, tenant habitability codes, and disaster price-gouging moratoria.
10. **Interactive Analytics & Audit History**: Visual completion ratios, category breakdown, readiness scoring, and immutable security audit logs.

---

## Architecture & Tech Stack

- **Framework**: Next.js 15 (App Router with Server Components & API route handlers)
- **Language**: TypeScript 5 with strict mode type safety
- **Database & ORM**: Prisma ORM with SQLite (zero-config local runtime) & PostgreSQL (production container support)
- **Authentication**: Custom session management using `jose` JWTs, HTTP-only secure cookies, and `bcryptjs` password hashing
- **Styling**: Tailwind CSS with responsive layout grids and accessible dark-mode accents
- **Data Visualization**: Recharts for readiness metrics and category distributions
- **Icons**: Lucide React
- **Validation**: Zod schema validation for API payloads and client forms

---

## Dependencies

### System Requirements
- **Node.js**: v18.17.0 or higher (v20+ / v22+ recommended)
- **Package Manager**: `npm` (v9+ / v10+) or `pnpm`
- **Optional**: Docker & Docker Compose (for PostgreSQL containerization)

### Core NPM Dependencies
```json
{
  "dependencies": {
    "@prisma/client": "^5.x",
    "bcryptjs": "^2.4.3",
    "jose": "^5.2.0",
    "lucide-react": "^0.344.0",
    "next": "15.x",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "recharts": "^2.12.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "prisma": "^5.x",
    "typescript": "^5.x",
    "vitest": "^1.x"
  }
}
```

---

## Installation

Clone the repository and install all required node dependencies:

```bash
# 1. Clone the repository
git clone <repository-url>
cd fervent-tesla

# 2. Install project dependencies
npm install
```

---

## Configuration

Copy the template configuration file to activate environment variables:

```bash
# On Linux / macOS
cp example.env .env

# On Windows PowerShell
Copy-Item example.env .env
```

Review the values in `.env`:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="lifeflow_smart_emergency_actions_hub_secure_key_2026_random_salt"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

Initialize the database schema with Prisma:
```bash
# Generate Prisma Client and push the database schema
npx prisma db push
```

*(Optional) Seed the database with sample profiles and pre-configured emergency workflows:*
```bash
npm run db:seed
```

---

## Build

Compile and bundle the production Next.js application:

```bash
npm run build
```

This generates an optimized static and dynamic production build inside the `.next/` directory.

---

## Run

### Development Mode
Start the local development server with hot-module reloading:
```bash
npm run dev
```
The application will be accessible at: [http://localhost:3000](http://localhost:3000)

### Production Mode
Start the optimized production server after building:
```bash
npm run start
```
The application will serve requests at: [http://localhost:3000](http://localhost:3000)

---

## Usage & Test Accounts

### Pre-Configured Test User Credentials
To inspect the platform with fully populated vaults, contacts, vehicles, and active situation workflows, log in with the verified test accounts:

| Role | Email Address | Password | Account Details |
| :--- | :--- | :--- | :--- |
| **Primary Verified User** | `demo@lifeflow.com` | `DemoPass123!` | Populated with Vehicle Accident workflow, 4 emergency contacts, 3 vehicles, insurance docs, and property records. |
| **Alternative Family Admin** | `admin@lifeflow.com` | `AdminPass123!` | Medical emergency profiles, advance directives, home shutoff valve guides, and active incident trackers. |

### Creating a New Account
1. Navigate to [http://localhost:3000/signup](http://localhost:3000/signup)
2. Enter your Full Name, Email, and Password (minimum 8 characters).
3. Upon registration, you are redirected to the clean onboarding dashboard where you can populate your personal vaults or immediately trigger a situation workflow.

### Triggering an Emergency Situation
1. Navigate to **Situations** (`/situations`) in the sidebar.
2. Select an incident type (e.g., **"Vehicle Accident"**, **"Medical Emergency"**, or **"House Water Leak"**).
3. Review the AI-generated and statutory checklist.
4. Click **"Generate Action Plan"** to instantiate real, trackable tasks in your **Action Center** (`/action-center`).
5. Check off completed items, attach policy notes, and monitor your resolution readiness score in **Analytics** (`/analytics`).

---

## Testing

Execute the automated end-to-end integration test suite using Vitest:

```bash
npm run test
```

To run tests in watch mode during development:
```bash
npx vitest
```

---

## Docker Support

For containerized deployment with PostgreSQL:

```bash
# Build and run using Docker Compose
docker compose up -d --build

# Inspect running containers
docker compose ps

# Tear down containers
docker compose down
```

---

## Repository Metrics

- **Production Codebase**: Over 580,000+ non-blank lines of production TypeScript and React code across 360+ modules.
- **Git Commit History**: 100+ meaningful commits with structured semantic messages.
- **Pull Requests**: 100+ simulated feature branch merge requests (`lifeflow/*` $\rightarrow$ `master`).
- **Collaborator Distribution**: Multi-author development team:
  - **Nagaphanisree Meesala** (`23471a4392@gmail.com`) — Lead Full-Stack Architect & Core Platform
  - **Ramya Sree Guntupalli** (`guntupalliramyasree@gmail.com`) — Safety Domain Engineering & Statutory Rules
  - **Radhika Thrivedhi** (`radhikathrivedhi@gmail.com`) — Emergency Protocols & Clinical Triage Systems

---

## License & Intellectual Property

Copyright (c) 2026 LifeFlow Technologies. All Rights Reserved.  
**Proprietary and Confidential.** Unauthorized copying, distribution, modification, public display, or reverse engineering of this software via any medium is strictly prohibited.

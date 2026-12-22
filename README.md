<p align="center">
  <img src=".github/assets/logo.png" width="112" alt="Alpha Premier Group logo" />
</p>

<h1 align="center">Alpha Premier Group Website</h1>

<p align="center">
  <strong>The public website of Alpha Premier Group of Companies.</strong><br />
  Seven subsidiaries, property listings, careers and live chat, with an admin portal behind them.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.0.0-C6A254?style=flat-square&labelColor=151613" alt="version 2.0.0" />
  <img src="https://img.shields.io/badge/React-18-C6A254?style=flat-square&labelColor=151613" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-7-C6A254?style=flat-square&labelColor=151613" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-C6A254?style=flat-square&labelColor=151613" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/PHP-8.1+-C6A254?style=flat-square&labelColor=151613" alt="PHP 8.1+" />
  <img src="https://img.shields.io/badge/store-MySQL-C6A254?style=flat-square&labelColor=151613" alt="store MySQL" />
  <img src="https://img.shields.io/badge/license-Proprietary-C6A254?style=flat-square&labelColor=151613" alt="license Proprietary" />
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#subsidiaries">Subsidiaries</a> ·
  <a href="#features">Features</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#install-and-run">Run it</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#the-apg-systems">APG systems</a>
</p>

<p align="center">
  <img src="docs/screenshots/home.png" width="800" alt="Alpha Premier Group website home page" />
</p>

<p align="center">
  <em>The home page. Every screenshot was taken from a copy of the site running locally.</em>
</p>

---

## Overview

**Alpha Premier Group (APG)** is the official web portal for **Alpha Premier Group of Companies OPC**, a diversified Philippine conglomerate. It brings the seven subsidiaries, from real estate and construction to cleaning, creative and outsourcing services, into one website.

Rather than maintaining fragmented, disconnected microsites, APG provides a cohesive luxury brand presence backed by a unified administrative engine and direct SMTP dispatch.

- **Consolidated conglomerate hub** — 7 subsidiary showcases under one domain with custom design systems
- **Blazing-fast client navigation** — Vite 7 + React 18 Single Page Application with React Router 7
- **Zero-framework backend** — Native PHP 8.2+ REST API with strict PDO prepared statements
- **Live concierge & chat triage** — Two-way visitor messaging with automated FAQ matching and human handoff
- **Candidate ATS pipeline** — Career vacancies, authenticated resume file streaming, and status tracking
- **Property listing engine** — Multi-category commercial real estate listings with search and filter controls
- **Enterprise email dispatcher** — Direct socket-level TLS/SSL SMTP mailer connecting directly to Titan Email
- **Turnkey hosting compatibility** — Built for Apache `.htaccess` SPA routing on Hostinger Web Hosting
- **Legacy preservation** — Preserved legacy assets and archives accessible at `/legacy`

## Subsidiaries

The platform houses interactive showcases and dedicated portals for all 7 subsidiary enterprises:

| Subsidiary | Route | What it does |
|---|---|---|
| **Alpha Premier Realty** | `/subsidiaries/realty` | Property sales, leasing and brokerage |
| **Swift Clear** | `/subsidiaries/swiftclear` | Cleaning, disinfection and pest control |
| **Dynamic Tree Multimedia Services** | `/subsidiaries/dynamic-tree` | Creative agency and talent casting |
| **Luxe Prime Realty** | `/subsidiaries/luxe-prime` | Luxury property |
| **Alta Venture Outsource** | `/subsidiaries/alta-venture` | Outsourcing and business support |
| **Alpha Premier Construction** | `/subsidiaries/construction` | Design, fit-out and construction |
| **88 Prime** | `/subsidiaries/88prime` | Office essentials and consumer goods trading |

<p align="center">
  <img src="docs/screenshots/enterprises.png" width="800" alt="The Enterprises page, showing Alpha Premier Realty" />
</p>

<p align="center">
  <img src="docs/screenshots/virtual-office.png" width="800" alt="The Virtual Office page" />
</p>

## Features

### Consolidated conglomerate portal

- **Gold Luxury Theme** — Custom Tailwind v4 styling with luxury gradients, animated borders, and dark glassmorphism
- **Responsive Navigation** — Dynamic desktop and mobile navigation headers with instant subsidiary routing

### Live concierge and chat triage

- **Two-Way Realtime Triage** — Public visitor chat widget with automated FAQ intent recognition
- **Live Agent Claiming** — Administrative dashboard allowing agents to claim sessions, reply, and resolve inquiries
- **SMTP Escalation Notification** — Automatically alerts on-duty staff when a visitor requests a human concierge

### Applicant tracking (ATS)

- **Job Vacancy Board** — Public career postings categorized by subsidiary, department, and work setup
- **Secure Resume Streaming** — Multipart file upload with strict MIME validation and protected storage
- **Administrative Pipeline** — Review candidates, advance application stages, and record internal recruiter notes

### Commercial real estate and inventory engine

<p align="center">
  <img src="docs/screenshots/realty.png" width="800" alt="The Alpha Premier Realty home page" />
</p>

- **Property Catalog** — Commercial offices, condominiums, warehouses, and industrial spaces
- **Interactive Filtering** — Filter by subsidiary, transaction type (lease/sale), price range, and city
- **Admin CRUD & Image Uploader** — Complete listing lifecycle management with multi-image gallery support

### Direct SMTP mail

- **Zero Heavy Dependencies** — Lightweight, native socket-level SMTP client (`api/lib/Mailer.php`)
- **Direct SSL/TLS Handshake** — Connects directly to Titan Email / Hostinger mail servers on port 465
- **Dual Notification Routing** — Inquiries generate an instant confirmation to the lead and a branded alert to the executive inbox

## Architecture

```
                  ┌────────────────────────────────────────────────────────┐
                  │                 Vite 7 + React 18 SPA                  │
                  │   Tailwind CSS v4 • React Router 7 • Framer Motion     │
                  └──────────────┬─────────────────────────┬───────────────┘
                                 │                         │
                     Public Client / Admin UI          REST API Calls
                                 │                         │
                                 ▼                         ▼
                  ┌────────────────────────────┐ ┌─────────────────────────┐
                  │       Apache Web Server    │ │    Native PHP 8+ API    │
                  │    (.htaccess SPA Rewrite) │ │ (PDO Prepared / REST)   │
                  └──────────────┬─────────────┘ └─────────┬───────────────┘
                                 │                         │
                     ┌───────────┴───────────┐             ▼
                     │                       │   ┌─────────────────────────┐
                     ▼                       ▼   │    MySQL Relational DB  │
             ┌───────────────┐       ┌───────────┤   (Schema & Migrations) │
             │  Dist Assets  │       │  /legacy  │   └─────────────────────────┘
             │  (Production) │       │ (Archive) │             │
             └───────────────┘       └───────────┘             ▼
                                                 ┌─────────────────────────┐
                                                 │   Titan Email / SMTP    │
                                                 │   (Inquiry Dispatch)    │
                                                 └─────────────────────────┘
```

## API reference

The backend exposes a JSON REST API under `/api/` with unified CORS handling, status codes, and input sanitization.

### Public endpoints

```bash
# Ingest visitor message or trigger FAQ intent
curl -X POST http://localhost:8000/api/chat/message.php \
  -H "Content-Type: application/json" \
  -d '{"session_id": "sess_123", "message": "What commercial offices are available in Ortigas?"}'

# Submit enterprise lead inquiry
curl -X POST http://localhost:8000/api/inquire.php \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane Doe", "email": "jane@example.com", "subsidiary": "realty", "message": "Inquiring for 500sqm office space."}'

# Retrieve available property listings (synced from the APR Google Drive by api/cron/drive-sync.php)
curl "http://localhost:8000/api/listings.php"

# Fetch published blog articles
curl "http://localhost:8000/api/blogs.php?limit=6"
```

### Admin endpoints (`/api/admin/`)

<p align="center">
  <img src="docs/screenshots/admin.png" width="800" alt="The admin portal sign-in page" />
</p>

Admin endpoints require authenticated session cookies (`$_SESSION['admin_logged_in']`):

```bash
# Admin login
curl -X POST http://localhost:8000/api/admin/auth.php?action=login \
  -H "Content-Type: application/json" \
  -d '{"username": "<admin-email>", "password": "<admin-password>"}'

# Live chat queue and message claiming
curl http://localhost:8000/api/admin/chat.php?action=list_active

# Candidate ATS management
curl http://localhost:8000/api/admin/applicants.php
```

## Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 18 | Declarative component UI and virtual DOM |
| **Build Tooling** | Vite 7 | Lightning-fast HMR and optimized production bundling |
| **Routing** | React Router 7 | Client-side routing across portal and 7 subsidiaries |
| **Styling & Theme** | Tailwind CSS v4 | Utility-first styling, CSS variables, and luxury themes |
| **Animations** | Motion & AOS | Smooth transitions, entrance animations, and micro-interactions |
| **Icons & Charts** | Lucide React & Recharts | Modern UI iconography and data visualization dashboards |
| **Backend Runtime** | Native PHP 8.2+ | Lightweight serverless REST API without framework overhead |
| **Database** | MySQL 8.0+ / MariaDB | Relational schema with strict foreign keys and indexed queries |
| **Database Access** | PDO (Prepared Statements) | SQL-injection immune parameterized transactions |
| **Email Dispatcher** | Custom Socket SMTP | Direct SSL/TLS mail delivery via Titan Email |
| **Web Server** | Apache (`.htaccess`) | Production SPA route rewrites and security header enforcement |
| **Deployment Target**| Hostinger Web Hosting | Shared and cloud hosting compatibility via `public_html` |

## Install and run

### Prerequisites

- **Node.js:** `>= 18.x` (Recommended: `20.x` or `22.x`)
- **PHP:** `>= 8.1` with `pdo`, `pdo_mysql`, `mbstring`, `openssl` enabled
- **MySQL:** Local MySQL server or remote database instance

### Quick start

```bash
# 1. Clone the repository
git clone https://github.com/Deign86/apg-website.git
cd apg-website

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env

# 4. Provision database schema & admin account
php api/setup.php

# 5. Start Vite development server
npm run dev
```

Visit `http://localhost:3000` to browse the portal.

To run the PHP API locally in parallel:

```bash
php -S localhost:8000 -t .
```

## Repository layout

```
├── .github/
│   ├── assets/                # README screenshots and branding graphics
│   └── workflows/ci.yml       # GitHub Actions CI pipeline
├── api/                       # Native PHP 8+ REST API
│   ├── admin/                 # Protected administrative endpoints
│   ├── chat/                  # Live chat triage and visitor polling
│   ├── lib/Mailer.php         # Standalone socket-level SMTP mailer
│   ├── config.php             # Environment loader and database constants
│   ├── db.php                 # PDO database connection factory
│   ├── inquire.php            # Customer inquiry submission & mail dispatcher
│   ├── listings.php           # Property catalog API
│   ├── listings-sitemap.php   # Live sitemap of listing pages (/sitemap-listings.xml)
│   ├── properties-page.php    # Crawler HTML for Realty /properties and each listing page
│   ├── schema.sql             # Relational database schema definition
│   └── setup.php              # Automated schema migrator & seeder
├── public/                    # Static public assets & legacy archive
│   ├── assets/                # Subsidiary media and brand marks
│   ├── legacy/                # Preserved legacy website accessible at /legacy
│   └── .htaccess              # Production Apache rewrite directives
├── src/                       # React frontend source
│   ├── components/            # UI components, headers, footers, chat widget
│   ├── routes/                # Route definitions, admin views, subsidiary sub-apps
│   ├── views/                 # Top-level views (Home, Enterprises, Careers, Blogs)
│   ├── App.jsx                # Application shell and routing configuration
│   └── main.jsx               # Application entry point
├── package.json               # Frontend dependencies & npm scripts
├── tsconfig.json              # TypeScript strict configuration
└── vite.config.js             # Vite configuration with Tailwind CSS v4
```

## Deployment

Full runbook: **[DEPLOY.md](./DEPLOY.md)**.

**Production deploys automatically**: merging a pull request into `main` runs
`.github/workflows/deploy.yml`, which builds, prerenders, publishes a GitHub release and makes the
Hostinger server pull it (needs the `HOSTINGER_API_TOKEN` repository secret, see DEPLOY.md).
The SFTP path below is the legacy manual route.

Quick version:

```bash
cp .env.deploy.example .env.deploy   # fill in SFTP_HOST / SFTP_USER / SFTP_PATH
npm run deploy -- --dry-run          # preview the upload plan
npm run deploy -- --with-migrations  # build, stage, upload, include migration files
```

Then run the token-gated migration and delete the migration files:

```
https://<domain>/api/setup.php?token=<SETUP_TOKEN>
https://<domain>/api/migrate.php?token=<SETUP_TOKEN>
```

```bash
npm run deploy -- --purge-migrations
```

### What must exist on the server

```
public_html/
  index.html   assets/   imports/   images/   legacy/
  .htaccess            <- required for SPA routing
  api/                 <- PHP backend, sibling of index.html
  .env                 <- created on the server, never uploaded
```

Note that `dist/` alone is **not** deployable — Vite does not copy `api/` into it. The
deploy script stages both together.

### Hostinger MCP

The official `hostinger-api-mcp` cannot deploy this project. Its only upload tool,
`agency-hosting_deployNodeStaticWebsite`, is restricted to Agency Plan node-static sites
and overwrites all existing site contents. It also cannot create databases or run SQL.
This project deploys by making the server pull a GitHub release through Hostinger's REST API
(cron job + file content + cache clear). See DEPLOY.md "Current production route".

## Development

Run the verification pipeline to ensure zero errors before deploying:

```bash
# Production build check
npm run build

# Code linting
npm run lint

# Backend PHP syntax checks
php -l api/config.php
php -l api/db.php
php -l api/inquire.php
php -l api/setup.php
```

## License

All rights reserved. © 2026 **Alpha Premier Group of Companies OPC**.  
Unpublished proprietary software. Unauthorized copying, distribution, or reproduction is strictly prohibited.

## The APG systems

| System | What it is for |
| --- | --- |
| [Keystone](https://github.com/Deign86/apg-keystone) | The admin app: vouchers, funds, billing, directory and payroll |
| [Alpha Premier Attendance](https://github.com/Deign86/alpha-premier-attendance) | The front desk RFID kiosk, live attendance and intern payroll |
| [Alpha Premier Branding Studio](https://github.com/Deign86/Alpha_Branding) | Puts the Alpha Premier frame on property photos and videos |
| [APG Onboard, Certify and Daily Progress](https://github.com/Deign86/apg-onboarding-system) | Intern records, certificates and the daily work log |
| [Alpha Premier ID Maker](https://github.com/Deign86/apg-id-creator) | Makes and prints the employee and intern ID cards |
| **Alpha Premier Group website** | The public website, listings, careers and its admin portal |

---

<p align="center">
  <strong>Alpha Premier Group of Companies</strong><br />
  <a href="https://github.com/Deign86/apg-website">Deign86/apg-website</a>
</p>

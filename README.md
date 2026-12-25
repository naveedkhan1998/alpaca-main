<div align="center">

<img src="frontend/public/android-chrome-192x192.png" alt="Alpaca Main Logo" width="76" height="76" />

# Alpaca Main

### Build your market tool. Not the plumbing.

An open-source, full-stack **Alpaca API trading terminal & market-data starter** — with TradingView charts, options chains, historical replay, real-time WebSockets, and Dockerized Django + React infrastructure.

[![GitHub stars](https://img.shields.io/github/stars/naveedkhan1998/alpaca-main?style=for-the-badge&logo=github&color=22C55E)](https://github.com/naveedkhan1998/alpaca-main/stargazers)
[![MIT License](https://img.shields.io/github/license/naveedkhan1998/alpaca-main?style=for-the-badge&color=111111)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/naveedkhan1998/alpaca-main/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/naveedkhan1998/alpaca-main/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-alpaca.mnaveedk.com-22C55E?style=for-the-badge&logo=vercel&logoColor=white)](https://alpaca.mnaveedk.com)

<br />

**[Explore the Live Demo →](https://alpaca.mnaveedk.com)** · **[Quick Start](#quick-start)** · **[Screenshots](#screenshots)** · **[Architecture](#under-the-hood)** · **[Make It Yours](#make-it-yours)**

</div>

<br />

<p align="center">
  <a href="https://alpaca.mnaveedk.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="frontend/public/alpaca-main-graph-dark.png" />
      <source media="(prefers-color-scheme: light)" srcset="frontend/public/alpaca-main-graph.png" />
      <img alt="Alpaca Main interactive candlestick chart, volume, replay controls, and live options chain" src="frontend/public/alpaca-main-graph-dark.png" width="100%" />
    </picture>
  </a>
</p>

---

You have an idea for a market screener, an options research dashboard, or a custom trading workflow. Before you can build what makes it unique, you have to wire up authentication, watchlists, historical candle ingestion, live WebSocket streaming, PostgreSQL storage, background jobs, and a responsive terminal UI.

**Alpaca Main gives you that production-grade starting point out of the box.** It brings a Django REST + Channels backend, a sharp React + TradingView Lightweight Charts frontend, Alpaca market-data pipelines, and Dockerized services together in one extensible Nx monorepo.

> This started as a personal open-source project and unexpectedly became the foundation for real client work. The goal is still the same: give developers a serious head start. **MIT licensed — free to use, modify, and build commercial products on.**

---

## Highlights

- **Interactive Terminal Charts** — TradingView Lightweight Charts with candlesticks, volume, presets, historical **bar-by-bar replay**, and configurable indicators (SMA, EMA, WMA, VWMA, RSI, MACD, Bollinger Bands, Keltner Channel, ATR, VWAP, OBV, and more).
- **Integrated Options Chain** — Dense & Greeks views, call/put & ITM/OTM strike filters, expiration switcher, and live spot indicator right beside the chart.
- **14,000+ Searchable Instruments** — Fast symbol/name search, exchange & asset-class filters, tradable/marginable/shortable/fractionable badges, and custom watchlists.
- **Resilient Market-Data Pipeline** — Paginated history, bounded retries, decimal candle storage, fractional crypto volumes, and automatic **SIP-first selection with IEX fallback** when SIP entitlement is unavailable.
- **Self-Correcting Live Candles** — Timestamp-ordered provisional trade candles are replaced by Alpaca's authoritative minute bars and updated bars; higher timeframes rebuild cleanly from stored minutes.
- **Full-Stack Foundation** — User accounts, JWT auth, Google OAuth, Django REST Framework, Django Channels WebSockets, Celery + Beat workers, Redis caching, Flower monitoring, and a `paper_trading` app ready to extend.

For ingestion details and data-refresh behavior, see the [backend market-data documentation](backend/README.md#market-data-handling).

---

## Screenshots

*Screenshots automatically adapt to your GitHub dark or light theme.*

### Instrument Directory & Filtering

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="frontend/public/alpaca-main-instruments-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="frontend/public/alpaca-main-instruments.png" />
  <img alt="Alpaca Main searchable instruments directory with exchange, asset class, and marginability filters" src="frontend/public/alpaca-main-instruments-dark.png" width="100%" />
</picture>

### Asset Overview, Trading Permissions & Margin Profile

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="frontend/public/alpaca-main-asset-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="frontend/public/alpaca-main-asset.png" />
  <img alt="Alpaca Main AAPL asset detail page showing market overview, trading permissions, and margin requirements" src="frontend/public/alpaca-main-asset-dark.png" width="100%" />
</picture>

---

## What You Can Build

| Your idea | The head start you get |
| --- | --- |
| **A personal market terminal** | Watchlists, 14k+ asset search, TradingView charts, options chain, and streaming updates |
| **A research or screening tool** | Historical OHLCV storage, multiple timeframes, and scheduled Celery scans |
| **A strategy research interface** | Built-in chart replay and technical indicators, with room for your own backtesting engine |
| **A custom trading application** | Accounts, JWT auth, DRF APIs, async workers, and a modular React UI |
| **A market-data pipeline** | Alpaca ingestion, paginated backfills, PostgreSQL persistence, and Redis caching |

This is a **boilerplate and working reference application**, not a packaged profitable strategy or a turnkey live-trading system. You bring the domain logic, execution controls, and deployment requirements.

---

## Try It Before You Clone It

**[Open the Live Demo →](https://alpaca.mnaveedk.com)**

| Access | What you can do |
| --- | --- |
| **Guest (no sign-up)** | Explore historical charts, options chains, replay controls, instruments, and example watchlists |
| **Registered** | Create custom watchlists, add or remove assets, and enable real-time streaming updates |

Guest access is read-only and rate-limited to keep the shared demo sustainable. You do **not** need Alpaca credentials to try the demo.

---

## Quick Start

### 1. Prerequisites

- **Node.js 20.19+ or 22.12+** and npm (Vite 8 frontend)
- **Docker & Docker Compose** with the Docker daemon running
- **[uv](https://docs.astral.sh/uv/getting-started/installation/)** for backend dependencies (Python 3.14+)
- **Alpaca API key & secret** for local market-data access

### 2. Clone & Configure

```bash
git clone https://github.com/naveedkhan1998/alpaca-main.git
cd alpaca-main
mkdir -p .envs
```

Create `.envs/.env` with your local configuration:

```dotenv
APCA_API_KEY=YOUR_ALPACA_KEY
APCA_API_SECRET_KEY=YOUR_ALPACA_SECRET_KEY

POSTGRES_DB=alpaca
POSTGRES_USER=postgres
POSTGRES_PASSWORD=CHOOSE_A_LOCAL_DATABASE_PASSWORD
POSTGRES_HOST=postgres
POSTGRES_PORT=5432

REDIS_URL=redis://redis:6379/0
REDIS_CACHE_URL=redis://redis:6379/1
SECRET_KEY=GENERATE_A_RANDOM_SECRET
```

Optional: add an AssetFeed API key to show daily post counts as bars under the daily candles. The key is read by the backend only and never sent to the browser. Without it the chart works as usual and the bars are hidden. The bars are shown to signed-in users only, and the endpoint behind them refuses requests without a login. The bars cover the last 7 days by default; if your key includes more history, set `ASSETFEED_DAYS` to 14, 30, 90, 180 or 365. The data arrives with a delay, so the newest candles may have no bar. If the key is not accepted, asks for more days than it includes, or has no requests left, the panel says so. Answers are cached for 24 hours.

```dotenv
ASSETFEED_API_KEY=YOUR_ASSETFEED_KEY
```

> Keep `.envs/.env` private — **never commit API credentials or secrets**. Stock data automatically checks SIP entitlement first and falls back to IEX if SIP access is denied.

### 3. Install & Launch

```bash
npm install
npm run dev
```

`npm install` checks prerequisites and installs both frontend and backend dependencies. `npm run dev` launches the Vite frontend locally and starts the Dockerized backend services (applying migrations automatically on startup).

| Service | URL |
| --- | --- |
| **Frontend (React + Vite)** | [http://localhost:5173](http://localhost:5173) |
| **Backend API (Django + DRF)** | [http://localhost:8000](http://localhost:8000) |
| **Django Admin** | [http://localhost:8000/admin/](http://localhost:8000/admin/) |
| **Flower (Celery Monitor)** | [http://localhost:5555](http://localhost:5555) |

> **Local-development note:** The startup script creates a default admin account when the database has no users. Change its credentials before exposing the app.

---

## Make It Yours

The repository is organized by feature and service boundary so you can extend it cleanly:

| Path | What to build |
| --- | --- |
| [`frontend/src/features/graphs/`](frontend/src/features/graphs/) | Custom indicators, chart presets, options views, and replay controls |
| [`frontend/src/features/`](frontend/src/features/) | New screens and Redux feature slices |
| [`frontend/src/shared/`](frontend/src/shared/) | Reusable UI primitives and RTK Query API clients |
| [`backend/apps/core/services/`](backend/apps/core/services/) | Market-data ingestion, persistence, and processing services |
| [`backend/apps/core/tasks.py`](backend/apps/core/tasks.py) | Scheduled scans, backfills, and async Celery workflows |
| [`backend/apps/paper_trading/`](backend/apps/paper_trading/) | Simulation and paper-trading execution logic |
| [`backend/apps/`](backend/apps/) | New Django apps for your own domain |

Keep private strategies and credentials separate from anything you publish — the infrastructure is reusable; your alpha does not have to be open source.

---

## Under the Hood

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Redux Toolkit, Tailwind CSS, Radix UI, TradingView Lightweight Charts |
| **Backend** | Django 6, Django REST Framework, SimpleJWT, Django Channels (WebSockets) |
| **Data** | Alpaca Market Data API, PostgreSQL 17, Redis 7 |
| **Async & Jobs** | Celery, Celery Beat, Flower, dedicated market-data WebSocket service |
| **Tooling** | Nx, Docker Compose, npm, uv |
| **Quality** | Pytest, Vitest, Ruff, Black, ESLint, Prettier |

### Data Flow

```mermaid
flowchart LR
    REST[Alpaca REST API] --> Celery[Celery Workers & Beat]
    Stream[Alpaca Live Stream] --> WS[Market-Data WebSocket Service]
    Celery --> PG[(PostgreSQL + Redis)]
    WS --> PG
    PG --> API[Django REST API & Channels]
    API --> UI[React + TradingView Terminal]
```

<details>
<summary>View detailed architecture diagram</summary>

<br />

![Alpaca Main architecture](docs/architecture_diagram.png)

</details>

---

## Everyday Commands

Run these from the repository root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start frontend and Dockerized backend infrastructure |
| `npm run dev:frontend` | Start only the frontend (expects backend running) |
| `npm run dev:backend` | Start backend infrastructure |
| `npm run lint` / `npm run lint:fix` | Lint or auto-fix both frontend and backend |
| `npm run format` / `npm run format:check` | Format or verify formatting (Prettier + Black) |
| `npm run test` / `npm run test:coverage` | Run Vitest + Pytest suites |
| `npm run build` | Production build of the frontend |
| `npm run makemigrations:local` | Generate Django migrations locally |
| `npm run migrate` | Apply migrations in the backend container |
| `npm run docker:logs` / `npm run docker:down` | Follow logs or stop Docker services |

Optional local observability stack (Vector + Loki + Grafana at [localhost:3000](http://localhost:3000)):

```bash
docker compose -f docker-compose.yaml -f docker-compose.local.yaml up -d
```

---

## Contributing & Community

Bug fixes, new indicators, onboarding polish, data-handling improvements, and tests are all welcome! Open an [issue](https://github.com/naveedkhan1998/alpaca-main/issues) or submit a pull request.

If **Alpaca Main** saved you days of boilerplate, consider **starring the repository** — it helps other builders discover the project and motivates continued improvements.

<div align="center">

[![Star History Chart](https://api.star-history.com/svg?repos=naveedkhan1998/alpaca-main&type=Date)](https://star-history.com/#naveedkhan1998/alpaca-main&Date)

</div>

---

## License & Author

Created by **[Naveed Khan](https://github.com/naveedkhan1998)** · [mnaveedk.com](https://mnaveedk.com) · [Email](mailto:naveedkhan13041998@gmail.com)

Released under the [MIT License](LICENSE). Personal and commercial use are welcome; preserve the copyright and license notice when distributing.

*Not affiliated with Alpaca Markets. This is developer tooling, not financial advice. Validate data, test your own logic, and implement appropriate safeguards before using any derived application with real money.*

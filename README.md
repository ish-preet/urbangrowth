# Predictive Urban Growth Modeling for Real Estate Investment

Production-style SaaS platform for identifying future high-growth real estate zones in India using market signals, infrastructure momentum, and ML scoring.

## Stack

- Frontend: React, Recharts, Leaflet Maps, Tailwind utility classes
- Backend: Spring Boot 3, REST APIs, JWT auth, CSV import, scheduler jobs
- Database: PostgreSQL
- ML service: FastAPI, Pandas, scikit-learn, XGBoost fallback
- Deployment: Docker Compose

## What’s Included

- Authenticated SaaS shell with dashboard, map intelligence, zone explorer, and admin control center
- Dashboard insights for:
  - Top Growth Zones
  - Undervalued Areas
  - Rental Yield Leaders
  - Infrastructure Impact Zones
  - Risk Analysis
- Leaflet-based map intelligence with heat circles, clickable markers, popup cards, and city filters
- CSV upload pipeline for zone imports with upload tracking
- Public infrastructure feed ingestion from a seed feed snapshot
- ML scoring service with:
  - bootstrap model training
  - batch prediction endpoint
  - retrain endpoint
  - model persistence
- Scheduler-ready backend jobs for:
  - daily ETL
  - weekly retraining
  - dashboard cache refresh

## Supported Cities

- Mohali
- Chandigarh
- Gurgaon
- Noida
- Bangalore
- Pune

## Repo Layout

- `frontend/` React application
- `backend/` Spring Boot API
- `ml-service/` FastAPI scoring engine
- `database/schema.sql` PostgreSQL schema
- `database/sample-zone-import.csv` sample import template

## Local Run

### Docker Compose

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost`
- Backend API: `http://localhost:8080`
- ML API: `http://localhost:8000`
- PostgreSQL: `localhost:5432`

### Frontend Dev

```bash
cd frontend
npm install
npm run dev
```

### Backend Dev

```bash
cd backend
mvn spring-boot:run
```

### ML Service Dev

```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Demo Credentials

- Admin: `admin` / `admin123`
- Investor: `investor` / `investor123`

These users are seeded automatically by the backend bootstrap service.

## API Overview

### Auth

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`

### Dashboard

- `GET /api/dashboard`
- `GET /api/dashboard?city=Gurgaon`

### Zones

- `GET /api/zones`
- `GET /api/zones/cities`
- `GET /api/zones/{id}`

Filters:

- `city`
- `classification`
- `propertyType`
- `minGrowthScore`
- `maxBuyPrice`
- `search`

### Infrastructure

- `GET /api/infrastructure/projects`

### Admin

- `GET /api/admin/overview`
- `GET /api/admin/uploads`
- `GET /api/admin/jobs`
- `POST /api/admin/imports/zones`
- `POST /api/admin/projects`
- `PUT /api/admin/projects/{id}`
- `POST /api/admin/etl/run`
- `POST /api/admin/ml/retrain`
- `POST /api/admin/cache/refresh`

### ML Service

- `GET /health`
- `GET /model/status`
- `POST /train`
- `POST /predict`
- `POST /predict/batch`

## CSV Import Contract

Recommended columns:

- `city`
- `area`
- `latitude`
- `longitude`
- `property_type`
- `buy_price`
- `rent_price`
- `listings`
- `under_construction`
- `ready_to_move`
- `builder_activity`
- `demand_score`
- `price_trend_12m`
- `price_trend_24m`
- `distance_metro`
- `distance_airport`
- `distance_highway`
- `new_road_score`
- `infra_score`

Use [`database/sample-zone-import.csv`](database/sample-zone-import.csv) as the template.

## Scheduler Jobs

Configured in `backend/src/main/resources/application.properties`:

- `app.jobs.daily-etl-cron`
- `app.jobs.weekly-retrain-cron`
- `app.jobs.cache-refresh-cron`

Default schedules:

- Daily ETL: `0 0 2 * * *`
- Weekly ML retrain: `0 0 4 * * SUN`
- Cache refresh: `0 */30 * * * *`

## Notes

- The backend seeds default zones and demo users on startup if the database is empty.
- The ML service persists its trained model under `ml-service/artifacts/`.
- The frontend is routed as a SPA and proxied to the backend through Nginx in Docker.

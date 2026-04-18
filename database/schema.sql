-- ============================================================
-- Predictive Urban Growth Modeling for Real Estate Investment
-- PostgreSQL schema
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    organization VARCHAR(120),
    role VARCHAR(20) DEFAULT 'INVESTOR',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS zones (
    id BIGSERIAL PRIMARY KEY,
    city VARCHAR(50) NOT NULL,
    area VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 6) NOT NULL,
    longitude DECIMAL(10, 6) NOT NULL,
    property_type VARCHAR(30) DEFAULT 'Apartment',
    buy_price DECIMAL(12, 2) NOT NULL,
    rent_price DECIMAL(12, 2),
    listings INTEGER DEFAULT 0,
    under_construction INTEGER DEFAULT 0,
    ready_to_move INTEGER DEFAULT 0,
    builder_activity VARCHAR(20) DEFAULT 'Medium',
    search_demand INTEGER DEFAULT 0,
    price_trend_12m DECIMAL(6, 2),
    price_trend_24m DECIMAL(6, 2),
    new_road_score DECIMAL(6, 2),
    infra_score DECIMAL(6, 2),
    growth_score DECIMAL(6, 2),
    risk_score DECIMAL(6, 2),
    classification VARCHAR(20) DEFAULT 'Stable',
    forecast_24m DECIMAL(6, 2),
    forecast_60m DECIMAL(6, 2),
    rental_yield DECIMAL(6, 2),
    distance_metro DECIMAL(8, 2),
    distance_airport DECIMAL(8, 2),
    distance_highway DECIMAL(8, 2),
    data_source VARCHAR(80),
    last_scored_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_zone_city_area UNIQUE (city, area)
);

CREATE INDEX IF NOT EXISTS idx_zones_city ON zones(city);
CREATE INDEX IF NOT EXISTS idx_zones_growth_score ON zones(growth_score DESC);
CREATE INDEX IF NOT EXISTS idx_zones_classification ON zones(classification);

CREATE TABLE IF NOT EXISTS infrastructure_projects (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(30) DEFAULT 'Planned',
    city VARCHAR(50) NOT NULL,
    budget VARCHAR(50),
    estimated_completion VARCHAR(20),
    impact_level VARCHAR(20) DEFAULT 'Medium',
    description TEXT,
    source_name VARCHAR(120),
    source_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_project_name_city UNIQUE (name, city)
);

CREATE INDEX IF NOT EXISTS idx_projects_city ON infrastructure_projects(city);

CREATE TABLE IF NOT EXISTS predictions (
    id BIGSERIAL PRIMARY KEY,
    zone_id BIGINT NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
    model_version VARCHAR(40) NOT NULL,
    growth_score DECIMAL(6, 2) NOT NULL,
    risk_score DECIMAL(6, 2),
    classification VARCHAR(20) NOT NULL,
    forecast_24m DECIMAL(6, 2),
    forecast_60m DECIMAL(6, 2),
    confidence DECIMAL(6, 2),
    features_used TEXT,
    predicted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_predictions_zone_predicted_at ON predictions(zone_id, predicted_at DESC);

CREATE TABLE IF NOT EXISTS csv_uploads (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    filename VARCHAR(255) NOT NULL,
    rows_imported INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'PENDING',
    error_message TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_runs (
    id BIGSERIAL PRIMARY KEY,
    job_name VARCHAR(80) NOT NULL,
    status VARCHAR(20) NOT NULL,
    details TEXT,
    started_at TIMESTAMP NOT NULL,
    finished_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_job_runs_started_at ON job_runs(started_at DESC);

-- Seed data is loaded by the Spring Boot bootstrap service so the schema
-- remains portable for production and local Docker deployments.

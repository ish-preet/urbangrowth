from __future__ import annotations

from contextlib import asynccontextmanager
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

try:
    from xgboost import XGBRegressor
except Exception:  # pragma: no cover - graceful fallback when xgboost isn't available
    XGBRegressor = None


ARTIFACT_DIR = Path("artifacts")
MODEL_PATH = ARTIFACT_DIR / "urban_growth_model.joblib"
FEATURE_COLUMNS = [
    "buyPrice",
    "rentPrice",
    "listings",
    "underConstruction",
    "readyToMove",
    "distanceMetro",
    "distanceAirport",
    "distanceHighway",
    "priceTrend12m",
    "priceTrend24m",
    "rentalYield",
    "newRoadScore",
    "infraScore",
    "demandScore",
]


class FeatureRow(BaseModel):
    zoneId: int | None = None
    buyPrice: float
    rentPrice: float | None = None
    listings: int | None = None
    underConstruction: int | None = None
    readyToMove: int | None = None
    distanceMetro: float | None = None
    distanceAirport: float | None = None
    distanceHighway: float | None = None
    priceTrend12m: float | None = None
    priceTrend24m: float | None = None
    rentalYield: float | None = None
    newRoadScore: float | None = None
    infraScore: float | None = None
    demandScore: int | None = None
    targetGrowthScore: float | None = None


class TrainRequest(BaseModel):
    samples: list[FeatureRow]


class PredictionRequest(BaseModel):
    zones: list[FeatureRow]


class PredictionRow(BaseModel):
    zoneId: int | None
    growthScore: float
    riskScore: float
    classification: str
    forecast24m: float
    forecast60m: float
    confidence: float


class BatchPredictionResponse(BaseModel):
    modelVersion: str
    predictions: list[PredictionRow]


class TrainResponse(BaseModel):
    modelVersion: str
    mae: float
    r2: float
    samplesTrained: int
    trainedAt: str


@dataclass
class ModelBundle:
    pipeline: Pipeline
    model_version: str
    mae: float
    r2: float
    trained_at: str
    samples_trained: int


MODEL_BUNDLE: ModelBundle | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_model_loaded()
    yield


app = FastAPI(
    title="Urban Growth ML Engine",
    version="2.0.0",
    lifespan=lifespan,
)


@app.get("/")
def root() -> dict[str, Any]:
    return {
        "status": "online",
        "service": "Urban Growth ML Engine",
        "modelVersion": ensure_model_loaded().model_version,
    }


@app.get("/health")
def health() -> dict[str, Any]:
    bundle = ensure_model_loaded()
    return {
        "status": "UP",
        "modelVersion": bundle.model_version,
        "trainedAt": bundle.trained_at,
        "samplesTrained": bundle.samples_trained,
    }


@app.get("/model/status")
def model_status() -> dict[str, Any]:
    bundle = ensure_model_loaded()
    return {
        "status": "ready",
        "modelVersion": bundle.model_version,
        "mae": round(bundle.mae, 4),
        "r2": round(bundle.r2, 4),
        "trainedAt": bundle.trained_at,
        "samplesTrained": bundle.samples_trained,
    }


@app.post("/train", response_model=TrainResponse)
def train_model(request: TrainRequest) -> TrainResponse:
    samples = request.samples if request.samples else []
    bundle = train_from_rows(samples or bootstrap_rows())
    return TrainResponse(
        modelVersion=bundle.model_version,
        mae=round(bundle.mae, 4),
        r2=round(bundle.r2, 4),
        samplesTrained=bundle.samples_trained,
        trainedAt=bundle.trained_at,
    )


@app.post("/predict", response_model=PredictionRow)
def predict_one(row: FeatureRow) -> PredictionRow:
    bundle = ensure_model_loaded()
    return score_rows(bundle, [row])[0]


@app.post("/predict/batch", response_model=BatchPredictionResponse)
def predict_batch(request: PredictionRequest) -> BatchPredictionResponse:
    bundle = ensure_model_loaded()
    predictions = score_rows(bundle, request.zones)
    return BatchPredictionResponse(modelVersion=bundle.model_version, predictions=predictions)


def ensure_model_loaded() -> ModelBundle:
    global MODEL_BUNDLE

    if MODEL_BUNDLE is not None:
        return MODEL_BUNDLE

    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    if MODEL_PATH.exists():
        payload = joblib.load(MODEL_PATH)
        MODEL_BUNDLE = ModelBundle(
            pipeline=payload["pipeline"],
            model_version=payload["model_version"],
            mae=payload["mae"],
            r2=payload["r2"],
            trained_at=payload["trained_at"],
            samples_trained=payload["samples_trained"],
        )
        return MODEL_BUNDLE

    MODEL_BUNDLE = train_from_rows(bootstrap_rows())
    return MODEL_BUNDLE


def train_from_rows(rows: list[FeatureRow]) -> ModelBundle:
    global MODEL_BUNDLE

    df = frame_from_rows(rows)
    if len(df) < 24:
        bootstrap = frame_from_rows(bootstrap_rows())
        df = pd.concat([df, bootstrap], ignore_index=True)

    target = df["targetGrowthScore"].fillna(synthetic_growth_score(df))
    X = df[FEATURE_COLUMNS]

    if len(df) >= 20:
        X_train, X_test, y_train, y_test = train_test_split(X, target, test_size=0.25, random_state=42)
    else:
        X_train, X_test, y_train, y_test = X, X, target, target

    pipeline = Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("model", build_regressor()),
        ]
    )
    pipeline.fit(X_train, y_train)

    predictions = np.clip(pipeline.predict(X_test), 35, 96)
    mae = float(mean_absolute_error(y_test, predictions))
    try:
        r2 = float(r2_score(y_test, predictions))
    except Exception:
        r2 = 0.0

    model_version = f"ugm-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}"
    trained_at = datetime.now(timezone.utc).isoformat()

    MODEL_BUNDLE = ModelBundle(
        pipeline=pipeline,
        model_version=model_version,
        mae=mae,
        r2=r2,
        trained_at=trained_at,
        samples_trained=int(len(df)),
    )
    persist_model(MODEL_BUNDLE)
    return MODEL_BUNDLE


def build_regressor():
    if XGBRegressor is not None:
        return XGBRegressor(
            n_estimators=220,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.9,
            colsample_bytree=0.85,
            reg_lambda=1.0,
            objective="reg:squarederror",
            random_state=42,
        )
    return GradientBoostingRegressor(random_state=42)


def score_rows(bundle: ModelBundle, rows: list[FeatureRow]) -> list[PredictionRow]:
    df = frame_from_rows(rows)
    raw_scores = np.clip(bundle.pipeline.predict(df[FEATURE_COLUMNS]), 35, 96)
    predictions: list[PredictionRow] = []

    mae_factor = min(bundle.mae / 10.0, 0.18)
    r2_factor = max(0.0, min(bundle.r2, 1.0))

    for idx, row in enumerate(rows):
        features = df.iloc[idx]
        growth_score = float(raw_scores[idx])
        risk_score = derive_risk(features, growth_score)
        classification = classify(growth_score)
        forecast24m = derive_forecast_24m(features, growth_score)
        forecast60m = derive_forecast_60m(features, forecast24m)
        completeness = float(features.notna().mean())
        confidence = float(np.clip(0.72 + (r2_factor * 0.16) + (completeness * 0.05) - mae_factor, 0.70, 0.95))

        predictions.append(
            PredictionRow(
                zoneId=row.zoneId,
                growthScore=round(growth_score, 2),
                riskScore=round(risk_score, 2),
                classification=classification,
                forecast24m=round(forecast24m, 2),
                forecast60m=round(forecast60m, 2),
                confidence=round(confidence, 2),
            )
        )

    return predictions


def frame_from_rows(rows: list[FeatureRow]) -> pd.DataFrame:
    records = [row.model_dump() for row in rows]
    df = pd.DataFrame(records)
    if df.empty:
        df = pd.DataFrame(columns=FEATURE_COLUMNS + ["targetGrowthScore", "zoneId"])

    if "rentPrice" not in df:
        df["rentPrice"] = np.nan
    if "buyPrice" not in df:
        df["buyPrice"] = np.nan

    df["rentalYield"] = df.get("rentalYield")
    computed_yield = np.where(
        (df["buyPrice"].fillna(0) > 0) & (df["rentPrice"].fillna(0) > 0),
        (df["rentPrice"].fillna(0) * 12.0) / (df["buyPrice"].fillna(1) * 1000.0) * 100.0,
        np.nan,
    )
    df["rentalYield"] = df["rentalYield"].fillna(pd.Series(computed_yield))

    defaults = {
        "listings": 35,
        "underConstruction": 12,
        "readyToMove": 18,
        "distanceMetro": 3.0,
        "distanceAirport": 15.0,
        "distanceHighway": 1.0,
        "priceTrend12m": 9.0,
        "priceTrend24m": 21.0,
        "rentalYield": 3.1,
        "newRoadScore": 58.0,
        "infraScore": 62.0,
        "demandScore": 68,
    }

    for column, default in defaults.items():
        if column not in df:
            df[column] = default
        df[column] = df[column].fillna(default)

    df["targetGrowthScore"] = df.get("targetGrowthScore")
    if "targetGrowthScore" not in df:
        df["targetGrowthScore"] = np.nan

    for column in FEATURE_COLUMNS:
        df[column] = pd.to_numeric(df[column], errors="coerce").fillna(defaults.get(column, 0))

    df["targetGrowthScore"] = pd.to_numeric(df["targetGrowthScore"], errors="coerce")
    return df


def synthetic_growth_score(df: pd.DataFrame) -> pd.Series:
    yield_score = np.clip(df["rentalYield"] * 5.0, 0, 22)
    transit_score = np.clip(20 - (df["distanceMetro"] * 2.2), 4, 20)
    airport_score = np.clip(10 - (df["distanceAirport"] / 4.0), 1, 10)
    highway_score = np.clip(14 - (df["distanceHighway"] * 3.0), 2, 14)
    momentum_score = (df["priceTrend12m"] * 1.4) + (df["priceTrend24m"] * 0.35)
    supply_penalty = np.clip((df["listings"] - 80) / 4.0, 0, 12)
    construction_boost = np.where(df["underConstruction"] > df["readyToMove"], 4.5, 1.8)

    score = (
        22
        + momentum_score
        + yield_score
        + transit_score
        + airport_score
        + highway_score
        + (df["newRoadScore"] * 0.12)
        + (df["infraScore"] * 0.16)
        + (df["demandScore"] * 0.2)
        + construction_boost
        - supply_penalty
    )
    return pd.Series(np.clip(score, 35, 96), index=df.index)


def derive_risk(features: pd.Series, growth_score: float) -> float:
    risk = (
        82
        - (growth_score * 0.52)
        - (features["infraScore"] * 0.15)
        - (features["demandScore"] * 0.14)
        - (features["rentalYield"] * 2.3)
        + max(0, (features["listings"] - 90) / 5.0)
        + (4 if features["distanceMetro"] > 4 else 0)
        + (4 if features["distanceAirport"] > 25 else 0)
    )
    return float(np.clip(risk, 14, 88))


def derive_forecast_24m(features: pd.Series, growth_score: float) -> float:
    forecast = ((growth_score - 52) / 2.5) + (features["priceTrend12m"] * 0.35) + (features["infraScore"] * 0.04)
    return float(np.clip(forecast, -4, 24))


def derive_forecast_60m(features: pd.Series, forecast_24m: float) -> float:
    forecast = (forecast_24m * 2.35) + (features["priceTrend24m"] * 0.2) + (features["newRoadScore"] * 0.03)
    return float(np.clip(forecast, -6, 58))


def classify(growth_score: float) -> str:
    if growth_score >= 85:
        return "Hot"
    if growth_score >= 75:
        return "Warm"
    if growth_score >= 60:
        return "Stable"
    return "Risky"


def bootstrap_rows(size: int = 220) -> list[FeatureRow]:
    rng = np.random.default_rng(42)
    rows: list[FeatureRow] = []

    for idx in range(size):
        buy_price = float(rng.uniform(3600, 12800))
        rent_price = float(rng.uniform(9000, 38000))
        listings = int(rng.integers(18, 125))
        under_construction = int(rng.integers(4, 78))
        ready_to_move = int(rng.integers(6, 60))
        distance_metro = float(rng.uniform(0.3, 8.0))
        distance_airport = float(rng.uniform(3.0, 45.0))
        distance_highway = float(rng.uniform(0.1, 3.5))
        price_trend_12m = float(rng.uniform(4.0, 20.0))
        price_trend_24m = float(price_trend_12m * rng.uniform(1.8, 2.6))
        new_road_score = float(rng.uniform(30.0, 94.0))
        infra_score = float(rng.uniform(35.0, 95.0))
        demand_score = int(rng.integers(40, 96))
        rental_yield = float((rent_price * 12.0) / (buy_price * 1000.0) * 100.0)

        rows.append(
            FeatureRow(
                zoneId=idx + 1,
                buyPrice=round(buy_price, 2),
                rentPrice=round(rent_price, 2),
                listings=listings,
                underConstruction=under_construction,
                readyToMove=ready_to_move,
                distanceMetro=round(distance_metro, 2),
                distanceAirport=round(distance_airport, 2),
                distanceHighway=round(distance_highway, 2),
                priceTrend12m=round(price_trend_12m, 2),
                priceTrend24m=round(price_trend_24m, 2),
                rentalYield=round(rental_yield, 2),
                newRoadScore=round(new_road_score, 2),
                infraScore=round(infra_score, 2),
                demandScore=demand_score,
                targetGrowthScore=None,
            )
        )

    return rows


def persist_model(bundle: ModelBundle) -> None:
    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "pipeline": bundle.pipeline,
            "model_version": bundle.model_version,
            "mae": bundle.mae,
            "r2": bundle.r2,
            "trained_at": bundle.trained_at,
            "samples_trained": bundle.samples_trained,
        },
        MODEL_PATH,
    )

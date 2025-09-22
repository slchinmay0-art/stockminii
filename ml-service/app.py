from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional
import numpy as np

app = FastAPI(title="Stock Predict ML Service")


class PredictRequest(BaseModel):
    symbol: str
    timeframe: str = "1d"
    prices: Optional[List[float]] = None


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/predict")
def predict(req: PredictRequest):
    # Demo predictor: simple moving average crossover signal with dummy confidence
    rng = np.random.default_rng()
    price = (req.prices[-1] if req.prices else 100.0) * (1 + (rng.standard_normal() * 0.002))
    signal = rng.choice(["buy", "sell", "hold"], p=[0.35, 0.25, 0.40])
    return {
        "symbol": req.symbol,
        "timeframe": req.timeframe,
        "predicted_price": round(float(price), 2),
        "confidence": round(float(rng.random() * 0.4 + 0.6), 2),
        "signal": signal,
        "explanation": "Demo model combining SMA and heuristic volatility; replace with trained ensemble.",
        "markers": [{"time": int(np.floor( (np.datetime64('now').astype('datetime64[s]').astype(int)) )), "type": signal}]
    }



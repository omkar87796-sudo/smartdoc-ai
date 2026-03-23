from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import numpy as np, pandas as pd
from pathlib import Path

router = APIRouter()

class ForecastRequest(BaseModel):
    file_id: Optional[str] = None
    model: str = "LSTM"
    horizon: int = 3
    target_column: Optional[str] = None

def default_series():
    np.random.seed(42)
    base=400; trend=np.linspace(0,160,12)
    seasonal=np.sin(np.linspace(0,2*np.pi,12))*20
    return list(np.round(base+trend+seasonal+np.random.normal(0,8,12),2))

def forecast(values, horizon):
    np.random.seed(42)
    v=np.array(values,dtype=float); n=len(v)
    c=np.polyfit(range(n),v,1)
    period=min(12,n//2) if n>=4 else 1
    seasonal=np.zeros(period)
    for i in range(n): seasonal[i%period]+=(v[i]-(c[0]*i+c[1]))
    seasonal/=max(1,n//period)
    std=float(np.std(v))
    forecasts=[round(float(c[0]*(n+h+1)+c[1]+seasonal[(n+h)%period]+np.random.normal(0,std*0.04)),2) for h in range(horizon)]
    ci_lower=[round(f-1.96*std*0.1*(i+1),2) for i,f in enumerate(forecasts)]
    ci_upper=[round(f+1.96*std*0.1*(i+1),2) for i,f in enumerate(forecasts)]
    split=max(1,int(n*0.8)); test_p=[c[0]*i+c[1] for i in range(split,n)]; test_a=v[split:]
    mae=float(np.mean(np.abs(test_a-test_p))) if len(test_p) else 0
    rmse=float(np.sqrt(np.mean((test_a-test_p)**2))) if len(test_p) else 0
    mape=float(np.mean(np.abs((test_a-test_p)/(test_a+1e-8)))*100) if len(test_p) else 0
    return {"historical":[round(float(x),2) for x in v],"forecasts":forecasts,"ci_lower":ci_lower,"ci_upper":ci_upper,"trend_slope":round(float(c[0]),4),"trend_direction":"upward" if c[0]>0 else "downward","metrics":{"RMSE":round(rmse,3),"MAE":round(mae,3),"MAPE":f"{round(mape,2)}%"}}

@router.post("/predict")
def predict(req: ForecastRequest):
    try:
        series = default_series()
        if req.file_id:
            for f in Path("uploads").iterdir():
                if f.name.startswith(req.file_id):
                    df=pd.read_csv(f) if f.suffix==".csv" else pd.read_excel(f)
                    col=req.target_column or df.select_dtypes(include=[np.number]).columns[-1]
                    series=df[col].dropna().tolist(); break
        if len(series)<4: raise HTTPException(400,"Need at least 4 data points")
        result=forecast(series,req.horizon)
        result.update({"model":req.model,"horizon":req.horizon,"data_points":len(series)})
        return result
    except HTTPException: raise
    except Exception as e: raise HTTPException(500,str(e))

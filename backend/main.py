from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import ml, deeplearning, forecasting, rag, upload, dashboard

app = FastAPI(title="SmartDoc AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router,    prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(upload.router,       prefix="/api/upload",    tags=["Upload"])
app.include_router(ml.router,           prefix="/api/ml",        tags=["ML"])
app.include_router(deeplearning.router, prefix="/api/dl",        tags=["Deep Learning"])
app.include_router(forecasting.router,  prefix="/api/forecast",  tags=["Forecasting"])
app.include_router(rag.router,          prefix="/api/rag",       tags=["RAG"])

@app.get("/")
def root():
    return {"message": "SmartDoc AI Backend running!", "docs": "/docs"}

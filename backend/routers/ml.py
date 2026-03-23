from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import pandas as pd, numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.cluster import KMeans, DBSCAN
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, mean_squared_error, mean_absolute_error, r2_score
from pathlib import Path

router = APIRouter()

class MLRequest(BaseModel):
    file_id: Optional[str] = None
    model: str = "Random Forest"
    task: str = "classification"
    target_column: Optional[str] = None
    test_size: float = 0.2
    n_clusters: int = 3

def make_sample(task):
    np.random.seed(42)
    n = 300
    if task == "classification":
        return pd.DataFrame({"age": np.random.randint(20,65,n), "income": np.random.randint(20000,120000,n), "purchases": np.random.randint(1,50,n), "score": np.random.uniform(0,100,n), "target": np.random.choice(["High","Medium","Low"],n)})
    elif task == "regression":
        x = np.random.uniform(0,10,n)
        return pd.DataFrame({"feature1":x,"feature2":np.random.uniform(0,5,n),"feature3":np.random.randint(1,10,n),"target":2.5*x+np.random.normal(0,1,n)})
    else:
        return pd.DataFrame({"x":np.random.randn(n),"y":np.random.randn(n),"z":np.random.randn(n)})

def load_df(file_id):
    for f in Path("uploads").iterdir():
        if f.name.startswith(file_id):
            return pd.read_csv(f) if f.suffix==".csv" else pd.read_excel(f)
    raise HTTPException(404,"File not found")

@router.post("/predict")
def predict(req: MLRequest):
    try:
        df = load_df(req.file_id) if req.file_id else make_sample(req.task)
        df = df.dropna()
        le = LabelEncoder()
        for col in df.select_dtypes(include="object").columns:
            df[col] = le.fit_transform(df[col].astype(str))

        if req.task == "clustering":
            scaler = StandardScaler()
            X = scaler.fit_transform(df)
            model = KMeans(n_clusters=req.n_clusters, random_state=42, n_init=10) if req.model=="KMeans" else DBSCAN()
            labels = model.fit_predict(X)
            unique, counts = np.unique(labels[labels>=0], return_counts=True)
            return {"task":"clustering","model":req.model,"n_clusters":int(len(unique)),"cluster_sizes":{f"Cluster {int(k)}":int(v) for k,v in zip(unique,counts)},"sample_size":len(df)}

        target = req.target_column or df.columns[-1]
        X = df.drop(columns=[target])
        y = df[target]
        X_tr,X_te,y_tr,y_te = train_test_split(X,y,test_size=req.test_size,random_state=42)

        if req.task == "regression":
            model = {"Random Forest":RandomForestRegressor(n_estimators=100,random_state=42),"Linear Regression":LinearRegression(),"Decision Tree":DecisionTreeClassifier(random_state=42)}.get(req.model,LinearRegression())
            model.fit(X_tr,y_tr); preds = model.predict(X_te)
            fi = dict(sorted(dict(zip(X.columns,[round(float(v),4) for v in model.feature_importances_])).items(),key=lambda x:-x[1])[:8]) if hasattr(model,"feature_importances_") else {}
            return {"task":"regression","model":req.model,"metrics":{"RMSE":round(float(np.sqrt(mean_squared_error(y_te,preds))),3),"MAE":round(float(mean_absolute_error(y_te,preds)),3),"R2":round(float(r2_score(y_te,preds)),4)},"feature_importance":fi,"train_size":len(X_tr),"test_size":len(X_te)}

        model = {"Random Forest":RandomForestClassifier(n_estimators=100,random_state=42),"Logistic Regression":LogisticRegression(max_iter=1000),"SVM":SVC(probability=True,random_state=42),"Decision Tree":DecisionTreeClassifier(random_state=42),"Gradient Boosting":GradientBoostingClassifier(random_state=42)}.get(req.model,RandomForestClassifier(random_state=42))
        model.fit(X_tr,y_tr); preds = model.predict(X_te)
        avg = "binary" if len(np.unique(y))==2 else "weighted"
        acc = float(accuracy_score(y_te,preds))
        proba = model.predict_proba(X_te[:1])[0] if hasattr(model,"predict_proba") else [acc]
        fi = dict(sorted(dict(zip(X.columns,[round(float(v),4) for v in model.feature_importances_])).items(),key=lambda x:-x[1])[:8]) if hasattr(model,"feature_importances_") else {}
        return {"task":"classification","model":req.model,"target":target,"prediction":str(model.predict(X_te[:1])[0]),"confidence":round(float(max(proba))*100,1),"metrics":{"accuracy":round(acc*100,2),"precision":round(float(precision_score(y_te,preds,average=avg,zero_division=0))*100,2),"recall":round(float(recall_score(y_te,preds,average=avg,zero_division=0))*100,2),"f1_score":round(float(f1_score(y_te,preds,average=avg,zero_division=0))*100,2)},"feature_importance":fi,"train_size":len(X_tr),"test_size":len(X_te)}
    except HTTPException: raise
    except Exception as e: raise HTTPException(500,str(e))

@router.get("/models")
def models():
    return {"classification":["Random Forest","Logistic Regression","SVM","Decision Tree","Gradient Boosting"],"regression":["Random Forest","Linear Regression","Decision Tree"],"clustering":["KMeans","DBSCAN"]}

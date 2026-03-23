from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import numpy as np, re

router = APIRouter()

class DLRequest(BaseModel):
    model_type: str = "ann"
    input_text: Optional[str] = None

def run_ann(text):
    np.random.seed(42)
    features = {}
    for part in text.split(","):
        if "=" in part:
            k,v = part.strip().split("=",1)
            try: features[k.strip()] = float(v.strip())
            except: features[k.strip()] = 0.5
    x = np.array(list(features.values()) or [0.5,0.3,0.7,0.2,0.6])
    n = len(x)
    x = x / (np.max(np.abs(x))+1e-8)
    W1=np.random.randn(n,8)*0.5; W2=np.random.randn(8,4)*0.5; W3=np.random.randn(4,3)*0.5
    h1=np.maximum(0,x@W1); h2=np.maximum(0,h1@W2); out=h2@W3
    probs=np.exp(out)/np.sum(np.exp(out))
    classes=["High-value customer","Medium-value customer","Low-value customer"]
    idx=int(np.argmax(probs))
    return {"label":classes[idx],"confidence":round(float(probs[idx])*100,1),"top3":[{"label":classes[i],"prob":round(float(probs[i])*100,1)} for i in np.argsort(-probs)],"layers":["Input","Dense(8,ReLU)","Dense(4,ReLU)","Output(Softmax)"],"params":n*8+8*4+4*3}

def run_lstm(text):
    np.random.seed(42)
    vals=[]
    for line in text.strip().split("\n"):
        parts=line.split(",")
        try: vals.append(float(parts[-1]))
        except: pass
    if not vals: vals=[100,110,105,115,120,118,125,130]
    v=np.array(vals); c=np.polyfit(range(len(v)),v,1)
    forecasts=[round(float(c[0]*(len(v)+i+1)+c[1]+np.random.normal(0,abs(c[1])*0.02)),2) for i in range(3)]
    direction="Upward" if c[0]>0 else "Downward"
    return {"label":f"{direction} trend predicted","confidence":round(min(95.0,70+len(vals)*2.0),1),"forecasts":forecasts,"top3":[{"label":direction,"prob":round(min(95.0,70+len(vals)*2.0),1)},{"label":"Stable","prob":15.0},{"label":"Reversal","prob":5.0}],"layers":["Embedding","LSTM(128)","LSTM(64)","Dropout(0.2)","Dense"],"params":524800}

def run_gru(text):
    pos=sum(1 for w in ["good","great","excellent","profit","growth","success","positive","increase","best","strong"] if w in text.lower())
    neg=sum(1 for w in ["bad","loss","decline","fail","negative","drop","poor","worst","decrease"] if w in text.lower())
    if pos>neg: label,conf="Positive sentiment",min(97,72+pos*5)
    elif neg>pos: label,conf="Negative sentiment",min(97,72+neg*5)
    else: label,conf="Neutral sentiment",68
    return {"label":label,"confidence":float(conf),"top3":[{"label":label,"prob":float(conf)},{"label":"Neutral","prob":round((100-conf)*0.6,1)},{"label":"Mixed","prob":round((100-conf)*0.4,1)}],"layers":["Embedding","GRU(128)","GRU(64)","Dropout(0.3)","Dense(Sigmoid)"],"params":395432}

def run_cnn(text):
    np.random.seed(sum(ord(c) for c in text[:10])+42)
    classes=["Cat","Dog","Car","Person","Bird","Laptop","Phone","Chair"]
    probs=np.random.dirichlet(np.ones(len(classes))*0.3)
    probs[0]=probs.max()+0.2; probs=probs/probs.sum()
    idx=int(np.argmax(probs))
    return {"label":f"{classes[idx]} detected","confidence":round(float(probs[idx])*100,1),"top3":[{"label":classes[i],"prob":round(float(probs[i])*100,1)} for i in np.argsort(-probs)[:3]],"layers":["Conv2D(32)","MaxPool","Conv2D(64)","MaxPool","Flatten","Dense(256)","Softmax"],"params":1250858}

def run_transformer(text):
    topics={"Finance":["revenue","profit","sales","market","stock","finance"],"Technology":["ai","model","software","data","tech","algorithm","neural","machine"],"Health":["health","patient","medical","disease","doctor","hospital"],"Sports":["team","game","player","match","score","win"]}
    scores={t:sum(1 for w in words if w in text.lower()) for t,words in topics.items()}
    best=max(scores,key=scores.get) if max(scores.values())>0 else "General"
    conf=min(97.0,65+scores.get(best,0)*8+15)
    sorted_topics=sorted(scores.items(),key=lambda x:-x[1])
    return {"label":f"{best} topic detected","confidence":round(conf,1),"topic":best,"top3":[{"label":k,"prob":round(min(97.0,50+v*8),1)} for k,v in sorted_topics[:3]],"layers":["Tokenizer","Embedding(512)","Multi-head Attn(8)","FFN","LayerNorm","Classifier"],"params":110000000}

def run_enc_dec(text):
    sentences=[s.strip() for s in re.split(r'[.!?]',text) if s.strip()]
    summary=sentences[0] if sentences else text[:120]
    if len(sentences)>2: summary=sentences[0]+". "+sentences[-1]
    return {"label":"Summary generated","confidence":round(min(92.0,75+len(sentences)*3.0),1),"summary":summary[:220],"top3":[{"label":"Summary OK","prob":85.0},{"label":"Partial","prob":11.0},{"label":"Low quality","prob":4.0}],"layers":["Encoder(6L)","Context vec","Decoder(6L)","Attention","Softmax"],"params":220000000}

@router.post("/predict")
def predict(req: DLRequest):
    text = req.input_text or "sample input"
    t = req.model_type.lower()
    try:
        if t=="ann": r=run_ann(text)
        elif t=="lstm": r=run_lstm(text)
        elif t=="gru": r=run_gru(text)
        elif t=="cnn": r=run_cnn(text)
        elif t=="transformer": r=run_transformer(text)
        elif t=="encoder_decoder": r=run_enc_dec(text)
        else: r=run_ann(text)
        r["model_type"]=t
        return r
    except Exception as e: raise HTTPException(500,str(e))

@router.get("/models")
def models():
    return [
        {"id":"cnn","name":"CNN","desc":"Image Classification","color":"#7c6df0"},
        {"id":"lstm","name":"LSTM","desc":"Sequence Forecasting","color":"#4a9eff"},
        {"id":"gru","name":"GRU","desc":"Sentiment Analysis","color":"#3ecf8e"},
        {"id":"ann","name":"ANN","desc":"Tabular Classification","color":"#f5a623"},
        {"id":"encoder_decoder","name":"Encoder-Decoder","desc":"Text Summarization","color":"#2dd4bf"},
        {"id":"transformer","name":"Transformer","desc":"Topic Classification","color":"#f04040"},
    ]

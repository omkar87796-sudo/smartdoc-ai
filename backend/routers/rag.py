from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import re, pandas as pd
from pathlib import Path

router = APIRouter()
doc_store = {}

class ChatRequest(BaseModel):
    question: str
    file_id: Optional[str] = None

def extract_text(path):
    p = Path(path)
    try:
        if p.suffix == ".pdf":
            import PyPDF2
            with open(p,"rb") as f:
                r=PyPDF2.PdfReader(f)
                return " ".join(page.extract_text() or "" for page in r.pages)
        elif p.suffix == ".csv":
            df=pd.read_csv(p)
            return f"File: {p.name}\nColumns: {', '.join(df.columns)}\nRows: {len(df)}\nStats:\n{df.describe().to_string()}\nSample:\n{df.head(10).to_string()}"
        elif p.suffix in (".xlsx",".xls"):
            df=pd.read_excel(p)
            return f"File: {p.name}\nColumns: {', '.join(df.columns)}\nRows: {len(df)}\nStats:\n{df.describe().to_string()}\nSample:\n{df.head(10).to_string()}"
    except Exception as e:
        return f"File: {p.name} (could not extract: {e})"
    return ""

def chunk_text(text, size=400):
    words=text.split()
    return [" ".join(words[i:i+size]) for i in range(0,len(words),size//2)][:60]

def similarity(query, chunk):
    q=set(re.findall(r'\w+',query.lower()))
    c=set(re.findall(r'\w+',chunk.lower()))
    return len(q&c)/(len(q)+0.1) if q else 0

def answer(question, chunks, name):
    q=question.lower()
    relevant=[c for c in sorted(chunks,key=lambda x:-similarity(question,x))[:3] if similarity(question,x)>0]
    ctx=" ".join(relevant)
    if any(w in q for w in ["column","feature","field"]):
        cols=re.findall(r'Columns?:\s*([^\n]+)',ctx)
        return f"Columns in {name}: {cols[0]}" if cols else f"Upload a CSV/Excel to see column names."
    if any(w in q for w in ["how many","rows","count","total records"]):
        rows=re.findall(r'Rows?:\s*(\d+)',ctx)
        return f"{name} has {rows[0]} rows." if rows else "Row count not found."
    if any(w in q for w in ["summary","overview","about","describe"]):
        return f"Summary of {name}:\n{ctx[:500]}" if ctx else f"Upload a document for summary."
    if any(w in q for w in ["statistic","mean","average","max","min","std"]):
        stats=re.findall(r'Stats?:[\s\S]{0,400}',ctx)
        return stats[0][:400] if stats else "Upload a CSV/Excel for statistics."
    if ctx:
        return f"From {name}:\n\n{ctx[:500]}\n\n[From {len(relevant)} relevant sections]"
    return f"No specific answer found in {name}. Try asking about columns, rows, statistics or summary."

@router.post("/index")
def index(file_id: str):
    for f in Path("uploads").iterdir():
        if f.name.startswith(file_id):
            text=extract_text(str(f))
            chunks=chunk_text(text)
            doc_store[file_id]={"name":f.name,"chunks":chunks}
            return {"message":"Indexed","file":f.name,"chunks":len(chunks)}
    raise HTTPException(404,"File not found")

@router.post("/chat")
def chat(req: ChatRequest):
    if not req.question.strip(): raise HTTPException(400,"Empty question")
    if req.file_id:
        if req.file_id not in doc_store:
            for f in Path("uploads").iterdir():
                if f.name.startswith(req.file_id):
                    text=extract_text(str(f)); chunks=chunk_text(text)
                    doc_store[req.file_id]={"name":f.name,"chunks":chunks}; break
        if req.file_id in doc_store:
            doc=doc_store[req.file_id]
            return {"answer":answer(req.question,doc["chunks"],doc["name"]),"document":doc["name"]}
    demos={"revenue":"Q3 revenue was ₹4.2 crore — 18% increase over Q2. North region led with 41%.","product":"SKU-4471 (Electronics) had 6.3% return rate due to shipping damage.","model":"RAG pipeline: chunking → keyword search → context retrieval → answer generation.","default":"Upload a PDF, CSV or Excel file and ask me anything about its content!"}
    q=req.question.lower()
    ans=demos["revenue"] if any(w in q for w in ["revenue","sales","q3"]) else demos["product"] if any(w in q for w in ["product","return","sku"]) else demos["model"] if any(w in q for w in ["model","rag","how"]) else demos["default"]
    return {"answer":ans,"document":"demo mode"}

@router.get("/documents")
def documents():
    return [{"file_id":k,"name":v["name"],"chunks":len(v["chunks"])} for k,v in doc_store.items()]

from fastapi import APIRouter, UploadFile, File, HTTPException
import os, shutil, uuid, pandas as pd
from pathlib import Path

router = APIRouter()
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
file_store = {}

def detect_type(filename):
    ext = filename.lower().split(".")[-1]
    return {"csv":"CSV","xlsx":"Excel","xls":"Excel","pdf":"PDF","png":"Image","jpg":"Image","jpeg":"Image"}.get(ext,"File")

@router.post("/")
async def upload_file(file: UploadFile = File(...)):
    file_id = str(uuid.uuid4())[:8]
    dest = UPLOAD_DIR / f"{file_id}_{file.filename}"
    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)
    size = os.path.getsize(dest)
    info = {"id": file_id, "name": file.filename, "path": str(dest),
            "type": detect_type(file.filename), "size": f"{size/1024:.1f} KB", "status": "ready"}
    file_store[file_id] = info
    preview, columns, rows = [], [], 0
    try:
        if info["type"] in ("CSV","Excel"):
            df = pd.read_csv(dest) if info["type"]=="CSV" else pd.read_excel(dest)
            columns = list(df.columns)
            rows = len(df)
            preview = df.head(5).fillna("").values.tolist()
    except Exception:
        pass
    return {**info, "columns": columns, "rows": rows, "preview": preview}

@router.get("/list")
def list_files():
    return list(file_store.values())

@router.delete("/{file_id}")
def delete_file(file_id: str):
    if file_id not in file_store:
        raise HTTPException(404, "Not found")
    try:
        os.remove(file_store[file_id]["path"])
    except Exception:
        pass
    del file_store[file_id]
    return {"message": "deleted"}

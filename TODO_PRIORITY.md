# 🎯 TODO - PRIORITY LIST

**Projekt:** LegalAI-IDEPlus  
**Cel:** Podłączenie lokalnych modeli AI i bazy prawnej

---

## 🔴 KRYTYCZNE (Zrób najpierw)

### 1. Setup Środowiska Lokalnego

#### A. PostgreSQL + pgvector
```powershell
# Instalacja
winget install PostgreSQL.PostgreSQL

# Po instalacji (pgAdmin lub psql):
CREATE DATABASE legalai;
\c legalai
CREATE EXTENSION vector;

# Test
SELECT * FROM pg_extension WHERE extname = 'vector';
```

#### B. Ollama
```powershell
# Instalacja
winget install Ollama.Ollama

# Start service
ollama serve

# Pull modeli (w nowym terminalu)
ollama pull qwen2.5-coder:7b
ollama pull deepseek-coder:6.7b  
ollama pull nomic-embed-text

# Test
ollama run qwen2.5-coder:7b "Czym jest Art. 353¹ Kodeksu cywilnego?"
```

#### C. Python Backend (FastAPI)
```powershell
# Stwórz folder backend
mkdir backend
cd backend

# Virtual environment
python -m venv venv
.\venv\Scripts\activate

# Instalacja zależności
pip install fastapi uvicorn sqlalchemy psycopg2-binary langchain-community ollama python-multipart pypdf2

# Stwórz main.py (patrz przykład poniżej)
```

**backend/main.py:**
```python
from fastapi import FastAPI, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama
import json

app = FastAPI()

# CORS dla frontendu
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LegalQueryRequest(BaseModel):
    question: str
    mode: str
    model: str
    top_k: int = 8
    include_chunks: bool = False

@app.get("/api/health")
def health():
    return {"status": "ok", "models_available": 2, "offline_mode": False}

@app.post("/api/legal/query")
async def legal_query(request: LegalQueryRequest):
    # TODO: RAG pipeline (na razie prosty LLM call)
    
    system_prompt = """Jesteś doradcą prawnym wyspecjalizowanym w prawie RP.
Odpowiadaj w formacie JSON zgodnym ze schematem LegalQueryResponse."""
    
    response = ollama.chat(
        model=request.model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": request.question}
        ]
    )
    
    # Parse response
    # TODO: Lepsze parsowanie i walidacja
    return {
        "request_id": "test-123",
        "summary": response['message']['content'],
        "citations": [],
        "risk_score": 50,
        "risk_class": "Medium",
        "evidence_points": [],
        "sanctions": [],
        "recommended_actions": [],
        "is_refusal": False,
        "refusal_reason": None,
        "model_id": request.model,
        "timestamp": "2025-01-01T00:00:00Z"
    }

@app.get("/api/models/list")
def list_models():
    models = ollama.list()
    return {
        "models": [
            {
                "id": m['name'],
                "name": m['name'],
                "provider": "ollama",
                "status": "available"
            }
            for m in models['models']
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

**Uruchom backend:**
```powershell
cd backend
.\venv\Scripts\activate
python main.py

# Backend będzie na http://localhost:8000
# Dokumentacja API: http://localhost:8000/docs
```

### 2. Połącz Frontend z Backendem

**src/lib/api.ts - zamień mock na prawdziwe API:**

```typescript
// Usuń symulacje, użyj prawdziwego fetch
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function queryLegalAPI(
  request: LegalQueryRequest
): Promise<LegalQueryResponse> {
  const response = await fetch(`${API_BASE}/api/legal/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  })
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }
  
  return await response.json()
}

export async function getModels(): Promise<ModelInfo[]> {
  const response = await fetch(`${API_BASE}/api/models/list`)
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }
  
  const data = await response.json()
  return data.models
}
```

**Dodaj env variable:**
```bash
# .env.local (stwórz w głównym folderze)
VITE_API_BASE=http://localhost:8000
```

### 3. Test End-to-End

```powershell
# Terminal 1 - Backend
cd backend
.\venv\Scripts\activate
python main.py

# Terminal 2 - Frontend
cd ..
npm run dev

# Otwórz http://localhost:5173
# Zadaj pytanie prawne
# Sprawdź czy dostałeś odpowiedź z Ollama!
```

**✅ Checkpoint:** Jeśli to działa - masz działającą integrację AI! 🎉

---

## 🟡 WAŻNE (Następne)

### 4. Database Schema

**backend/database.py:**
```python
from sqlalchemy import create_engine, Column, String, Integer, Text, DateTime, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.dialects.postgresql import UUID
from pgvector.sqlalchemy import Vector
import uuid
from datetime import datetime

Base = declarative_base()

class LegalAct(Base):
    __tablename__ = "legal_acts"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=False)
    type = Column(String(50))
    identifier = Column(String(100))
    publication_date = Column(DateTime)
    source_url = Column(Text)
    full_text = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class LegalChunk(Base):
    __tablename__ = "legal_chunks"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    act_id = Column(UUID(as_uuid=True))
    chunk_index = Column(Integer)
    content = Column(Text)
    embedding = Column(Vector(768))  # nomic-embed-text ma 768 wymiarów
    metadata = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

class Query(Base):
    __tablename__ = "queries"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True))
    question = Column(Text)
    mode = Column(String(50))
    model_id = Column(String(100))
    response = Column(JSON)
    is_refusal = Column(Boolean)
    created_at = Column(DateTime, default=datetime.utcnow)

# Create tables
engine = create_engine("postgresql://postgres:password@localhost/legalai")
Base.metadata.create_all(engine)
```

**Uruchom:**
```powershell
cd backend
.\venv\Scripts\activate
pip install pgvector sqlalchemy
python database.py
```

### 5. Ingest Pipeline - Manual PDF

**backend/ingest.py:**
```python
from PyPDF2 import PdfReader
from langchain.text_splitter import RecursiveCharacterTextSplitter
import ollama

def ingest_pdf(filepath: str):
    # 1. Extract text
    reader = PdfReader(filepath)
    full_text = ""
    for page in reader.pages:
        full_text += page.extract_text()
    
    print(f"Extracted {len(full_text)} characters")
    
    # 2. Chunking
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=100,
        separators=["\n\n", "\nArt.", "\n§", "\n", ". "]
    )
    chunks = splitter.split_text(full_text)
    
    print(f"Created {len(chunks)} chunks")
    
    # 3. Generate embeddings
    for i, chunk in enumerate(chunks[:5]):  # Test z pierwszymi 5
        response = ollama.embeddings(
            model="nomic-embed-text",
            prompt=chunk
        )
        embedding = response['embedding']
        
        print(f"Chunk {i}: {len(embedding)} dimensions")
        # TODO: Save to database
    
    return chunks

# Test
if __name__ == "__main__":
    # Download sample PDF z ISAP, np. Kodeks cywilny
    chunks = ingest_pdf("kodeks_cywilny.pdf")
```

### 6. RAG Pipeline

**backend/rag.py:**
```python
import ollama
from sqlalchemy.orm import Session
from database import LegalChunk, engine
import numpy as np

def rag_query(question: str, top_k: int = 5):
    # 1. Embedding pytania
    q_embedding = ollama.embeddings(
        model="nomic-embed-text",
        prompt=question
    )['embedding']
    
    # 2. Vector search (simplified - użyj pgvector distance)
    session = Session(engine)
    
    # TODO: Użyj pgvector similarity search
    # SELECT *, embedding <=> %s AS distance
    # FROM legal_chunks
    # ORDER BY distance
    # LIMIT %s
    
    chunks = session.query(LegalChunk).limit(top_k).all()
    
    # 3. Build prompt
    context = "\n\n".join([chunk.content for chunk in chunks])
    
    prompt = f"""
# Retrieval results:
{context}

# User question:
{question}

# Instructions:
Odpowiedz w formacie JSON...
"""
    
    # 4. LLM call
    response = ollama.chat(
        model="qwen2.5-coder:7b",
        messages=[
            {"role": "system", "content": "Jesteś doradcą prawnym..."},
            {"role": "user", "content": prompt}
        ]
    )
    
    return response['message']['content']
```

---

## 🟢 NICE TO HAVE (Później)

### 7. Monaco Editor
```bash
npm install @monaco-editor/react
```

**src/components/views/CodingView.tsx:**
```tsx
import Editor from '@monaco-editor/react'

// Zamień <pre> na:
<Editor
  height="100%"
  language={activeCodeTab}
  value={currentCode}
  theme="vs-dark"
  options={{
    minimap: { enabled: false },
    fontSize: 14
  }}
/>
```

### 8. Export PDF
```bash
npm install jspdf html2canvas
```

### 9. Case Analyzer View
- Upload multi-document
- Batch analysis
- Vulnerability tree

### 10. Regulation Watcher
- Monitor ISAP RSS
- Email alerts
- Diff detection

---

## 📅 TIMELINE SUGEROWANY

### Tydzień 1: Backend Setup
- [ ] PostgreSQL + pgvector
- [ ] Ollama + modele
- [ ] FastAPI basic
- [ ] Frontend connection

### Tydzień 2: RAG MVP
- [ ] Database schema
- [ ] Ingest 5 ustaw
- [ ] Vector search
- [ ] Pierwsze prawdziwe zapytanie RAG

### Tydzień 3: Legal Features
- [ ] Improved prompts
- [ ] Citation extraction
- [ ] Risk scoring
- [ ] Refusal detection

### Tydzień 4: IDE Features
- [ ] Monaco Editor
- [ ] Better code gen prompts
- [ ] Multi-file support

### Tydzień 5-6: Polish
- [ ] Export PDF
- [ ] Case Analyzer
- [ ] Audit Log
- [ ] Testing

---

## 🐛 TROUBLESHOOTING

### Ollama nie startuje
```powershell
# Check if running
Get-Process ollama

# Restart service
Stop-Process -Name ollama -Force
ollama serve
```

### PostgreSQL connection error
```python
# Test connection
import psycopg2
conn = psycopg2.connect("dbname=legalai user=postgres password=yourpassword")
print("Connected!")
```

### CORS error
```python
# W FastAPI main.py upewnij się że:
allow_origins=["http://localhost:5173"]  # Port Vite
```

### Model zbyt wolny
- Użyj mniejszego modelu (3B zamiast 7B)
- GPU acceleration (NVIDIA CUDA)
- Zwiększ RAM

---

## 📞 HELP NEEDED?

Jeśli utkniesz na którymś etapie:
1. Sprawdź logi backendu (`python main.py`)
2. Sprawdź Network tab w DevTools (Chrome F12)
3. Sprawdź czy Ollama działa (`ollama list`)
4. Zadaj konkretne pytanie o błąd

**Powodzenia! 🚀**

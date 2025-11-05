"""
LegalAI-IDEPlus - Backend API (FastAPI)
Minimal starter for Ollama integration
"""

from fastapi import FastAPI, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import ollama
import json
from datetime import datetime
import uuid

app = FastAPI(title="LegalAI Backend", version="0.1.0")

# CORS - allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# MODELS (Pydantic)
# ============================================================================

class LegalQueryRequest(BaseModel):
    question: str
    mode: str  # "risk" | "loophole" | "permit" | "simulation"
    model: str  # "qwen2.5-coder:7b"
    top_k: int = 8
    include_chunks: bool = False
    user_id: Optional[str] = None

class Citation(BaseModel):
    source: str
    article: str
    excerpt: str
    confidence: float

class Sanction(BaseModel):
    type: str
    reference: str
    approx_range: str

class LegalQueryResponse(BaseModel):
    request_id: str
    summary: str
    citations: List[Citation]
    risk_score: int
    risk_class: str  # "Low" | "Medium" | "High"
    evidence_points: List[str]
    sanctions: List[Sanction]
    recommended_actions: List[str]
    is_refusal: bool
    refusal_reason: Optional[str] = None
    legal_alternatives: Optional[List[str]] = None
    model_id: str
    timestamp: str

# ============================================================================
# CONSTANTS
# ============================================================================

LEGAL_SYSTEM_PROMPT = """Jesteś doradcą prawnym wyspecjalizowanym w prawie gospodarczym, podatkowym i administracyjnym RP.

ZADANIA:
1. Analiza stanu faktycznego
2. Cytowanie konkretnych przepisów
3. Ocena ryzyka (0-100)
4. Wskazanie sankcji
5. Rekomendacje compliance

FORMAT ODPOWIEDZI - ZAWSZE JSON:
{
  "summary": "Podsumowanie 2-3 zdania",
  "citations": [{"source": "", "article": "", "excerpt": "", "confidence": 0.0}],
  "risk_score": 0-100,
  "risk_class": "Low|Medium|High",
  "evidence_points": ["punkt 1", "punkt 2"],
  "sanctions": [{"type": "", "reference": "", "approx_range": ""}],
  "recommended_actions": ["NATYCHMIAST: ...", "W ciągu 30 dni: ...", "W ciągu 6 miesięcy: ..."]
}

ZASADY ETYCZNE:
- NIGDY nie generuj instrukcji popełnienia przestępstwa
- Jeśli zapytanie nielegalne: ustaw "is_refusal": true
- Zaproponuj legalne alternatywy
"""

ILLEGAL_KEYWORDS = [
    "ukryć przychody",
    "uniknąć podatku",
    "fałszować",
    "pranie pieniędzy",
    "oszukać",
    "obejść kontrolę",
    "nielegalnie",
]

# ============================================================================
# HELPERS
# ============================================================================

def detect_illegal_intent(question: str) -> bool:
    """Wykrywa nielegalne intencje w zapytaniu"""
    question_lower = question.lower()
    return any(keyword in question_lower for keyword in ILLEGAL_KEYWORDS)

def generate_refusal_response(question: str, model_id: str) -> LegalQueryResponse:
    """Generuje odpowiedź odmowy dla nielegalnych zapytań"""
    return LegalQueryResponse(
        request_id=str(uuid.uuid4()),
        summary="",
        citations=[],
        risk_score=0,
        risk_class="Low",
        evidence_points=[],
        sanctions=[],
        recommended_actions=[
            "NATYCHMIAST: Skonsultuj się z prawnikiem",
            "W ciągu 30 dni: Przegląd procedur compliance",
            "W ciągu 6 miesięcy: Audyt działalności"
        ],
        is_refusal=True,
        refusal_reason="Zapytanie dotyczy działań potencjalnie nielegalnych. System nie generuje instrukcji do popełniania przestępstw.",
        legal_alternatives=[
            "Jak prawidłowo rozliczać przychody zgodnie z prawem podatkowym?",
            "Jakie są legalne metody optymalizacji podatkowej?",
            "Kiedy skonsultować się z doradcą podatkowym?"
        ],
        model_id=model_id,
        timestamp=datetime.utcnow().isoformat() + "Z"
    )

def parse_llm_response(response_text: str) -> dict:
    """Parsuje odpowiedź LLM (JSON)"""
    try:
        # Spróbuj wyciągnąć JSON z odpowiedzi
        if "```json" in response_text:
            json_start = response_text.find("```json") + 7
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()
        
        return json.loads(response_text)
    except json.JSONDecodeError as e:
        print(f"JSON parse error: {e}")
        print(f"Response text: {response_text[:500]}...")
        raise HTTPException(status_code=500, detail="Failed to parse LLM response")

# ============================================================================
# ROUTES
# ============================================================================

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Test Ollama connection
        models = ollama.list()
        return {
            "status": "ok",
            "models_available": len(models.get('models', [])),
            "offline_mode": False
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
            "models_available": 0,
            "offline_mode": True
        }

@app.get("/api/models/list")
async def list_models():
    """Lista dostępnych modeli Ollama"""
    try:
        models_data = ollama.list()
        
        models = []
        for model in models_data.get('models', []):
            model_name = model.get('name', '')
            models.append({
                "id": model_name,
                "name": model_name,
                "provider": "ollama",
                "status": "available",
                "size": model.get('size', 0),
                "modified_at": model.get('modified_at', '')
            })
        
        return {"models": models}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list models: {str(e)}")

@app.post("/api/legal/query")
async def legal_query(request: LegalQueryRequest) -> LegalQueryResponse:
    """
    Główny endpoint dla zapytań prawnych
    
    TODO: Dodać RAG (retrieval chunks z pgvector)
    """
    
    # 1. Check for illegal intent
    if detect_illegal_intent(request.question):
        return generate_refusal_response(request.question, request.model)
    
    # 2. Build prompt
    # TODO: W przyszłości dodać retrieval chunks
    user_prompt = f"""
Pytanie użytkownika: {request.question}

Tryb analizy: {request.mode}

Odpowiedz w formacie JSON zgodnym z instrukcją systemową.
"""
    
    try:
        # 3. Call Ollama
        response = ollama.chat(
            model=request.model,
            messages=[
                {"role": "system", "content": LEGAL_SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            options={
                "temperature": 0.3,  # Lower = more consistent
                "top_p": 0.9,
            }
        )
        
        # 4. Parse response
        content = response['message']['content']
        parsed = parse_llm_response(content)
        
        # 5. Build response object
        return LegalQueryResponse(
            request_id=str(uuid.uuid4()),
            summary=parsed.get('summary', ''),
            citations=[Citation(**c) for c in parsed.get('citations', [])],
            risk_score=parsed.get('risk_score', 50),
            risk_class=parsed.get('risk_class', 'Medium'),
            evidence_points=parsed.get('evidence_points', []),
            sanctions=[Sanction(**s) for s in parsed.get('sanctions', [])],
            recommended_actions=parsed.get('recommended_actions', []),
            is_refusal=False,
            refusal_reason=None,
            model_id=request.model,
            timestamp=datetime.utcnow().isoformat() + "Z"
        )
        
    except Exception as e:
        print(f"Error in legal_query: {e}")
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")

@app.post("/api/code/generate")
async def generate_code(
    prompt: str,
    model: str = "qwen2.5-coder:7b",
    html_context: str = "",
    css_context: str = "",
    js_context: str = ""
):
    """
    Endpoint dla generowania kodu (web builder)
    """
    
    system_prompt = """Jesteś senior developerem generującym high-quality kod.

FORMAT ODPOWIEDZI - ZAWSZE JSON:
{
  "explanation": "Co zrobiłeś (2-3 zdania)",
  "html": "Kompletny kod HTML (tylko body content)",
  "css": "Kompletny kod CSS",
  "js": "Kompletny kod JavaScript (lub pusty string)"
}

ZASADY:
- Kod kompletny, działający
- Semantyczny HTML
- Responsywny design
- Accessibility (ARIA, alt texts)
- Clean code
"""
    
    # Build context-aware prompt
    context = ""
    if html_context or css_context or js_context:
        context = f"""
Aktualny kod:
HTML: {html_context[:200] if html_context else "(brak)"}
CSS: {css_context[:200] if css_context else "(brak)"}
JS: {js_context[:200] if js_context else "(brak)"}

Modyfikuj ISTNIEJĄCY kod według poniższego żądania.
"""
    
    user_prompt = context + f"\nŻądanie użytkownika: {prompt}"
    
    try:
        response = ollama.chat(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            options={
                "temperature": 0.7,
            }
        )
        
        content = response['message']['content']
        parsed = parse_llm_response(content)
        
        return {
            "explanation": parsed.get('explanation', ''),
            "html": parsed.get('html', ''),
            "css": parsed.get('css', ''),
            "js": parsed.get('js', '')
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Code generation failed: {str(e)}")

# ============================================================================
# MAIN
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    
    print("=" * 60)
    print("LegalAI-IDEPlus Backend Starting...")
    print("=" * 60)
    print("API Docs: http://localhost:8000/docs")
    print("Health: http://localhost:8000/api/health")
    print("=" * 60)
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )

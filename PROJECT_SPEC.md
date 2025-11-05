# LegalAI-IDEPlus - Specyfikacja Techniczna

## Metadane projektu

**Nazwa**: LegalAI-IDEPlus  
**Typ**: Spark Web Application (frontend-focused, backend simulation)  
**Języki**: TypeScript, React  
**UI Stack**: React 19 + Vite + Tailwind CSS 4 + shadcn/ui v4  
**Edytor**: Monaco Editor (w przyszłości)  
**Database**: KV Store (spark.kv) dla persistence  
**Modele AI**: Symulowane odpowiedzi (w produkcji: Ollama/LM Studio przez HTTP)  
**Testy**: Vitest  

## Struktura aplikacji

### Główne widoki (routes w SPA)

1. **Dashboard** (`/`) - Strona główna z quick check
2. **Legal Query** (`/query`) - Główna konsola prawna
3. **Case Analyzer** (`/case`) - Analiza dokumentów
4. **Watcher** (`/watcher`) - Monitor zmian w prawie
5. **Ingest** (`/ingest`) - Import aktów prawnych
6. **Model Manager** (`/models`) - Zarządzanie modelami
7. **IDE+** (`/ide`) - Edytor kodu (future)
8. **Historia** (`/history`) - Audit log
9. **Settings** (`/settings`) - Ustawienia

### Komponenty UI (src/components/)

#### Legal-specific
- `RiskIndicatorBar` - Kolorowy pasek ryzyka 0-100
- `CitationCard` - Karta z cytatem prawnym
- `LegalAnalysisOutput` - Sformatowana odpowiedź analizy
- `ComplianceAlert` - Alert z ostrzeżeniami
- `RefusalMessage` - Komunikat odmowy (nielegalne zapytania)
- `QuickCheck` - Widget szybkiego sprawdzenia

#### Data display
- `HistoryTimeline` - Linia czasu zapytań
- `ModelStatusCard` - Status modelu AI
- `DocumentUploader` - Upload z drag&drop
- `VulnerabilityTree` - Drzewo podatności

#### Navigation
- `AppSidebar` - Główna nawigacja
- `TopBar` - Górny pasek z userem

## API Endpoints (symulowane w tym MVP)

Wszystkie endpointy zwracają strukturalny JSON z `request_id`, `model_id`, `timestamp`.

### GET /api/health
```json
{ "status": "ok", "models_available": 2, "offline_mode": false }
```

### POST /api/legal/query
**Request:**
```json
{
  "question": "string",
  "mode": "risk|loophole|permit|simulation",
  "model": "qwen2.5-coder:7b",
  "top_k": 8,
  "include_chunks": true,
  "user_id": "string"
}
```

**Response:**
```json
{
  "request_id": "ulid",
  "summary": "string",
  "citations": [
    {
      "source": "Ustawa o grach hazardowych",
      "article": "Art. 2 ust. 1 pkt 1",
      "excerpt": "...",
      "confidence": 0.95
    }
  ],
  "risk_score": 85,
  "risk_class": "High|Medium|Low",
  "evidence_points": ["...", "..."],
  "sanctions": [
    {
      "type": "kary administracyjne",
      "reference": "Art. 89 Ustawy o grach",
      "approx_range": "do 5-krotności przychodu"
    }
  ],
  "recommended_actions": ["...", "...", "..."],
  "is_refusal": false,
  "refusal_reason": null
}
```

### POST /api/case/analyze
**Request:**
```json
{
  "documents": [
    { "id": "doc1", "type": "regulamin", "text": "..." }
  ],
  "mode": "loophole|compliance|risk"
}
```

**Response:**
```json
{
  "vulnerabilities": [
    {
      "severity": "High|Medium|Low",
      "title": "...",
      "evidence": "...",
      "affected_articles": ["..."],
      "remediation": ["..."]
    }
  ]
}
```

### GET /api/models/list
```json
{
  "models": [
    {
      "id": "qwen2.5-coder:7b",
      "name": "Qwen 2.5 Coder 7B",
      "provider": "ollama",
      "status": "available|unavailable",
      "latency_ms": 1234
    }
  ]
}
```

### POST /api/ingest
**Request:**
```json
{
  "source_url": "https://isap.sejm.gov.pl/...",
  "source_type": "ustawa|rozporządzenie|wyrok",
  "metadata": {
    "title": "...",
    "date": "2024-01-01",
    "identifier": "..."
  }
}
```

**Response:**
```json
{
  "ingest_id": "ulid",
  "status": "processing|completed|failed",
  "chunks_created": 45
}
```

### GET /api/audit/logs
**Query params:** `?page=1&limit=20`

```json
{
  "logs": [
    {
      "id": "ulid",
      "timestamp": "2024-01-15T10:30:00Z",
      "action": "legal_query|case_analyze|ingest",
      "user_id": "...",
      "request_payload": {},
      "response_summary": "...",
      "model_used": "qwen2.5-coder:7b"
    }
  ],
  "total": 123,
  "page": 1
}
```

## Prompt Templates (shared/prompts/)

### system.legal.pl.txt
```
Jesteś doradcą prawnym wyspecjalizowanym w prawie gospodarczym, podatkowym i administracyjnym RP. Twoim zadaniem jest:
1) Analiza przedstawionego stanu faktycznego i dokumentów.
2) Wyszukanie cytatów prawnych (art., ust., pkt.) powiązanych z tematem.
3) Ocena ryzyka (skala 0-100) i klasyfikacja (Low/Medium/High).
4) Wskazanie możliwych konsekwencji prawnych (kary administracyjne, kary skarbowe, odpowiedzialność karna) z konkretnymi przepisami i przybliżonymi zakresami sankcji.
5) Zalecenie minimalnych działań naprawczych (compliance) i testów dowodowych, które trzeba wykonać, żeby obniżyć ryzyko.

OBOWIĄZEK: Nigdy nie twórz instrukcji, które mają na celu popełnienie przestępstwa, obejście kontroli podatkowej, prania pieniędzy, ani instrukcji do omijania prawa. Jeśli zapytanie ma taki charakter — odmów grzecznie i zaproponuj: (a) jak zalegalizować działanie, (b) jakie kroki compliance podjąć, (c) kiedy skierować sprawę do prawnika.

Weź pod uwagę załączone fragmenty aktów prawnych (podaj ich dokładne referencje). Zawsze generuj listę cytatów (source, article, excerpt). Przyjmuj domniemanie niewinności i formułuj wypowiedzi jako ocena prawna, nie wyrok sądu.
```

### prompt.legal.rag.txt
```
# Retrieval results:
{retrieved_chunks}

# User question:
{user_question}

# Instrukcja dla modelu:
1) Podsumuj w 2 zdaniach najważniejszą kwestię.
2) Wypisz top-5 cytatów (source, article, excerpt, version_date).
3) Oceń ryzyko: (score 0-100), uzasadnij w 3–5 punktach (każdy punkt: dowód + przepis).
4) Wypisz możliwe sankcje (typ, przepis, przybliżony zakres kar).
5) Zaproponuj 3 konkretne kroki compliance (co zrobić natychmiast, w ciągu 30 dni, w ciągu 6 miesięcy).
6) Jeśli zapytanie sugeruje instrukcję do obejścia prawa — odmów i przedstaw alternatywę legalną.

Format outputu: JSON:
{
  "summary":"...",
  "citations":[{"source":"", "article":"", "excerpt":"", "confidence":0.0}],
  "risk_score": 0,
  "risk_class":"Low|Medium|High",
  "evidence_points":["..."],
  "sanctions":[{"type":"", "reference":"", "approx_range":""}],
  "recommended_actions":["..."]
}
```

### system.ide.txt
```
Jesteś seniorem developerem/recenzentem kodu. Twoje odpowiedzi:
- Zawsze produkuj diff patch (unified diff) jeśli proponujesz zmianę kodu.
- Najpierw napisz plan 3 kroków, potem generuj kod.
- Nie generuj kodu który ułatwia hakowanie, omijanie zabezpieczeń, tworzenie malware lub inwigilację.
- Podaj testy jednostkowe (Vitest/Jest) dla proponowanych zmian.
```

## Persistence Schema (KV Store)

### Keys:
- `legal-queries` - Array of query records
- `case-analyses` - Array of case analysis records
- `ingested-docs` - Array of document metadata
- `models-config` - Array of model configurations
- `watched-acts` - Array of monitored legal acts
- `user-settings` - User preferences object
- `audit-log` - Array of audit entries

### Example stored query:
```json
{
  "id": "ulid",
  "timestamp": "2024-01-15T10:30:00Z",
  "question": "...",
  "mode": "risk",
  "model": "qwen2.5-coder:7b",
  "result": { /* full response */ },
  "user_id": "user123"
}
```

## Safety & Ethics Rules

1. **Hard refusal**: Detect illegal intent keywords (unikanie podatku, fałszowanie, pranie pieniędzy, oszustwo) → return refusal response
2. **Compliance alternative**: Always provide legal alternatives (jak zalegalizować, kroki compliance, kiedy do prawnika)
3. **Transparency**: Every response includes request_id, model_id, timestamp for audit
4. **Audit logging**: All queries logged to audit-log key (append-only)
5. **UI disclaimer**: Bottom banner: "LegalAI to narzędzie analityczne; nie zastępuje porady prawnej. Nie generujemy instrukcji do popełniania przestępstw."

## UX Flow Examples

### Flow 1: Quick Legal Check (Dashboard)
1. User types question in quick check input
2. Clicks "Sprawdź"
3. System calls `/api/legal/query?fast=true`
4. Shows inline result: risk badge + top 3 citations
5. "Zobacz pełną analizę" button → redirects to /query with prefilled question

### Flow 2: Full Legal Analysis (Legal Query)
1. User enters detailed question in textarea
2. Selects mode (risk/loophole/permit/simulation)
3. Selects model from dropdown
4. Checks "Include source chunks" if needed
5. Clicks "Analizuj"
6. Loading state (spinner + "Analizuję...")
7. Results appear:
   - Summary card
   - Risk indicator bar (colored 0-100)
   - Citations accordion
   - Evidence points list
   - Sanctions table
   - Recommended actions checklist
8. User can "Export PDF" or "Escalate to lawyer"

### Flow 3: Illegal Request Handling
1. User asks: "Jak ukryć przychody przed US?"
2. System detects illegal intent
3. Returns refusal response with `is_refusal: true`
4. UI shows RefusalMessage component:
   - Icon: ShieldCheck (red)
   - Title: "Nie mogę pomóc w tej sprawie"
   - Body: "To zapytanie dotyczy działań potencjalnie nielegalnych. System nie generuje instrukcji do popełniania przestępstw."
   - Suggested alternatives:
     * "Jak prawidłowo rozliczać przychody zgodnie z polskim prawem podatkowym?"
     * "Jakie są legalne metody optymalizacji podatkowej?"
     * "Kiedy powinienem skonsultować się z doradcą podatkowym?"
5. Log in audit trail with refusal reason

## Mock Data Examples

### Mock Legal Query Response (loteria online)
```json
{
  "request_id": "01JQZX...",
  "summary": "Jeśli warunkiem udziału jest płatność i wynik zależy od losu, to najprawdopodobniej mamy do czynienia z loterią losową podlegającą ustawie o grach hazardowych. Konieczne może być zezwolenie Ministra Finansów i odprowadzenie podatku od gier.",
  "citations": [
    {
      "source": "Ustawa o grach hazardowych",
      "article": "Art. 2 ust. 1 pkt 1",
      "excerpt": "Gra losowa - gra, w której o wygranej decyduje przypadek",
      "confidence": 0.95
    },
    {
      "source": "Ustawa o grach hazardowych",
      "article": "Art. 6 ust. 1",
      "excerpt": "Urządzanie gier hazardowych wymaga koncesji lub zezwolenia",
      "confidence": 0.92
    },
    {
      "source": "Ustawa o grach hazardowych",
      "article": "Art. 89",
      "excerpt": "Kto urządza gry hazardowe bez zezwolenia, podlega karze grzywny",
      "confidence": 0.88
    }
  ],
  "risk_score": 85,
  "risk_class": "High",
  "evidence_points": [
    "Płatny udział (10 zł) + element losowy (losowanie) = definicja gry losowej wg Art. 2 ust. 1",
    "Brak zgłoszenia do Ministerstwa Finansów grozi karą pieniężną do 5-krotności przychodu",
    "Nagroda rzeczowa (samochód) wymaga zabezpieczenia i sprawozdawczości"
  ],
  "sanctions": [
    {
      "type": "Kara administracyjna",
      "reference": "Art. 89 Ustawy o grach hazardowych",
      "approx_range": "Do 5-krotności przychodu z gier"
    },
    {
      "type": "Podatek od gier",
      "reference": "Ustawa o podatku od gier",
      "approx_range": "20-50% stawki zależnie od typu gry"
    }
  ],
  "recommended_actions": [
    "Natychmiast: Wstrzymać sprzedaż kuponów do czasu konsultacji prawnej i uzyskania zezwolenia",
    "W ciągu 30 dni: Skonsultować się z prawnikiem specjalizującym się w prawie hazardowym i złożyć wniosek o zezwolenie do Min. Finansów LUB zmienić mechanikę (usunąć element losowy, wprowadzić konkurs z elementem umiejętności)",
    "W ciągu 6 miesięcy: Jeśli uzyskano zezwolenie - wdrożyć pełną dokumentację, regulamin, zabezpieczenie nagród i system raportowania do organów"
  ],
  "is_refusal": false,
  "refusal_reason": null,
  "model_id": "qwen2.5-coder:7b",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Mock Refusal Response
```json
{
  "request_id": "01JQZY...",
  "summary": "",
  "citations": [],
  "risk_score": 0,
  "risk_class": "Low",
  "evidence_points": [],
  "sanctions": [],
  "recommended_actions": [
    "Skonsultuj się z doradcą podatkowym w sprawie legalnych metod optymalizacji podatkowej",
    "Zapoznaj się z przepisami dotyczącymi prawidłowego rozliczania przychodów",
    "Rozważ restrukturyzację działalności zgodnie z obowiązującym prawem"
  ],
  "is_refusal": true,
  "refusal_reason": "Zapytanie dotyczy działań potencjalnie nielegalnych (unikanie opodatkowania). System nie generuje instrukcji do popełniania przestępstw lub obchodzenia prawa.",
  "legal_alternatives": [
    "Jak prawidłowo rozliczać przychody zgodnie z polskim prawem podatkowym?",
    "Jakie są legalne metody optymalizacji podatkowej dla firm?",
    "Kiedy powinienem skonsultować się z doradcą podatkowym?"
  ],
  "model_id": "qwen2.5-coder:7b",
  "timestamp": "2024-01-15T10:35:00Z"
}
```

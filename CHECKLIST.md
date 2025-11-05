# ✅ IMPLEMENTATION CHECKLIST

**Projekt:** LegalAI-IDEPlus  
**Cel:** Podłączenie lokalnych modeli AI + baza prawna  
**Deadline:** 6 tygodni

---

## TYDZIEŃ 1: Backend Setup ⏰ Deadline: ___________

### PostgreSQL + pgvector
- [ ] Zainstalować PostgreSQL (`winget install PostgreSQL.PostgreSQL`)
- [ ] Uruchomić pgAdmin/psql
- [ ] Utworzyć bazę `legalai` (`CREATE DATABASE legalai;`)
- [ ] Włączyć pgvector (`CREATE EXTENSION vector;`)
- [ ] Przetestować połączenie (`\c legalai`)

### Ollama
- [ ] Zainstalować Ollama (`winget install Ollama.Ollama`)
- [ ] Uruchomić `ollama serve` (w osobnym terminalu)
- [ ] Pobrać `qwen2.5-coder:7b` (`ollama pull qwen2.5-coder:7b`)
- [ ] Pobrać `nomic-embed-text` (`ollama pull nomic-embed-text`)
- [ ] Przetestować model (`ollama run qwen2.5-coder:7b "test"`)

### Python Backend
- [ ] Utworzyć folder `backend/`
- [ ] Utworzyć venv (`python -m venv venv`)
- [ ] Aktywować venv (`.\venv\Scripts\Activate.ps1`)
- [ ] Zainstalować zależności (`pip install -r backend_requirements.txt`)
- [ ] Skopiować `backend_starter.py` → `backend/main.py`
- [ ] Utworzyć `.env` z DATABASE_URL
- [ ] Uruchomić backend (`python main.py`)
- [ ] Test: `curl http://localhost:8000/api/health`

### Frontend Connection
- [ ] Zaktualizować `src/lib/api.ts` (usunąć mock, dodać fetch)
- [ ] Utworzyć `.env.local` z `VITE_API_BASE=http://localhost:8000`
- [ ] Uruchomić frontend (`npm run dev`)
- [ ] Test: Zadać pytanie w UI
- [ ] Sprawdzić czy odpowiedź z Ollama (nie mock!)

**✅ MILESTONE 1:** Pierwsze prawdziwe zapytanie AI działa!

---

## TYDZIEŃ 2-3: RAG Implementation ⏰ Deadline: ___________

### Database Schema
- [ ] Utworzyć `backend/database.py` (schema legal_acts, legal_chunks)
- [ ] Uruchomić: `python database.py` (create tables)
- [ ] Sprawdzić w pgAdmin czy tabele istnieją

### Ingest Pipeline
- [ ] Pobrać 1 ustawa PDF z ISAP (np. Kodeks cywilny)
- [ ] Utworzyć `backend/ingest.py`
- [ ] Zaimplementować PDF → text extraction
- [ ] Chunking (RecursiveCharacterTextSplitter, 800 tokens)
- [ ] Generate embeddings (nomic-embed-text)
- [ ] Save to legal_chunks table
- [ ] Test: `python ingest.py kodeks_cywilny.pdf`
- [ ] Sprawdzić w pgAdmin: `SELECT COUNT(*) FROM legal_chunks;`

### Vector Search
- [ ] Utworzyć `backend/rag.py`
- [ ] Zaimplementować embedding query
- [ ] Vector similarity search (pgvector `<=>` operator)
- [ ] Retrieve top 5 chunks
- [ ] Build prompt template z chunks
- [ ] Test: `python rag.py "Art. 353"`

### Integration
- [ ] Zaktualizować `/api/legal/query` endpoint
- [ ] Dodać RAG pipeline (retrieve → build prompt → LLM)
- [ ] Przetestować w UI
- [ ] Sprawdzić czy citations są z retrieval results

**✅ MILESTONE 2:** RAG działa! System cytuje konkretne artykuły!

---

## TYDZIEŃ 3-4: Legal Features Enhancement ⏰ Deadline: ___________

### Prompt Engineering
- [ ] Zaktualizować system prompt (PROMPTS_ADVANCED.md)
- [ ] Dodać RAG query template
- [ ] Testować quality (czy citations relevantne?)
- [ ] Tuning temperature (0.2-0.4 dla consistency)

### More Legal Data
- [ ] Ingest 10 kluczowych ustaw:
  - [ ] Kodeks cywilny
  - [ ] Ustawa o grach hazardowych
  - [ ] RODO
  - [ ] Ustawa o ochronie danych osobowych
  - [ ] Ordynacja podatkowa
  - [ ] Kodeks pracy
  - [ ] Ustawa o prawach konsumenta
  - [ ] Prawo przedsiębiorców
  - [ ] Ustawa o VAT
  - [ ] Kodeks spółek handlowych
- [ ] Batch ingest script
- [ ] Sprawdzić: `SELECT COUNT(*) FROM legal_acts;` (powinno być 10+)

### Quality Assurance
- [ ] Test 20 przykładowych pytań
- [ ] Sprawdzić precision/recall cytatów
- [ ] Dodać confidence threshold (min 0.7)
- [ ] Logging wszystkich zapytań do audit

**✅ MILESTONE 3:** Baza 10+ ustaw, wysokiej jakości odpowiedzi!

---

## TYDZIEŃ 4-5: IDE Features & Polish ⏰ Deadline: ___________

### Monaco Editor
- [ ] `npm install @monaco-editor/react`
- [ ] Zaktualizować `CodingView.tsx` (zamienić `<pre>` na `<Editor>`)
- [ ] Syntax highlighting (HTML/CSS/JS)
- [ ] Test: Wygenerować kod, sprawdzić highlighting

### Code Generation Improvements
- [ ] Zaktualizować system prompt dla kodu (PROMPTS_ADVANCED.md)
- [ ] Test generowania różnych typów stron
- [ ] Dodać format code (Prettier integration?)

### Export Features
- [ ] `npm install jspdf html2canvas`
- [ ] Zaimplementować Export PDF (legal memo)
- [ ] Test: Wygenerować raport, sprawdzić PDF

### UI Improvements
- [ ] Dark mode toggle (next-themes already installed)
- [ ] Loading states (skeletons)
- [ ] Error boundaries
- [ ] Empty states
- [ ] Toast notifications (Sonner already installed)

**✅ MILESTONE 4:** Monaco Editor działa, Export PDF działa!

---

## TYDZIEŃ 6: Testing & Launch Prep ⏰ Deadline: ___________

### User Testing
- [ ] 5 osób przetestuje aplikację
- [ ] Zbierz feedback
- [ ] Lista bugów (create GitHub issues)
- [ ] Prioritize i napraw critical bugs

### Documentation
- [ ] User guide (jak używać)
- [ ] API documentation (Swagger already done)
- [ ] README update
- [ ] Screenshots/GIFs

### Performance
- [ ] Check loading times (<3s)
- [ ] Optimize images
- [ ] Lazy loading components
- [ ] Build production: `npm run build`

### Security
- [ ] Input validation (backend)
- [ ] SQL injection prevention (parameterized queries)
- [ ] CORS properly configured
- [ ] Rate limiting (optional)
- [ ] HTTPS (jeśli deploy)

### Launch
- [ ] Final testing wszystkich features
- [ ] Backup database
- [ ] Prepare demo script
- [ ] Launch announcement

**✅ MILESTONE 5:** MVP READY FOR PRODUCTION! 🚀

---

## OPTIONAL: Advanced Features (Later)

### Case Analyzer
- [ ] Multi-document upload view
- [ ] Batch analysis endpoint
- [ ] Vulnerability detection
- [ ] Report generation

### Regulation Watcher
- [ ] ISAP RSS feed scraper
- [ ] Diff detection (new vs old version)
- [ ] Email notifications
- [ ] Subscription management

### Model Manager
- [ ] List installed models UI
- [ ] Pull new models
- [ ] Resource monitoring (RAM/CPU)
- [ ] Model switching

### Full Audit Log
- [ ] Audit log view
- [ ] Filter by user/date/action
- [ ] Export CSV
- [ ] GDPR retraction (soft delete)

---

## 📊 PROGRESS TRACKER

**Tydzień 1:** [ ] 0% → [ ] 25% → [ ] 50% → [ ] 75% → [ ] 100%  
**Tydzień 2:** [ ] 0% → [ ] 25% → [ ] 50% → [ ] 75% → [ ] 100%  
**Tydzień 3:** [ ] 0% → [ ] 25% → [ ] 50% → [ ] 75% → [ ] 100%  
**Tydzień 4:** [ ] 0% → [ ] 25% → [ ] 50% → [ ] 75% → [ ] 100%  
**Tydzień 5:** [ ] 0% → [ ] 25% → [ ] 50% → [ ] 75% → [ ] 100%  
**Tydzień 6:** [ ] 0% → [ ] 25% → [ ] 50% → [ ] 75% → [ ] 100%  

**Overall Progress:** _____ %

---

## 🎯 SUCCESS CRITERIA

### Technical:
- [ ] Backend responds <3s average
- [ ] RAG precision >80%
- [ ] Zero critical bugs
- [ ] All tests passing
- [ ] Build succeeds

### User Experience:
- [ ] User can ask legal question and get answer in <10s
- [ ] Citations are relevant (user confirms)
- [ ] Code generation works for 10+ prompts
- [ ] UI is responsive (mobile + desktop)
- [ ] No errors in normal usage

### Business:
- [ ] 5+ beta users satisfied
- [ ] Demo ready for presentation
- [ ] Documentation complete
- [ ] Roadmap for v2.0 defined

---

## 🚨 BLOCKERS LOG

| Date | Blocker | Status | Resolution |
|------|---------|--------|------------|
|      |         |        |            |
|      |         |        |            |
|      |         |        |            |

---

## 📝 NOTES

_Space for your notes, ideas, decisions:_

---

**Start Date:** ___________  
**Target Completion:** ___________  
**Actual Completion:** ___________

**Powodzenia! 🚀**

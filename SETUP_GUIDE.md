# 🚀 SETUP GUIDE - Krok po kroku

## Wymagania wstępne

- **Windows 10/11**
- **Python 3.11+** - [Download](https://www.python.org/downloads/)
- **Node.js 18+** - już zainstalowany (dla Vite)
- **Git** - [Download](https://git-scm.com/download/win)
- **PowerShell** - wbudowany w Windows

---

## KROK 1: PostgreSQL + pgvector (15 minut)

### 1.1 Instalacja PostgreSQL

```powershell
# Opcja 1: winget (Windows 11)
winget install PostgreSQL.PostgreSQL

# Opcja 2: Installer (Windows 10)
# Download z https://www.postgresql.org/download/windows/
# Uruchom installer, zapamiętaj password dla użytkownika postgres
```

### 1.2 Weryfikacja instalacji

```powershell
# Sprawdź wersję
psql --version
# Powinno pokazać: psql (PostgreSQL) 16.x

# Zaloguj się do PostgreSQL
psql -U postgres
# Wpisz password ustawiony podczas instalacji
```

### 1.3 Stwórz bazę danych

```sql
-- W psql prompt:
CREATE DATABASE legalai;

-- Przełącz się na nową bazę
\c legalai

-- Zainstaluj pgvector extension
CREATE EXTENSION vector;

-- Sprawdź czy działa
SELECT * FROM pg_extension WHERE extname = 'vector';

-- Wyjdź z psql
\q
```

**✅ Checkpoint:** `SELECT * FROM pg_extension` zwraca wiersz z 'vector'

---

## KROK 2: Ollama (10 minut)

### 2.1 Instalacja Ollama

```powershell
# Opcja 1: winget
winget install Ollama.Ollama

# Opcja 2: Installer
# Download z https://ollama.ai/download/windows
```

### 2.2 Uruchom Ollama service

```powershell
# Start service (w nowym terminalu PowerShell)
ollama serve

# Zostaw ten terminal otwarty! Ollama musi działać w tle.
```

### 2.3 Pull modeli AI

```powershell
# W NOWYM terminalu PowerShell:

# Model do analizy prawnej (7B parameters, ~4GB)
ollama pull qwen2.5-coder:7b

# Model do embeddings (dla RAG w przyszłości)
ollama pull nomic-embed-text

# (Opcjonalnie) Mniejszy model jeśli mało RAM
ollama pull qwen2.5-coder:3b

# Sprawdź zainstalowane modele
ollama list
```

**Output powinien wyglądać tak:**
```
NAME                    ID              SIZE    MODIFIED
qwen2.5-coder:7b        abc123def       4.7 GB  2 minutes ago
nomic-embed-text:latest xyz789abc       274 MB  1 minute ago
```

### 2.4 Test modelu

```powershell
# Przetestuj model
ollama run qwen2.5-coder:7b "Wyjaśnij czym jest Art. 353¹ Kodeksu cywilnego"

# Powinno zwrócić odpowiedź o swobodzie umów
```

**✅ Checkpoint:** Model odpowiada po polsku o kodeksie cywilnym

---

## KROK 3: Python Backend (15 minut)

### 3.1 Stwórz folder backend

```powershell
# W głównym folderze projektu
cd c:\Users\Aneta\Downloads\legalai-ideplus-main\legalai-ideplus-main

# Stwórz folder backend
mkdir backend
cd backend
```

### 3.2 Stwórz virtual environment

```powershell
# Stwórz venv
python -m venv venv

# Aktywuj (WAŻNE!)
.\venv\Scripts\Activate.ps1

# Jeśli błąd "execution policy":
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Sprawdź czy aktywny (powinno być (venv) przed promptem)
```

### 3.3 Zainstaluj zależności

```powershell
# Upewnij się że jesteś w folderze backend z aktywnym venv

# Instalacja
pip install -r ..\backend_requirements.txt

# Alternatywnie pojedynczo:
pip install fastapi uvicorn ollama sqlalchemy psycopg2-binary pgvector pypdf2 python-multipart
```

### 3.4 Skopiuj plik backendu

```powershell
# Plik backend_starter.py już istnieje w głównym folderze

# Skopiuj do backend/
copy ..\backend_starter.py .\main.py

# Lub po prostu zmień nazwę
move ..\backend_starter.py .\main.py
```

### 3.5 Konfiguracja

```powershell
# Stwórz .env file
New-Item .env

# Edytuj .env (Notepad)
notepad .env
```

**Zawartość .env:**
```
DATABASE_URL=postgresql://postgres:TWOJE_HASLO@localhost/legalai
OLLAMA_HOST=http://localhost:11434
```

Zamień `TWOJE_HASLO` na password PostgreSQL.

### 3.6 Uruchom backend

```powershell
# Upewnij się że:
# 1. Ollama serve działa (w innym terminalu)
# 2. PostgreSQL działa
# 3. venv aktywny

# Uruchom
python main.py
```

**Output powinien wyglądać tak:**
```
============================================================
LegalAI-IDEPlus Backend Starting...
============================================================
API Docs: http://localhost:8000/docs
Health: http://localhost:8000/api/health
============================================================
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 3.7 Test backendu

```powershell
# W NOWYM terminalu PowerShell:

# Test health endpoint
curl http://localhost:8000/api/health

# Powinno zwrócić JSON:
# {"status":"ok","models_available":2,"offline_mode":false}
```

**Lub otwórz w przeglądarce:**
- http://localhost:8000/docs - Swagger UI (interaktywna dokumentacja)
- http://localhost:8000/api/health - Health check

**✅ Checkpoint:** Backend odpowiada, Swagger UI działa

---

## KROK 4: Połącz Frontend (10 minut)

### 4.1 Aktualizuj lib/api.ts

```powershell
# W głównym folderze projektu (nie backend!)
cd c:\Users\Aneta\Downloads\legalai-ideplus-main\legalai-ideplus-main

# Otwórz src/lib/api.ts w edytorze
code src/lib/api.ts
```

**Zamień zawartość pliku na:**

```typescript
import type {
  LegalQueryRequest,
  LegalQueryResponse,
  ModelInfo,
} from "./types"

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

// REAL API call (nie mock!)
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

### 4.2 Dodaj .env.local

```powershell
# W głównym folderze
New-Item .env.local

# Edytuj
notepad .env.local
```

**Zawartość .env.local:**
```
VITE_API_BASE=http://localhost:8000
```

### 4.3 Uruchom frontend

```powershell
# Zainstaluj zależności (jeśli jeszcze nie)
npm install

# Uruchom dev server
npm run dev
```

**Output:**
```
  VITE v6.x.x  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

**✅ Checkpoint:** Frontend działa na http://localhost:5173

---

## KROK 5: End-to-End Test (5 minut)

### 5.1 Sprawdź wszystko działa

**3 terminale powinny być otwarte:**

1. **Terminal 1 - Ollama:**
   ```powershell
   ollama serve
   ```

2. **Terminal 2 - Backend:**
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   python main.py
   ```

3. **Terminal 3 - Frontend:**
   ```powershell
   npm run dev
   ```

### 5.2 Test w przeglądarce

1. Otwórz http://localhost:5173
2. Kliknij przycisk **Scales** (tryb prawny)
3. Kliknij **"Nowa rozmowa"** w sidebarze
4. Wpisz pytanie: **"Czy sprzedaż kuponów z losowaniem samochodu wymaga zezwolenia?"**
5. Kliknij **Wyślij** (ikona samolotu)

**Spodziewany rezultat:**
- Loading indicator (3 bouncing dots)
- Po ~5-15 sekund odpowiedź od AI
- Analiza z oceną ryzyka, cytatami, rekomendacjami

**✅ Checkpoint:** Otrzymałeś odpowiedź od prawdziwego modelu Ollama!

### 5.3 Test generowania kodu

1. Kliknij przycisk **Code** (tryb IDE)
2. Wpisz prompt: **"Zrób prostą landing page dla kawiarni"**
3. Kliknij **Wyślij**

**Spodziewany rezultat:**
- Panel Chat: Twoje pytanie + odpowiedź AI
- Panel Code: Wygenerowany HTML/CSS/JS
- Panel Preview: Live preview strony

**✅ Checkpoint:** Kod wygenerowany, preview działa!

---

## 🎉 GRATULACJE!

**Masz działający system z prawdziwym AI!** 🚀

### Co właśnie osiągnąłeś:
✅ PostgreSQL + pgvector zainstalowane  
✅ Ollama z modelami AI uruchomione  
✅ Backend FastAPI działający  
✅ Frontend połączony z backendem  
✅ Pierwsze prawdziwe zapytanie AI wykonane  

---

## 🔄 Następne kroki (opcjonalne)

### 1. Setup RAG (Vector Search)
- Ingest pierwszej ustawy PDF
- Embeddings + pgvector
- Vector search w `/api/legal/query`

Zobacz: **TODO_PRIORITY.md** sekcja "RAG Implementation"

### 2. Monaco Editor
```powershell
npm install @monaco-editor/react
```
Aktualizuj `CodingView.tsx` (przykład w PROMPTS_ADVANCED.md)

### 3. Export PDF
```powershell
npm install jspdf html2canvas
```

### 4. Więcej modeli
```powershell
ollama pull deepseek-coder:6.7b
ollama pull mistral:7b
ollama pull llama3.2:3b
```

---

## 🐛 Troubleshooting

### Problem: "Ollama not running"

**Rozwiązanie:**
```powershell
# Check process
Get-Process ollama

# Jeśli nie działa:
ollama serve
```

### Problem: "PostgreSQL connection failed"

**Rozwiązanie:**
```powershell
# Sprawdź czy PostgreSQL działa
Get-Service postgresql*

# Jeśli zatrzymany:
Start-Service postgresql-x64-16  # Nazwa może być inna
```

### Problem: "CORS error in browser"

**Rozwiązanie:**
Sprawdź `backend/main.py`:
```python
allow_origins=["http://localhost:5173"]  # Port musi się zgadzać!
```

### Problem: "Model too slow"

**Rozwiązanie:**
```powershell
# Użyj mniejszego modelu
ollama pull qwen2.5-coder:3b

# Lub zwiększ RAM w Docker Desktop (jeśli używasz)
```

### Problem: "Module not found"

**Rozwiązanie:**
```powershell
# Upewnij się że venv aktywny
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install -r backend_requirements.txt
```

---

## 📞 Need Help?

Jeśli utkniesz:
1. Sprawdź logi w terminalu backendu
2. Sprawdź Network tab w Chrome DevTools (F12)
3. Sprawdź `ollama list` - czy modele zainstalowane
4. Przejrzyj ten guide od początku

---

## 🎓 Dalsze zasoby

- **Ollama Docs:** https://github.com/ollama/ollama/blob/main/docs/api.md
- **FastAPI Tutorial:** https://fastapi.tiangolo.com/tutorial/
- **pgvector Guide:** https://github.com/pgvector/pgvector

---

**Powodzenia! 🚀**

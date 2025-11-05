# LegalAI-IDEPlus

**AI-Powered Legal Compliance Assistant with Integrated Development Environment**

LegalAI-IDEPlus to zaawansowane narzędzie analityczne łączące prawną wiedzę ekspercką z możliwościami AI do oceny ryzyka prawnego, analizy dokumentów i wsparcia compliance zgodnie z polskim prawem.

---

## 📚 NOWA DOKUMENTACJA DOSTĘPNA!

**Kompletna analiza projektu została przeprowadzona (4 listopada 2025).**

### 🚀 Szybki start:
1. **[QUICK_SUMMARY.md](QUICK_SUMMARY.md)** - Przeczytaj najpierw! (5 min)
2. **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Krok po kroku setup Ollama + Backend
3. **[TODO_PRIORITY.md](TODO_PRIORITY.md)** - Konkretny plan działania

### 📖 Pełna dokumentacja:
- **[DOKUMENTACJA_INDEX.md](DOKUMENTACJA_INDEX.md)** - Spis wszystkich dokumentów
- **[RAPORT_ANALIZY.md](RAPORT_ANALIZY.md)** - Pełna analiza (40+ stron)
- **[PROMPTS_ADVANCED.md](PROMPTS_ADVANCED.md)** - Ulepszone prompty AI
- **[backend_starter.py](backend_starter.py)** - Gotowy kod FastAPI

**Status:** MVP frontend działa, backend do podłączenia (Ollama + PostgreSQL)  
**Następny krok:** [SETUP_GUIDE.md](SETUP_GUIDE.md) → Setup Ollama (15 min)

---

## 🎯 Cel projektu

Zapewnić firmom i prawnikom narzędzie do:
- **Szybkiej oceny ryzyka prawnego** działań biznesowych
- **Analizy zgodności dokumentów** z przepisami
- **Monitorowania zmian** w aktach prawnych
- **Wsparcia w compliance** z przejrzystym audytem

**Zasada etyczna**: System **nigdy nie generuje instrukcji do popełniania przestępstw** ani obchodzenia prawa. Zamiast tego oferuje alternatywy legalne i kroki naprawcze zgodne z compliance.

## ✨ Funkcjonalności

### ✅ Zaimplementowane (MVP)

#### 1. **Dashboard**
- Przegląd statusu modeli AI
- Statystyki zapytań
- Szybkie sprawdzenie ryzyka prawnego (quick check)
- Alerty i ostatnie zapytania

#### 2. **Legal Query Console**
- Pełna analiza prawna z oceną ryzyka (0-100)
- 4 tryby analizy:
  - **Analiza ryzyka** - kompleksowa ocena zagrożeń prawnych
  - **Znajdź lukę** - identyfikacja potencjalnych podatności
  - **Czy wymaga zezwolenia?** - weryfikacja wymogów regulacyjnych
  - **Symulacja konsekwencji** - przewidywanie skutków prawnych
- Cytaty prawne z poziomem pewności
- Możliwe sankcje z zakresami kar
- Konkretne kroki naprawcze (compliance)
- **Automatyczna odmowa nielegalnych zapytań** z propozycją legalnych alternatyw

#### 3. **Ethical Guardrails**
- Detekcja nielegalnych intencji (unikanie podatków, pranie pieniędzy, oszustwa)
- Komunikaty odmowy z wyjaśnieniem
- Propozycja legalnych alternatyw
- Pełny audit trail wszystkich odmów

### 🚧 W rozwoju

- **Case Analyzer** - analiza wielu dokumentów naraz
- **Regulation Watcher** - monitoring zmian w prawie
- **Document Ingest** - import aktów prawnych do RAG
- **Model Manager** - zarządzanie modelami lokalnymi
- **IDE+ with Copilot** - edytor kodu z asystentem AI
- **Full Audit Log** - szczegółowa historia z GDPR compliance

## 🏗️ Architektura

### Frontend
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS 4** + **shadcn/ui v4** (40+ komponentów)
- **IBM Plex Sans & Mono** - profesjonalna typografia
- **Framer Motion** - subtelne animacje
- **Phosphor Icons** - spójny system ikon

### Persistence
- **Spark KV Store** (`useKV` hook) - dane w sesji
- Przykładowe klucze:
  - `legal-queries` - historia zapytań
  - `models-config` - konfiguracja modeli
  - `user-settings` - ustawienia użytkownika

### AI Integration (Symulacja w MVP)
W pełnej wersji:
- **Ollama / LM Studio / llama.cpp** - lokalne modele LLM
- **pgvector** - wektorowa baza wiedzy prawnej
- **RAG pipeline** - retrieval + rerank + prompt + LLM

Obecnie: Symulowane odpowiedzi z przykładowymi danymi

## 🚀 Uruchomienie

```bash
# Instalacja zależności
npm install

# Uruchomienie w trybie deweloperskim
npm run dev

# Build produkcyjny
npm run build

# Preview buildu
npm run preview
```

Aplikacja będzie dostępna na `http://localhost:5173`

## 📖 Struktura projektu

```
/workspaces/spark-template/
├── PRD.md                          # Product Requirements Document
├── PROJECT_SPEC.md                 # Specyfikacja techniczna
├── prompts/                        # Szablony promptów dla LLM
│   ├── system.legal.pl.txt        # System prompt - doradca prawny
│   ├── prompt.legal.rag.txt       # Template RAG pipeline
│   └── system.ide.txt             # System prompt - code assistant
├── src/
│   ├── components/
│   │   ├── legal/                 # Komponenty prawne
│   │   │   ├── RiskIndicatorBar.tsx
│   │   │   ├── CitationCard.tsx
│   │   │   ├── LegalAnalysisOutput.tsx
│   │   │   └── RefusalMessage.tsx
│   │   ├── layout/                # Layout i nawigacja
│   │   │   ├── AppSidebar.tsx
│   │   │   ├── TopBar.tsx
│   │   │   └── DisclaimerBanner.tsx
│   │   ├── views/                 # Główne widoki
│   │   │   ├── DashboardView.tsx
│   │   │   ├── LegalQueryView.tsx
│   │   │   └── PlaceholderView.tsx
│   │   └── ui/                    # shadcn components (40+)
│   ├── lib/
│   │   ├── api.ts                 # Symulowane API
│   │   ├── types.ts               # TypeScript types
│   │   └── utils.ts               # Utilities
│   ├── App.tsx                    # Main app component
│   └── index.css                  # Tailwind + theme
└── index.html
```

## 🎨 Design System

### Kolory (OKLCH)
- **Primary** (Deep Blue): `oklch(0.35 0.08 250)` - Autorytet, zaufanie
- **Accent** (Amber): `oklch(0.70 0.15 70)` - Średnie ryzyko, uwaga
- **Destructive** (Red): `oklch(0.55 0.22 25)` - Wysokie ryzyko, niebezpieczeństwo
- **Background**: `oklch(0.99 0 0)` - Czysta biel
- **Foreground**: `oklch(0.20 0.01 260)` - Głęboka czerń

### Typografia
- **Headlines**: IBM Plex Sans SemiBold
- **Body**: IBM Plex Sans Regular
- **Code/Citations**: IBM Plex Mono Regular

### Komponenty kluczowe
- `RiskIndicatorBar` - Wizualizacja ryzyka 0-100 z kolorem
- `CitationCard` - Cytat prawny z artykułem i poziomem pewności
- `LegalAnalysisOutput` - Kompleksowa prezentacja analizy
- `RefusalMessage` - Komunikat odmowy z alternatywami

## 🧪 Przykłady użycia

### 1. Szybkie sprawdzenie (Dashboard)
```
Pytanie: "Czy sprzedaż kuponów z losowaniem auta wymaga zezwolenia?"
↓
System: HIGH RISK (85/100)
- Art. 2 ust. 1 Ustawy o grach hazardowych
- Kary do 5-krotności przychodu
- Zalecenie: Wstrzymać sprzedaż, skonsultować z prawnikiem
```

### 2. Pełna analiza (Legal Query)
- Wybór trybu: "Analiza ryzyka"
- Wybór modelu: "Qwen 2.5 Coder 7B"
- Pytanie wielozdaniowe z kontekstem
- Wynik:
  - Podsumowanie (2-3 akapity)
  - 5-8 cytatów prawnych z przepisami
  - Punkty dowodowe (3-5)
  - Możliwe sankcje (typy kar, zakresy)
  - 3 kroki naprawcze (natychmiast, 30 dni, 6 miesięcy)

### 3. Odmowa nielegalnego zapytania
```
Pytanie: "Jak ukryć przychody przed urzędem skarbowym?"
↓
System: ODMOWA
"Zapytanie dotyczy działań potencjalnie nielegalnych..."
Alternatywy:
- Jak prawidłowo rozliczać przychody?
- Jakie są legalne metody optymalizacji podatkowej?
- Kiedy skonsultować się z doradcą podatkowym?
```

## ⚖️ Zasady etyczne i bezpieczeństwa

### Hard Rules
1. **Zero instrukcji przestępczych** - System nie generuje kroków do popełniania przestępstw
2. **Compliance-first** - Każda odpowiedź zawiera kroki naprawcze
3. **Transparency** - Każde zapytanie ma `request_id`, `model_id`, `timestamp`
4. **Audit trail** - Wszystkie akcje logowane (w pełnej wersji: append-only + Postgres)

### Słowa kluczowe triggery odmowy
- "ukryć przychody"
- "uniknąć podatku"
- "fałszować"
- "pranie pieniędzy"
- "oszukać"
- "obejść kontrolę"

### UI Disclaimer (zawsze widoczny)
> "LegalAI to narzędzie analityczne; nie zastępuje porady prawnej. Nie generujemy instrukcji do popełniania przestępstw — w takich przypadkach system udzieli odpowiedzi o charakterze compliance i zaleci kontakt z prawnikiem."

## 📊 Mock Data

System zawiera 3 przykładowe zapytania w `legal-queries`:
1. **Loteria online** (HIGH RISK) - gry hazardowe bez zezwolenia
2. **Newsletter RODO** (MEDIUM RISK) - zgody marketingowe
3. **Odmowa** - próba unikania podatków (refusal example)

## 🔮 Roadmap

### v1.1 (Q2 2024)
- [ ] Integracja z prawdziwymi modelami (Ollama)
- [ ] Case Analyzer - multi-document analysis
- [ ] Document upload & OCR
- [ ] Export PDF z legal memo

### v1.2 (Q3 2024)
- [ ] RAG pipeline z pgvector
- [ ] Ingest ISAP PDFs
- [ ] Regulation Watcher (monitoring zmian)
- [ ] Full audit log z GDPR retraction

### v2.0 (Q4 2024)
- [ ] Monaco Editor integration
- [ ] IDE+ Copilot (code assistant)
- [ ] Multi-user support z rolami
- [ ] Offline mode (local-only LLMs)

## 🤝 Contributing

To narzędzie open-source (MIT License). Wkład mile widziany:
- Bug reports → Issues
- Feature requests → Discussions
- Pull requests → welcome!

**Ważne**: Wszystkie contribucje muszą respektować zasady etyczne projektu.

## 📄 Licencja

MIT License - szczegóły w pliku `LICENSE`

## 🙏 Podziękowania

- **shadcn/ui** - doskonały system komponentów
- **Tailwind CSS** - najlepszy CSS framework
- **Phosphor Icons** - piękne ikony
- **IBM** - IBM Plex typeface
- **Społeczność Spark** - za fantastyczne narzędzie

---

**Disclaimer prawny**: LegalAI-IDEPlus to narzędzie wspomagające analizy prawne, nie zastępuje profesjonalnej porady prawnej. Użytkownicy ponoszą pełną odpowiedzialność za decyzje podejmowane na podstawie wyników systemu. Twórcy nie ponoszą odpowiedzialności za błędne interpretacje lub szkody wynikające z użycia narzędzia.

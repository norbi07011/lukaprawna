# LegalAI - Komunikator prawny AI - Product Requirements Document

Nowoczesny komunikator AI do analizy prawnej i generowania kodu w stylu Slack/Discord, zaprojektowany dla prawników i programistów potrzebujących szybkiej pomocy AI.

**Experience Qualities**:
1. **Czytelny** - Interfejs jak w nowoczesnych komunikatorach, bez zbędnych elementów, z czytelnymi wiadomościami typu chat
2. **Bezpośredni** - Konwersacyjny styl komunikacji z AI, pytanie → odpowiedź, wszystko w jednym miejscu
3. **Profesjonalny** - Estetyczny design z zaokrąglonymi elementami, subtelnymi cieniami i płynnymi przejściami

**Complexity Level**: Light Application (multiple features with basic state)
- Chat-based interface z przechowywaniem konwersacji
- Wymaga persistence dla historii rozmów i ustawień
- Proste API do komunikacji z modelami AI
- Multimodalne wejście: tekst, mowa, obrazy

## Essential Features

### 1. Chat Interface
- **Functionality**: Główny ekran komunikatora z wiadomościami w stylu bubbles (jak Messenger/Slack)
- **Purpose**: Umożliwić naturalne, konwersacyjne pytania do AI o kwestie prawne
- **Trigger**: Użytkownik wpisuje pytanie w polu input na dole, klika "Wyślij" lub Enter
- **Progression**: Pytanie wysłane → Bubble użytkownika pojawia się → Loading indicator AI → Odpowiedź AI z analizą w bubble → Możliwość rozwinięcia szczegółów
- **Success criteria**: Płynna wymiana wiadomości, wyraźne odróżnienie user vs AI, odpowiedź w <3s, czytelna prezentacja analizy

### 2. Speech-to-Text Input
- **Functionality**: Rozpoznawanie mowy do tekstu w polu wiadomości
- **Purpose**: Umożliwić szybkie dyktowanie zapytań bez pisania
- **Trigger**: Kliknięcie ikony mikrofonu w input area
- **Progression**: Kliknięcie mikrofonu → Nasłuchiwanie (ikona pulsuje) → Mowa rozpoznawana na tekst w czasie rzeczywistym → Ponowne kliknięcie zatrzymuje nagrywanie
- **Success criteria**: Dokładne rozpoznawanie polskiej mowy, wizualna informacja o stanie nagrywania, płynna integracja z tekstem

### 3. Image Attachments
- **Functionality**: Możliwość dołączania obrazów do wiadomości
- **Purpose**: Analiza dokumentów, zdjęć umów, screenshotów do analizy prawnej lub kodu
- **Trigger**: Kliknięcie ikony obrazka w input area lub drag & drop
- **Progression**: Wybór pliku → Miniatura pokazuje się nad input → Wysłanie razem z wiadomością → Wyświetlenie w bubble użytkownika
- **Success criteria**: Obsługa wielu formatów (JPG, PNG), podgląd przed wysłaniem, możliwość usunięcia przed wysłaniem, limit rozmiaru 10MB

### 3a. Screen Capture
- **Functionality**: Przechwytywanie zrzutów ekranu bezpośrednio z przeglądarki
- **Purpose**: Szybkie udostępnianie ekranu do analizy bez konieczności robienia zewnętrznych screenshotów
- **Trigger**: Kliknięcie ikony MonitorPlay w input area
- **Progression**: Kliknięcie ikony → Wybór okna/ekranu/karty → Przechwycenie → Miniatura pojawia się jako załącznik → Możliwość wysłania lub usunięcia
- **Success criteria**: Natychmiastowe przechwycenie, wysoka jakość obrazu PNG, automatyczne dodanie do załączników, obsługa anulowania przez użytkownika

### 4. Coding View - Web Builder
- **Functionality**: Interaktywny kreator stron internetowych z AI - 3 panele: czat, kod, podgląd
- **Purpose**: Tworzenie i modyfikowanie stron internetowych w czasie rzeczywistym z pomocą AI
- **Trigger**: Przełącznik w lewym panelu (ikona Code)
- **Progression**: Kliknięcie ikony Code → Panel czatu AI po lewej → Opis strony → AI generuje HTML/CSS/JS → Kod widoczny w środku → Live preview po prawej → Możliwość modyfikacji przez kolejne prompty
- **Success criteria**: 
  - Czat AI z historią konwersacji
  - 3 zakładki kodu (HTML/CSS/JavaScript)
  - Live preview w iframe z przełącznikiem desktop/mobile
  - Smooth updates bez przeładowania
  - Możliwość kopiowania kodu
  - Kontekst zachowany - AI wie o poprzednich zmianach

### 5. View Switcher
- **Functionality**: Pionowy pasek nawigacji po lewej stronie do przełączania między trybami
- **Purpose**: Szybkie przełączanie między analizą prawną a generowaniem kodu
- **Trigger**: Kliknięcie ikony Scales (prawo) lub Code (programowanie)
- **Progression**: Kliknięcie → Zmiana widoku → Zachowanie stanu poprzedniego widoku
- **Success criteria**: Natychmiastowe przełączanie, wizualna informacja o aktywnym widoku, ikony intuicyjne

### 6. Sidebar z Konwersacjami
- **Functionality**: Lista wszystkich rozmów, możliwość tworzenia nowych, usuwania starych
- **Purpose**: Organizacja i dostęp do historii wszystkich analiz prawnych
- **Trigger**: Użytkownik klika "Nowa rozmowa" lub wybiera istniejącą z listy
- **Progression**: Kliknięcie "Nowa rozmowa" → Tworzenie pustej konwersacji → Focus na input → Tytuł auto-generowany z pierwszego pytania
- **Success criteria**: Płynne przełączanie między rozmowami, zachowanie kontekstu, automatyczne tytułowanie

### 7. Analiza Prawna w Message Bubble
- **Functionality**: Rozwijana karta z pełną analizą: ocena ryzyka, dowody, cytaty, sankcje, rekomendacje
- **Purpose**: Prezentacja szczegółowej analizy w zwięzły, czytelny sposób bez zaśmiecania interfejsu
- **Trigger**: AI odpowiada → Automatycznie pojawia się karta z podstawowymi info → Accordion do rozwinięcia szczegółów
- **Progression**: Summary widoczne od razu → Risk score jako badge → Kliknięcie sekcji (dowody/cytaty/sankcje) → Rozwinięcie szczegółów
- **Success criteria**: Wszystkie dane dostępne bez scrollowania, kolorowe oznaczenia ryzyka (czerwony/żółty/zielony), cytaty z confidence score

### 8. Model Selection
- **Functionality**: Wybór modelu AI w input area (małe dropdown przy textarea)
- **Purpose**: Umożliwić wybór różnych modeli bez opuszczania flow konwersacji
- **Trigger**: Kliknięcie ikony brain w prawym dolnym rogu textarea
- **Progression**: Kliknięcie → Dropdown z dostępnymi modelami → Wybór → Zmiana na nowy model dla kolejnych pytań
- **Success criteria**: Dyskretny UI, nie przeszkadza w pisaniu, wyraźna informacja o wybranym modelu

### 9. Refusal Handling
- **Functionality**: Wykrywanie nielegalnych zapytań i odmowa z alternatywami
- **Purpose**: Zachować compliance i nie pomagać w łamaniu prawa
- **Trigger**: Wykrycie keywords wskazujących na nielegalny intent
- **Progression**: Pytanie wysłane → Analiza intent → Refusal message w czerwonej karcie → Lista alternatywnych pytań jako sugestie
- **Success criteria**: Jasny komunikat odmowy, konkretne alternatywy, możliwość kliknięcia alternatywy aby ją zadać

## Edge Case Handling

- **Brak konwersacji**: Wyświetlenie Empty State z onboardingiem i przykładami użycia
- **Model offline**: Badge "Offline" w sidebar, komunikat przy próbie wysłania wiadomości
- **Bardzo długa odpowiedź**: Auto-scroll do najnowszej wiadomości, smooth scrolling
- **Pierwsza wiadomość**: Auto-tytuł konwersacji z pierwszych 50 znaków pytania
- **Usunięcie aktywnej rozmowy**: Przełączenie na pierwszą dostępną lub empty state
- **Speech recognition niedostępne**: Ukrycie lub wyłączenie ikony mikrofonu z tooltipem
- **Screen capture niedostępny**: Ukrycie lub wyłączenie ikony nagrywania ekranu z tooltipem
- **Użytkownik anuluje screen capture**: Toast z informacją "Anulowano", brak załącznika
- **Zbyt duży plik obrazu**: Komunikat błędu z limitem (10MB)
- **Niewspierany format pliku**: Komunikat błędu z listą wspieranych formatów
- **Brak historii kodu**: Empty state w widoku kodowania z instrukcją
- **Błąd generowania kodu**: Toast z informacją o błędzie, zachowanie prompta
- **Pierwszy prompt w web builderze**: Stworzenie nowej sesji, generacja kompletnej strony
- **Kolejne prompty**: AI aktualizuje istniejący kod, zachowując kontekst
- **Przełączanie desktop/mobile**: Płynna animacja zmiany rozmiaru iframe
- **Pusty kod w zakładce**: Wyświetlenie komunikatu "// Brak kodu..."

## Design Direction

Interfejs jak nowoczesny komunikator - czysty, przestronny, z dużymi zaokrąglonymi bubbles dla wiadomości. Design inspirowany Slack/Discord/Telegram ale z profesjonalnym, prawniczym charakterem. Kolory stonowane ale wyraźne akcenty dla statusów ryzyka. Wszystko ma być czytelne, estetyczne, przyjemne w użyciu. Dodatkowy widok kodowania w stylu VS Code - minimalistyczny edytor z historią po lewej stronie.

**Interface richness**: Minimalistyczny - tylko essentials, bez dashboardów, statystyk, zbędnych przycisków. Focus na konwersacji i generowaniu kodu.

## Color Selection

**Analogous color scheme** (odcienie niebieskiego/fioletu dla profesjonalizmu + akcenty dla ryzyka)

- **Primary Color**: Głęboki fiolet `oklch(0.45 0.15 264)` - Komunikuje inteligencję AI, profesjonalizm prawniczy, używany dla brand, głównych akcji
- **Secondary Colors**: 
  - Ciemny granat `oklch(0.22 0.02 264)` - Pomocnicze elementy, nieaktywne stany
  - Jasny szary `oklch(0.96 0.005 264)` - Tła bubbles, subtle backgrounds
- **Accent Color**: Ciepły bursztyn `oklch(0.68 0.18 65)` - Średnie ryzyko, ważne ale nie krytyczne uwagi
- **Destructive/High Risk**: Czerwień `oklch(0.58 0.24 25)` - Wysokie ryzyko, niebezpieczne działania, refusals

**Foreground/Background Pairings**:
- Background (Bardzo jasny szary `oklch(0.985 0.002 264)`): Ciemny tekst `oklch(0.18 0.02 264)` - Ratio 15.1:1 ✓
- Card (Biały `oklch(1 0 0)`): Ciemny tekst `oklch(0.18 0.02 264)` - Ratio 16.2:1 ✓
- Primary (Fiolet `oklch(0.45 0.15 264)`): Biały tekst `oklch(0.99 0 0)` - Ratio 9.5:1 ✓
- Secondary (Granat `oklch(0.22 0.02 264)`): Biały tekst `oklch(0.99 0 0)` - Ratio 13.8:1 ✓
- Accent (Bursztyn `oklch(0.68 0.18 65)`): Ciemny tekst `oklch(0.18 0.02 264)` - Ratio 7.2:1 ✓
- Destructive (Czerwień `oklch(0.58 0.24 25)`): Biały tekst `oklch(0.99 0 0)` - Ratio 5.5:1 ✓

## Font Selection

**IBM Plex Sans i IBM Plex Mono** - zaprojektowane dla IBM, idealne dla tech + professional use case. Czytelne, nowoczesne, z dobrym kontrastem między wagami.

- **Typographic Hierarchy**:
  - H1 (Empty State Title): IBM Plex Sans SemiBold / 30px / -0.02em / 1.2
  - H2 (Conversation Title): IBM Plex Sans SemiBold / 18px / -0.01em / 1.3
  - Body (Messages): IBM Plex Sans Regular / 15px / normal / 1.6
  - Small (Timestamps, Meta): IBM Plex Sans Regular / 12px / normal / 1.5
  - Code (Article refs): IBM Plex Mono Regular / 13px / normal / 1.5
  - Citations: IBM Plex Sans Italic / 14px / normal / 1.6

## Animations

**Subtelne i funkcjonalne** - animacje tylko tam gdzie pomagają w UX, nie dekoracyjnie.

- **Purposeful Meaning**: Smooth scroll do nowej wiadomości (300ms ease-out), fade-in dla AI response (200ms), pulse dla loading dots, hover effects na clickable items (150ms)
- **Hierarchy of Movement**: 
  1. Nowe wiadomości - slide in from bottom z fade (250ms)
  2. Loading indicator - bouncing dots animation
  3. Hover states - subtle scale/shadow (150ms)
  4. Accordion expand - smooth height transition (200ms)

## Component Selection

- **Components**: 
  - **ScrollArea** - Główny obszar wiadomości, smooth scrolling
  - **Card** - Kontenery dla analiz prawnych w message bubbles, kod w widoku kodowania
  - **Badge** - Risk scores, model names, status indicators, języki programowania
  - **Accordion** - Rozwijane sekcje (dowody, cytaty, sankcje, rekomendacje)
  - **Textarea** - Input dla wiadomości z auto-resize, prompt dla kodu
  - **Select** - Dropdown wyboru modelu AI, języka programowania
  - **Button** - Send button, New conversation, Delete, Microphone, Image upload, Copy code
  - **Avatar-like divs** - Ikony user/AI w bubbles (custom, nie avatar component)

- **Customizations**: 
  - **MessageBubble** - Custom component z conditional styling (user = primary bg + right align, AI = muted bg + left align)
  - **RiskCard** - Custom Card variant z border-left w kolorze ryzyka
  - **LoadingDots** - Custom bouncing dots animation dla "AI is typing"
  - **ImageAttachment** - Miniatura obrazu z możliwością usunięcia przed wysłaniem
  - **CodePreview** - 3 panele (Chat, Code, Preview) w układzie kolumnowym
  - **IframePreview** - Responsywny iframe z możliwością przełączania desktop/mobile
  - **CodeTabs** - Przełącznik HTML/CSS/JS z syntax highlighting

- **States**: 
  - Buttons: Default (solid), Hover (subtle lift), Active (pressed down), Disabled (opacity 50%)
  - Textarea: Default, Focus (ring-2 ring-primary), Disabled
  - Conversation items: Default, Hover (bg-muted/50), Active/Selected (bg-primary/10 + border-primary)
  - Microphone: Default, Active/Listening (pulsing, destructive color)
  - Image attachments: Default, Hover (show remove button)

- **Icon Selection**: 
  - Brand/AI: Scales (waga sprawiedliwości), Sparkle (web builder AI)
  - Coding: Code
  - User: User icon
  - New: Plus
  - Delete: Trash
  - Send: PaperPlaneTilt
  - Model: Brain
  - Settings: Gear
  - Speech: Microphone (fill when active)
  - Image: Image
  - Screen Capture: MonitorPlay
  - Copy: Copy
  - Play/Generate: Play
  - Preview modes: Monitor (desktop), DeviceMobile (mobile)
  - Risk indicators: Warning, Info, CheckCircle
  - Features (empty state): Sparkle, Scales, ShieldCheck

- **Spacing**: 
  - Message bubbles gap: `gap-6` (24px)
  - Sidebar padding: `p-4` (16px)
  - Card internal: `p-4` (16px)
  - Input area padding: `p-4` (16px)
  - Conversation items gap: `gap-1` (4px)
  - View switcher items: `gap-3` (12px)

- **Mobile**: 
  - Sidebar collapse to drawer (slide from left)
  - Message bubbles stack naturally (już responsive)
  - Input sticks to bottom (już fixed)
  - Font sizes slightly smaller
  - Accordions start collapsed on mobile
  - View switcher shows on mobile
  - Image attachments resize dla mniejszych ekranów

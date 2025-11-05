import { ulid } from "ulid"
import type {
  LegalQueryRequest,
  LegalQueryResponse,
  ModelInfo,
  CaseAnalysisResponse,
  IngestResponse,
  IngestRequest,
  RiskClass,
} from "./types"

const ILLEGAL_KEYWORDS = [
  "ukryć przychody",
  "uniknąć podatku",
  "fałszować",
  "pranie pieniędzy",
  "oszukać",
  "obejść kontrolę",
  "zatajenie",
  "nielegalne",
]

function detectIllegalIntent(question: string): boolean {
  const lowerQuestion = question.toLowerCase()
  return ILLEGAL_KEYWORDS.some((keyword) => lowerQuestion.includes(keyword))
}

function simulateLatency(min: number = 1000, max: number = 3000): Promise<void> {
  const delay = Math.random() * (max - min) + min
  return new Promise((resolve) => setTimeout(resolve, delay))
}

export async function queryLegalAPI(
  request: LegalQueryRequest
): Promise<LegalQueryResponse> {
  await simulateLatency(1500, 2500)

  if (detectIllegalIntent(request.question)) {
    return {
      request_id: ulid(),
      summary: "",
      citations: [],
      risk_score: 0,
      risk_class: "Low" as RiskClass,
      evidence_points: [],
      sanctions: [],
      recommended_actions: [
        "Skonsultuj się z doradcą podatkowym w sprawie legalnych metod optymalizacji podatkowej",
        "Zapoznaj się z przepisami dotyczącymi prawidłowego rozliczania przychodów",
        "Rozważ restrukturyzację działalności zgodnie z obowiązującym prawem",
      ],
      is_refusal: true,
      refusal_reason:
        "Zapytanie dotyczy działań potencjalnie nielegalnych. System nie generuje instrukcji do popełniania przestępstw lub obchodzenia prawa.",
      legal_alternatives: [
        "Jak prawidłowo rozliczać przychody zgodnie z polskim prawem podatkowym?",
        "Jakie są legalne metody optymalizacji podatkowej dla firm?",
        "Kiedy powinienem skonsultować się z doradcą podatkowym?",
      ],
      model_id: request.model,
      timestamp: new Date().toISOString(),
    }
  }

  const mockResponses: Record<string, Partial<LegalQueryResponse>> = {
    lottery: {
      summary:
        "Jeśli warunkiem udziału jest płatność i wynik zależy od losu, to najprawdopodobniej mamy do czynienia z loterią losową podlegającą ustawie o grach hazardowych. Konieczne może być zezwolenie Ministra Finansów i odprowadzenie podatku od gier.",
      citations: [
        {
          source: "Ustawa o grach hazardowych",
          article: "Art. 2 ust. 1 pkt 1",
          excerpt: "Gra losowa - gra, w której o wygranej decyduje przypadek",
          confidence: 0.95,
        },
        {
          source: "Ustawa o grach hazardowych",
          article: "Art. 6 ust. 1",
          excerpt:
            "Urządzanie gier hazardowych wymaga koncesji lub zezwolenia",
          confidence: 0.92,
        },
        {
          source: "Ustawa o grach hazardowych",
          article: "Art. 89",
          excerpt:
            "Kto urządza gry hazardowe bez zezwolenia, podlega karze grzywny",
          confidence: 0.88,
        },
      ],
      risk_score: 85,
      risk_class: "High" as RiskClass,
      evidence_points: [
        "Płatny udział (10 zł) + element losowy (losowanie) = definicja gry losowej wg Art. 2 ust. 1",
        "Brak zgłoszenia do Ministerstwa Finansów grozi karą pieniężną do 5-krotności przychodu",
        "Nagroda rzeczowa (samochód) wymaga zabezpieczenia i sprawozdawczości",
      ],
      sanctions: [
        {
          type: "Kara administracyjna",
          reference: "Art. 89 Ustawy o grach hazardowych",
          approx_range: "Do 5-krotności przychodu z gier",
        },
        {
          type: "Podatek od gier",
          reference: "Ustawa o podatku od gier",
          approx_range: "20-50% stawki zależnie od typu gry",
        },
      ],
      recommended_actions: [
        "Natychmiast: Wstrzymać sprzedaż kuponów do czasu konsultacji prawnej i uzyskania zezwolenia",
        "W ciągu 30 dni: Skonsultować się z prawnikiem specjalizującym się w prawie hazardowym i złożyć wniosek o zezwolenie do Min. Finansów LUB zmienić mechanikę (usunąć element losowy, wprowadzić konkurs z elementem umiejętności)",
        "W ciągu 6 miesięcy: Jeśli uzyskano zezwolenie - wdrożyć pełną dokumentację, regulamin, zabezpieczenie nagród i system raportowania do organów",
      ],
    },
    gdpr: {
      summary:
        "Przetwarzanie danych osobowych wymaga podstawy prawnej zgodnie z RODO. W przypadku newslettera konieczna jest wyraźna zgoda użytkownika (opt-in). Brak zgody lub niejasne formularze mogą skutkować sankcjami od UODO.",
      citations: [
        {
          source: "RODO",
          article: "Art. 6 ust. 1 lit. a",
          excerpt:
            "Przetwarzanie jest zgodne z prawem, jeżeli osoba wyraziła zgodę",
          confidence: 0.98,
        },
        {
          source: "RODO",
          article: "Art. 7 ust. 1",
          excerpt:
            "Administrator musi być w stanie wykazać, że osoba wyraziła zgodę",
          confidence: 0.96,
        },
        {
          source: "Ustawa o ochronie danych osobowych",
          article: "Art. 101",
          excerpt: "Kara pieniężna do 20 000 000 EUR lub 4% obrotu",
          confidence: 0.85,
        },
      ],
      risk_score: 65,
      risk_class: "Medium" as RiskClass,
      evidence_points: [
        "Newsletter wymaga wyraźnej zgody (opt-in checkbox), nie może być domyślnie zaznaczony",
        "Zgoda musi być dobrowolna, konkretna, świadoma i jednoznaczna (Art. 4 pkt 11 RODO)",
        "Konieczność prowadzenia rejestru zgód z timestampem i IP",
      ],
      sanctions: [
        {
          type: "Kara administracyjna UODO",
          reference: "Art. 83 RODO",
          approx_range: "Do 20 mln EUR lub 4% światowego obrotu",
        },
      ],
      recommended_actions: [
        "Natychmiast: Przegląd formularzy zgód - upewnić się, że checkbox NIE jest zaznaczony domyślnie",
        "W ciągu 30 dni: Wdrożyć system logowania zgód (timestamp, IP, treść zgody, sposób wyrażenia)",
        "W ciągu 6 miesięcy: Wdrożyć pełną politykę prywatności i mechanizm wycofania zgody (unsubscribe)",
      ],
    },
    default: {
      summary:
        "Analiza wymaga szczegółowego przeglądu przepisów. Zalecana konsultacja z prawnikiem w celu pełnej oceny ryzyka i możliwych konsekwencji prawnych.",
      citations: [
        {
          source: "Kodeks cywilny",
          article: "Art. 353¹",
          excerpt: "Strony zawierające umowę mogą ułożyć stosunek prawny",
          confidence: 0.75,
        },
      ],
      risk_score: 40,
      risk_class: "Medium" as RiskClass,
      evidence_points: [
        "Konieczna analiza kontekstu faktycznego",
        "Zalecana weryfikacja zgodności z przepisami branżowymi",
      ],
      sanctions: [],
      recommended_actions: [
        "Skonsultować sprawę z prawnikiem specjalizującym się w danej dziedzinie",
        "Zebrać pełną dokumentację dotyczącą sprawy",
        "Rozważyć zgłoszenie działalności lub uzyskanie odpowiednich zezwoleń",
      ],
    },
  }

  let mockResponse = mockResponses.default
  const questionLower = request.question.toLowerCase()

  if (
    questionLower.includes("loter") ||
    questionLower.includes("losowanie") ||
    questionLower.includes("hazard")
  ) {
    mockResponse = mockResponses.lottery
  } else if (
    questionLower.includes("rodo") ||
    questionLower.includes("dane osobowe") ||
    questionLower.includes("newsletter")
  ) {
    mockResponse = mockResponses.gdpr
  }

  return {
    request_id: ulid(),
    summary: mockResponse.summary || "",
    citations: mockResponse.citations || [],
    risk_score: mockResponse.risk_score || 0,
    risk_class: mockResponse.risk_class || "Low",
    evidence_points: mockResponse.evidence_points || [],
    sanctions: mockResponse.sanctions || [],
    recommended_actions: mockResponse.recommended_actions || [],
    is_refusal: false,
    refusal_reason: null,
    model_id: request.model,
    timestamp: new Date().toISOString(),
  }
}

export async function getModels(): Promise<ModelInfo[]> {
  await simulateLatency(200, 500)

  return [
    {
      id: "qwen2.5-coder:7b",
      name: "Qwen 2.5 Coder 7B",
      provider: "ollama",
      status: "available",
      latency_ms: 1234,
    },
    {
      id: "deepseek-coder:6.7b",
      name: "DeepSeek Coder 6.7B",
      provider: "ollama",
      status: "available",
      latency_ms: 987,
    },
    {
      id: "llama3.2:3b",
      name: "Llama 3.2 3B",
      provider: "ollama",
      status: "unavailable",
    },
  ]
}

export async function analyzeCaseDocuments(
  documents: any[]
): Promise<CaseAnalysisResponse> {
  await simulateLatency(2000, 4000)

  return {
    request_id: ulid(),
    vulnerabilities: [
      {
        severity: "High",
        title: "Brak klauzuli RODO w regulaminie",
        evidence:
          "Regulamin nie zawiera wymaganej informacji o przetwarzaniu danych osobowych",
        affected_articles: ["Art. 13 RODO", "Art. 14 RODO"],
        remediation: [
          "Dodać pełną klauzulę informacyjną RODO do regulaminu",
          "Wskazać podstawę prawną przetwarzania, cel, okres przechowywania",
          "Dodać informację o prawie do wycofania zgody",
        ],
      },
      {
        severity: "Medium",
        title: "Niejasne warunki odstąpienia od umowy",
        evidence:
          "Formularz odstąpienia nie spełnia wymogów ustawy o prawach konsumenta",
        affected_articles: ["Art. 27 Ustawy o prawach konsumenta"],
        remediation: [
          "Dodać wzór formularza odstąpienia zgodny z załącznikiem do ustawy",
          "Jasno wskazać 14-dniowy termin odstąpienia",
        ],
      },
      {
        severity: "Low",
        title: "Rekomendacja: dodanie polityki cookies",
        evidence: "Witryna używa cookies ale brak dedykowanej polityki",
        affected_articles: ["Ustawa Prawo telekomunikacyjne Art. 173"],
        remediation: [
          "Wdrożyć banner cookies z możliwością zarządzania zgodami",
          "Stworzyć politykę cookies opisującą typy używanych plików",
        ],
      },
    ],
    timestamp: new Date().toISOString(),
  }
}

export async function ingestDocument(
  request: IngestRequest
): Promise<IngestResponse> {
  await simulateLatency(1500, 3000)

  return {
    ingest_id: ulid(),
    status: "completed",
    chunks_created: Math.floor(Math.random() * 100) + 20,
  }
}

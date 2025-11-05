import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  MagnifyingGlass,
  Warning,
  CheckCircle,
  Info,
  ArrowsClockwise,
  BookOpen,
} from "@phosphor-icons/react"
import { useKV } from "@github/spark/hooks"
import { queryLegalAPI } from "@/lib/api"
import type { LegalQueryResponse, ModelInfo } from "@/lib/types"
import { toast } from "sonner"

interface DashboardViewProps {
  onNavigate: (view: string, data?: any) => void
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const [quickQuestion, setQuickQuestion] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [quickResult, setQuickResult] = useState<LegalQueryResponse | null>(null)
  const [recentQueries] = useKV<LegalQueryResponse[]>("legal-queries", [])
  const [models] = useKV<ModelInfo[]>("models-config", [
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
  ])

  const handleQuickCheck = async () => {
    if (!quickQuestion.trim()) {
      toast.error("Wpisz pytanie")
      return
    }

    setIsAnalyzing(true)
    try {
      const result = await queryLegalAPI({
        question: quickQuestion,
        mode: "risk",
        model: "qwen2.5-coder:7b",
        top_k: 3,
      })
      setQuickResult(result)
      toast.success("Analiza zakończona")
    } catch (error) {
      toast.error("Błąd podczas analizy")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getRiskIcon = (riskClass: string) => {
    if (riskClass === "High")
      return <Warning size={20} weight="fill" className="text-destructive" />
    if (riskClass === "Medium")
      return <Info size={20} weight="fill" className="text-accent-foreground" />
    return <CheckCircle size={20} weight="fill" className="text-green-600" />
  }

  const getRiskBadge = (riskClass: string) => {
    if (riskClass === "High") return { variant: "destructive" as const, label: "Wysokie" }
    if (riskClass === "Medium") return { variant: "default" as const, label: "Średnie" }
    return { variant: "outline" as const, label: "Niskie" }
  }

  const availableModels = (models || []).filter((m) => m.status === "available")

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground mt-1">
          Przegląd statusu systemu i szybkie sprawdzenie ryzyka prawnego
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dostępne modele
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">
              {availableModels.length}/{(models || []).length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Modele gotowe do pracy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Zapytania (dziś)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">
              {(recentQueries || []).length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Analiz prawnych wykonanych
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Średni czas odpowiedzi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">1.8s</div>
            <p className="text-xs text-muted-foreground mt-1">
              Dla modelu {availableModels[0]?.name || "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MagnifyingGlass size={20} />
            Szybkie sprawdzenie
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              id="quick-check-input"
              placeholder="Wpisz pytanie prawne..."
              value={quickQuestion}
              onChange={(e) => setQuickQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleQuickCheck()}
              className="flex-1"
            />
            <Button
              id="btn-quick-check"
              onClick={handleQuickCheck}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <ArrowsClockwise size={16} className="animate-spin" />
                  Analizuję...
                </>
              ) : (
                <>
                  <MagnifyingGlass size={16} />
                  Sprawdź
                </>
              )}
            </Button>
          </div>

          {quickResult && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {getRiskIcon(quickResult.risk_class)}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      Ryzyko: {quickResult.risk_score}/100
                    </span>
                    <Badge variant={getRiskBadge(quickResult.risk_class).variant}>
                      {getRiskBadge(quickResult.risk_class).label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {quickResult.summary.slice(0, 200)}
                    {quickResult.summary.length > 200 ? "..." : ""}
                  </p>
                </div>
              </div>

              {quickResult.citations.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <div className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <BookOpen size={16} />
                      Top 3 cytaty:
                    </div>
                    <div className="space-y-2">
                      {quickResult.citations.slice(0, 3).map((citation, idx) => (
                        <div
                          key={idx}
                          className="text-sm bg-muted/50 p-2 rounded border-l-2 border-l-primary"
                        >
                          <div className="font-mono text-xs text-primary">
                            {citation.article}
                          </div>
                          <div className="text-xs italic mt-1">
                            {citation.excerpt.slice(0, 150)}...
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate("query", { question: quickQuestion })}
                className="w-full"
              >
                Zobacz pełną analizę
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Status modeli AI</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(models || []).map((model) => (
              <div
                key={model.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Badge
                    variant={model.status === "available" ? "default" : "secondary"}
                  >
                    {model.status === "available" ? "Dostępny" : "Niedostępny"}
                  </Badge>
                  <div>
                    <div className="font-medium text-sm">{model.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {model.provider}
                    </div>
                  </div>
                </div>
                {model.latency_ms && (
                  <div className="text-xs text-muted-foreground">
                    {model.latency_ms}ms
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {(recentQueries || []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ostatnie zapytania</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(recentQueries || []).slice(0, 5).map((query) => (
                <div
                  key={query.request_id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => onNavigate("history")}
                >
                  <div className="flex items-center gap-3">
                    {getRiskIcon(query.risk_class)}
                    <div className="flex-1">
                      <div className="text-sm font-medium line-clamp-1">
                        {query.summary.slice(0, 80)}...
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(query.timestamp).toLocaleString("pl-PL")}
                      </div>
                    </div>
                  </div>
                  <Badge variant={getRiskBadge(query.risk_class).variant}>
                    {query.risk_score}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

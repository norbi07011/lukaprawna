import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { MagnifyingGlass, FileArrowDown, User, ArrowsClockwise } from "@phosphor-icons/react"
import { useKV } from "@github/spark/hooks"
import { queryLegalAPI } from "@/lib/api"
import { LegalAnalysisOutput } from "@/components/legal/LegalAnalysisOutput"
import { RefusalMessage } from "@/components/legal/RefusalMessage"
import type { LegalQueryResponse, AnalysisMode } from "@/lib/types"
import { toast } from "sonner"

interface LegalQueryViewProps {
  initialQuestion?: string
}

export function LegalQueryView({ initialQuestion }: LegalQueryViewProps) {
  const [question, setQuestion] = useState(initialQuestion || "")
  const [mode, setMode] = useState<AnalysisMode>("risk")
  const [selectedModel, setSelectedModel] = useState("qwen2.5-coder:7b")
  const [includeChunks, setIncludeChunks] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<LegalQueryResponse | null>(null)
  const [queries, setQueries] = useKV<LegalQueryResponse[]>("legal-queries", [])

  const handleAnalyze = async () => {
    if (!question.trim()) {
      toast.error("Wpisz pytanie")
      return
    }

    setIsAnalyzing(true)
    setResult(null)

    try {
      const response = await queryLegalAPI({
        question,
        mode,
        model: selectedModel,
        top_k: 8,
        include_chunks: includeChunks,
      })

      setResult(response)

      setQueries((current) => [response, ...(current || [])])

      if (response.is_refusal) {
        toast.warning("Zapytanie zostało odrzucone")
      } else {
        toast.success("Analiza zakończona")
      }
    } catch (error) {
      toast.error("Błąd podczas analizy")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleExportPDF = () => {
    toast.success("Eksport PDF (funkcja w rozwoju)")
  }

  const handleEscalate = () => {
    toast.success("Przekazano do prawnika (funkcja w rozwoju)")
  }

  const handleSelectAlternative = (alternative: string) => {
    setQuestion(alternative)
    setResult(null)
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight">Legal Query</h2>
        <p className="text-muted-foreground mt-1">
          Analiza pytań prawnych z oceną ryzyka i rekomendacjami compliance
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Twoje zapytanie</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="legal-question">Pytanie prawne</Label>
            <Textarea
              id="legal-question"
              placeholder="Np. Czy sprzedaż pakietów online z losowaniem nagród wymaga zezwolenia na loterię?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={5}
              className="resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="analysis-mode">Tryb analizy</Label>
              <Select value={mode} onValueChange={(v) => setMode(v as AnalysisMode)}>
                <SelectTrigger id="analysis-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="risk">Analiza ryzyka</SelectItem>
                  <SelectItem value="loophole">Znajdź lukę</SelectItem>
                  <SelectItem value="permit">Czy wymaga zezwolenia?</SelectItem>
                  <SelectItem value="simulation">Symulacja konsekwencji</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="model-select">Model AI</Label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger id="model-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="qwen2.5-coder:7b">Qwen 2.5 Coder 7B</SelectItem>
                  <SelectItem value="deepseek-coder:6.7b">DeepSeek Coder 6.7B</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="include-chunks"
              checked={includeChunks}
              onCheckedChange={(checked) => setIncludeChunks(checked === true)}
            />
            <Label htmlFor="include-chunks" className="text-sm cursor-pointer">
              Dołącz pełne fragmenty źródłowe do promptu
            </Label>
          </div>

          <div className="flex gap-2">
            <Button
              id="btn-legal-analyze"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="gap-2"
            >
              {isAnalyzing ? (
                <>
                  <ArrowsClockwise size={16} className="animate-spin" />
                  Analizuję...
                </>
              ) : (
                <>
                  <MagnifyingGlass size={16} />
                  Analizuj
                </>
              )}
            </Button>

            {result && !result.is_refusal && (
              <>
                <Button
                  id="btn-export-pdf"
                  variant="outline"
                  onClick={handleExportPDF}
                  className="gap-2"
                >
                  <FileArrowDown size={16} />
                  Export PDF
                </Button>
                <Button
                  id="btn-escalate-lawyer"
                  variant="outline"
                  onClick={handleEscalate}
                  className="gap-2"
                >
                  <User size={16} />
                  Przekaż prawnikowi
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {result && (
        <div>
          {result.is_refusal ? (
            <RefusalMessage
              reason={result.refusal_reason || ""}
              alternatives={result.legal_alternatives}
              onSelectAlternative={handleSelectAlternative}
            />
          ) : (
            <LegalAnalysisOutput analysis={result} />
          )}
        </div>
      )}
    </div>
  )
}

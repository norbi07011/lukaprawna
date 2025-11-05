import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CheckCircle, Info } from "@phosphor-icons/react"
import { RiskIndicatorBar } from "./RiskIndicatorBar"
import { CitationCard } from "./CitationCard"
import type { LegalQueryResponse } from "@/lib/types"

interface LegalAnalysisOutputProps {
  analysis: LegalQueryResponse
}

export function LegalAnalysisOutput({ analysis }: LegalAnalysisOutputProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start gap-6">
            <RiskIndicatorBar score={analysis.risk_score} riskClass={analysis.risk_class} />
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">Podsumowanie analizy</CardTitle>
              <p className="text-sm leading-relaxed text-foreground/90">
                {analysis.summary}
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {analysis.evidence_points.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info size={20} />
              Punkty dowodowe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.evidence_points.map((point, idx) => (
                <li key={idx} className="text-sm flex gap-2">
                  <span className="text-primary font-semibold mt-0.5">•</span>
                  <span className="flex-1">{point}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {analysis.citations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            Cytaty prawne
          </h3>
          <Accordion type="single" collapsible className="space-y-2">
            <AccordionItem value="citations">
              <AccordionTrigger className="text-sm">
                Pokaż {analysis.citations.length} {analysis.citations.length === 1 ? 'cytat' : 'cytaty'}
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-2">
                  {analysis.citations.map((citation, idx) => (
                    <CitationCard key={idx} citation={citation} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      )}

      {analysis.sanctions.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-lg text-destructive">
              Możliwe sankcje
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analysis.sanctions.map((sanction, idx) => (
              <div key={idx}>
                <div className="font-semibold text-sm">{sanction.type}</div>
                <div className="text-xs text-muted-foreground font-mono mt-1">
                  {sanction.reference}
                </div>
                <div className="text-sm mt-1">{sanction.approx_range}</div>
                {idx < analysis.sanctions.length - 1 && <Separator className="mt-3" />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {analysis.recommended_actions.length > 0 && (
        <Card className="border-green-500/30 bg-green-50">
          <CardHeader>
            <CardTitle className="text-lg text-green-800 flex items-center gap-2">
              <CheckCircle size={20} weight="fill" />
              Zalecane działania
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {analysis.recommended_actions.map((action, idx) => (
                <li key={idx} className="text-sm flex gap-3">
                  <span className="font-semibold text-green-700 shrink-0">
                    {idx + 1}.
                  </span>
                  <span className="flex-1 text-green-900">{action}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      <div className="text-xs text-muted-foreground font-mono">
        Request ID: {analysis.request_id} • Model: {analysis.model_id} • {new Date(analysis.timestamp).toLocaleString('pl-PL')}
      </div>
    </div>
  )
}

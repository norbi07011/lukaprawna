import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Citation } from "@/lib/types"

interface CitationCardProps {
  citation: Citation
}

export function CitationCard({ citation }: CitationCardProps) {
  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.9) return { label: "Wysoka", variant: "default" as const }
    if (confidence >= 0.75) return { label: "Średnia", variant: "secondary" as const }
    return { label: "Niska", variant: "outline" as const }
  }

  const badge = getConfidenceBadge(citation.confidence)

  return (
    <Card className="border-l-4 border-l-primary">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 mb-2">
          <div>
            <div className="font-mono text-sm font-semibold text-primary">
              {citation.article}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {citation.source}
            </div>
          </div>
          <Badge variant={badge.variant}>
            {badge.label} ({Math.round(citation.confidence * 100)}%)
          </Badge>
        </div>
        <p className="text-sm italic text-foreground/80 leading-relaxed">
          "{citation.excerpt}"
        </p>
      </CardContent>
    </Card>
  )
}

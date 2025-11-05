import { User, Scales } from "@phosphor-icons/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { Message } from "@/lib/types"
import { cn } from "@/lib/utils"

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user"

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })
  }

  const getRiskColor = (riskClass: string) => {
    if (riskClass === "High") return "text-destructive"
    if (riskClass === "Medium") return "text-accent-foreground"
    return "text-green-600"
  }

  const getRiskBg = (riskClass: string) => {
    if (riskClass === "High") return "bg-destructive/10 border-destructive/20"
    if (riskClass === "Medium") return "bg-accent/10 border-accent/20"
    return "bg-green-50 border-green-200"
  }

  if (isUser) {
    return (
      <div className="flex gap-3 justify-end items-start">
        <div className="space-y-2 max-w-[75%]">
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex gap-2 flex-wrap justify-end">
              {message.attachments.map(attachment => (
                <img
                  key={attachment.id}
                  src={attachment.dataUrl}
                  alt={attachment.name}
                  className="h-32 w-32 object-cover rounded-xl border-2 border-primary/20 shadow-sm"
                />
              ))}
            </div>
          )}
          <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-sm">
            <div className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</div>
            <div className="text-xs opacity-75 mt-2.5 text-right">{formatTime(message.timestamp)}</div>
          </div>
        </div>
        <div className="h-9 w-9 rounded-full bg-muted flex-shrink-0 flex items-center justify-center shadow-sm">
          <User size={18} weight="bold" className="text-foreground/70" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 items-start">
      <div className="h-9 w-9 rounded-full bg-primary flex-shrink-0 flex items-center justify-center shadow-sm">
        <Scales size={18} weight="bold" className="text-primary-foreground" />
      </div>
      
      <div className="flex-1 space-y-3 max-w-[85%]">
        <div className="bg-muted/60 rounded-2xl rounded-tl-sm px-5 py-3.5">
          <div className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</div>
          <div className="text-xs text-muted-foreground mt-2.5">{formatTime(message.timestamp)}</div>
        </div>

        {message.analysis && !message.analysis.is_refusal && (
          <Card className={cn("border-l-[3px] shadow-sm", getRiskBg(message.analysis.risk_class))}>
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3 flex-wrap">
                <span className="text-sm font-semibold text-foreground/80">Ocena ryzyka:</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={cn("font-mono text-xs px-2 py-0.5", getRiskColor(message.analysis.risk_class))}>
                    {message.analysis.risk_score}/100
                  </Badge>
                  <Badge className={cn("text-xs px-2.5 py-0.5", getRiskColor(message.analysis.risk_class))}>
                    {message.analysis.risk_class === "High" ? "Wysokie" : 
                     message.analysis.risk_class === "Medium" ? "Średnie" : "Niskie"}
                  </Badge>
                </div>
              </div>

              {message.analysis.evidence_points.length > 0 && (
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="evidence" className="border-0">
                    <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-foreground/80">
                      Dowody ({message.analysis.evidence_points.length})
                    </AccordionTrigger>
                    <AccordionContent className="pt-1">
                      <ul className="space-y-2.5 text-sm">
                        {message.analysis.evidence_points.map((point, idx) => (
                          <li key={idx} className="flex gap-3 leading-relaxed">
                            <span className="text-primary mt-1.5">•</span>
                            <span className="flex-1">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  {message.analysis.citations.length > 0 && (
                    <AccordionItem value="citations" className="border-0">
                      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-foreground/80">
                        Cytaty ({message.analysis.citations.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-1">
                        <div className="space-y-3">
                          {message.analysis.citations.map((citation, idx) => (
                            <div key={idx} className="bg-background/60 border border-border/60 rounded-xl p-4 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-mono text-primary font-semibold">
                                  {citation.article}
                                </span>
                                <Badge variant="outline" className="text-xs px-2 py-0.5 flex-shrink-0">
                                  {Math.round(citation.confidence * 100)}%
                                </Badge>
                              </div>
                              <div className="text-xs text-muted-foreground font-medium">{citation.source}</div>
                              <div className="text-sm italic leading-relaxed pt-1">{citation.excerpt}</div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}

                  {message.analysis.sanctions.length > 0 && (
                    <AccordionItem value="sanctions" className="border-0">
                      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-foreground/80">
                        Sankcje ({message.analysis.sanctions.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-1">
                        <div className="space-y-3">
                          {message.analysis.sanctions.map((sanction, idx) => (
                            <div key={idx} className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 space-y-2">
                              <div className="font-semibold text-sm text-destructive">{sanction.type}</div>
                              <div className="text-xs text-muted-foreground font-medium">{sanction.reference}</div>
                              <div className="text-sm leading-relaxed pt-1">{sanction.approx_range}</div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}

                  {message.analysis.recommended_actions.length > 0 && (
                    <AccordionItem value="actions" className="border-0">
                      <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3 text-foreground/80">
                        Rekomendacje ({message.analysis.recommended_actions.length})
                      </AccordionTrigger>
                      <AccordionContent className="pt-1">
                        <ol className="space-y-2.5 text-sm list-decimal pl-5">
                          {message.analysis.recommended_actions.map((action, idx) => (
                            <li key={idx} className="leading-relaxed pl-1">
                              {action}
                            </li>
                          ))}
                        </ol>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
              )}
            </div>
          </Card>
        )}

        {message.analysis?.is_refusal && (
          <Card className="border-l-[3px] border-destructive bg-destructive/5 shadow-sm">
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2.5 flex-wrap">
                <Badge variant="destructive" className="text-xs px-2.5 py-0.5">Odrzucone</Badge>
                <span className="text-sm font-semibold text-foreground/90">System odrzucił zapytanie</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{message.analysis.refusal_reason}</p>
              
              {message.analysis.legal_alternatives && message.analysis.legal_alternatives.length > 0 && (
                <div className="pt-2 space-y-2.5">
                  <div className="text-sm font-semibold text-foreground/80">Alternatywne pytania:</div>
                  <ul className="space-y-2 text-sm">
                    {message.analysis.legal_alternatives.map((alt, idx) => (
                      <li key={idx} className="flex gap-3 leading-relaxed">
                        <span className="text-primary mt-1">•</span>
                        <span className="flex-1">{alt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

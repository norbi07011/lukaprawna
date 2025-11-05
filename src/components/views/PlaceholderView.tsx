import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Code } from "@phosphor-icons/react"

export function PlaceholderView({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground mt-1">{description}</p>
      </div>

      <Alert>
        <Code size={16} />
        <AlertDescription>
          Ta funkcjonalność jest w trakcie rozwoju. Pełna implementacja będzie dostępna w przyszłych wersjach.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Planowane funkcje</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>Pełna integracja z Monaco Editor</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>RAG pipeline z pgvector</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>Automatyczne monitorowanie zmian w prawie</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>Pełny audit trail z GDPR compliance</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

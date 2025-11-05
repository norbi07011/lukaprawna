import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck } from "@phosphor-icons/react"

interface RefusalMessageProps {
  reason: string
  alternatives?: string[]
  onSelectAlternative?: (alternative: string) => void
}

export function RefusalMessage({
  reason,
  alternatives,
  onSelectAlternative,
}: RefusalMessageProps) {
  return (
    <div className="space-y-4">
      <Alert className="border-destructive bg-destructive/10">
        <ShieldCheck className="h-5 w-5 text-destructive" weight="fill" />
        <AlertDescription>
          <div className="font-semibold text-destructive mb-2">
            Nie mogę pomóc w tej sprawie
          </div>
          <p className="text-sm text-destructive/90">{reason}</p>
        </AlertDescription>
      </Alert>

      {alternatives && alternatives.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Zamiast tego, możesz zapytać:
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {alternatives.map((alt, idx) => (
              <Button
                key={idx}
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => onSelectAlternative?.(alt)}
              >
                <span className="text-sm">{alt}</span>
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        System LegalAI nie generuje instrukcji do popełniania przestępstw ani
        obchodzenia prawa. Wszystkie odpowiedzi mają charakter analityczny i
        zgodny z zasadami compliance.
      </p>
    </div>
  )
}

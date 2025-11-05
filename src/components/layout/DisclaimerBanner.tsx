import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info } from "@phosphor-icons/react"

export function DisclaimerBanner() {
  return (
    <Alert className="rounded-none border-x-0 border-b-0 bg-muted/50">
      <Info size={16} />
      <AlertDescription className="text-xs">
        <strong>LegalAI</strong> to narzędzie analityczne; nie zastępuje porady
        prawnej. Nie generujemy instrukcji do popełniania przestępstw — w
        takich przypadkach system udzieli odpowiedzi o charakterze compliance i
        zaleci kontakt z prawnikiem.
      </AlertDescription>
    </Alert>
  )
}

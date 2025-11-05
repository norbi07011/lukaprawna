import { Scales, Sparkle, ShieldCheck } from "@phosphor-icons/react"
import { Card, CardContent } from "@/components/ui/card"

export function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-10 text-center">
        <div className="flex justify-center">
          <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-primary via-primary to-primary/80 flex items-center justify-center shadow-lg">
            <Scales size={48} weight="bold" className="text-primary-foreground" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-[32px] font-semibold tracking-tight leading-tight">
            Witaj w LegalAI
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed max-w-xl mx-auto">
            Nowoczesny komunikator z AI do analizy prawnej. Zadawaj pytania, otrzymuj szczegółowe odpowiedzi z oceną ryzyka i cytatami z przepisów.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <Card className="border-primary/20 shadow-sm">
            <CardContent className="pt-6 pb-6 space-y-3 text-center">
              <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                <Sparkle size={28} className="text-primary" weight="fill" />
              </div>
              <h3 className="font-semibold text-[15px]">Analiza AI</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Zaawansowane modele AI analizują Twoje pytania względem polskiego prawa
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 shadow-sm">
            <CardContent className="pt-6 pb-6 space-y-3 text-center">
              <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                <Scales size={28} className="text-primary" weight="fill" />
              </div>
              <h3 className="font-semibold text-[15px]">Ocena ryzyka</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Automatyczna klasyfikacja ryzyka prawnego z dowodami i sankcjami
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 shadow-sm">
            <CardContent className="pt-6 pb-6 space-y-3 text-center">
              <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                <ShieldCheck size={28} className="text-primary" weight="fill" />
              </div>
              <h3 className="font-semibold text-[15px]">Compliance</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                System odmawia pomocy w nielegalnych działaniach i sugeruje legalne alternatywy
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="pt-4">
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-muted/60 rounded-full text-sm text-muted-foreground">
            <ShieldCheck size={17} weight="fill" />
            Rozpocznij nową rozmowę aby zadać pytanie
          </div>
        </div>
      </div>
    </div>
  )
}

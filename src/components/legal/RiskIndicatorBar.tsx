import { cn } from "@/lib/utils"
import type { RiskClass } from "@/lib/types"

interface RiskIndicatorBarProps {
  score: number
  riskClass: RiskClass
  className?: string
}

export function RiskIndicatorBar({
  score,
  riskClass,
  className,
}: RiskIndicatorBarProps) {
  const getColor = () => {
    if (riskClass === "High") return "bg-destructive"
    if (riskClass === "Medium") return "bg-accent"
    return "bg-green-500"
  }

  const getTextColor = () => {
    if (riskClass === "High") return "text-destructive"
    if (riskClass === "Medium") return "text-accent-foreground"
    return "text-green-700"
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative h-24 w-2 rounded-full bg-muted overflow-hidden">
        <div
          className={cn("absolute bottom-0 w-full transition-all duration-500", getColor())}
          style={{ height: `${score}%` }}
        />
      </div>
      <div className="flex flex-col gap-1">
        <div className={cn("text-2xl font-semibold", getTextColor())}>
          {score}
        </div>
        <div className="text-xs text-muted-foreground">Ryzyko</div>
        <div
          className={cn(
            "text-sm font-medium px-2 py-0.5 rounded-md",
            getTextColor()
          )}
        >
          {riskClass}
        </div>
      </div>
    </div>
  )
}

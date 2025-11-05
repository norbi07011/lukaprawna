import {
  House,
  Scales,
  FolderOpen,
  Eye,
  Upload,
  Brain,
  Code,
  ClockCounterClockwise,
  Gear,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

export type ViewType =
  | "dashboard"
  | "query"
  | "case"
  | "watcher"
  | "ingest"
  | "models"
  | "ide"
  | "history"
  | "settings"

interface AppSidebarProps {
  currentView: ViewType
  onViewChange: (view: ViewType) => void
}

const navItems = [
  { id: "dashboard" as ViewType, label: "Dashboard", icon: House },
  { id: "query" as ViewType, label: "Legal Query", icon: Scales },
  { id: "case" as ViewType, label: "Case Analyzer", icon: FolderOpen },
  { id: "watcher" as ViewType, label: "Watcher", icon: Eye },
  { id: "ingest" as ViewType, label: "Ingest", icon: Upload },
  { id: "models" as ViewType, label: "Models", icon: Brain },
  { id: "ide" as ViewType, label: "IDE+", icon: Code },
  { id: "history" as ViewType, label: "Historia", icon: ClockCounterClockwise },
  { id: "settings" as ViewType, label: "Settings", icon: Gear },
]

export function AppSidebar({ currentView, onViewChange }: AppSidebarProps) {
  return (
    <div className="w-64 border-r bg-card h-screen flex flex-col">
      <div className="p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
            <Scales size={24} weight="fill" className="text-primary-foreground" />
          </div>
          <div>
            <div className="font-semibold text-base">LegalAI</div>
            <div className="text-xs text-muted-foreground">IDEPlus</div>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id
            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 h-10",
                  isActive && "bg-primary/10 text-primary font-medium"
                )}
                onClick={() => onViewChange(item.id)}
              >
                <Icon size={18} weight={isActive ? "fill" : "regular"} />
                {item.label}
              </Button>
            )
          })}
        </div>
      </ScrollArea>

      <div className="p-3 border-t">
        <div className="text-xs text-muted-foreground px-3 py-2">
          v1.0.0-alpha
        </div>
      </div>
    </div>
  )
}

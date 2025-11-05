import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { WifiHigh, WifiSlash } from "@phosphor-icons/react"

interface TopBarProps {
  offlineMode: boolean
  onOfflineModeToggle: () => void
}

export function TopBar({ offlineMode, onOfflineModeToggle }: TopBarProps) {
  return (
    <div className="h-14 border-b bg-background px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold">LegalAI-IDEPlus</h1>
        <Badge variant={offlineMode ? "destructive" : "default"} className="gap-1">
          {offlineMode ? (
            <>
              <WifiSlash size={12} weight="fill" />
              Offline
            </>
          ) : (
            <>
              <WifiHigh size={12} weight="fill" />
              Online
            </>
          )}
        </Badge>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onOfflineModeToggle}
          className="gap-2"
        >
          {offlineMode ? (
            <>
              <WifiHigh size={16} />
              Włącz tryb online
            </>
          ) : (
            <>
              <WifiSlash size={16} />
              Tryb offline
            </>
          )}
        </Button>

        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
            U
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  )
}

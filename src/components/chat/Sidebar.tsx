import { Plus, Trash, Scales, ChatCircleDots, Info } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useKV } from "@github/spark/hooks"
import { ulid } from "ulid"
import type { Conversation } from "@/lib/types"

interface SidebarProps {
  currentConversationId: string | null
  onConversationSelect: (id: string) => void
}

export function Sidebar({ currentConversationId, onConversationSelect }: SidebarProps) {
  const [conversations, setConversations] = useKV<Conversation[]>("conversations", [])

  const handleNewConversation = () => {
    const newConversation: Conversation = {
      id: ulid(),
      title: "Nowa rozmowa",
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      model: "qwen2.5-coder:7b"
    }
    
    setConversations((current) => [newConversation, ...(current || [])])
    onConversationSelect(newConversation.id)
  }

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setConversations((current) => (current || []).filter(c => c.id !== id))
    if (currentConversationId === id) {
      const remaining = (conversations || []).filter(c => c.id !== id)
      onConversationSelect(remaining[0]?.id || "")
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Wczoraj"
    } else {
      return date.toLocaleDateString("pl-PL", { day: "numeric", month: "short" })
    }
  }

  return (
    <div className="w-80 border-r border-[rgb(var(--border))] bg-[rgb(var(--background-alt))] flex flex-col h-screen">
      {/* HEADER z gradientem */}
      <div className="p-5 border-b border-[rgb(var(--border))] bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/5">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-11 w-11 rounded-2xl gradient-primary flex items-center justify-center glow-primary shadow-lg">
            <Scales size={22} weight="fill" className="text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[rgb(var(--foreground))]">Legal AI</h2>
            <p className="text-xs text-[rgb(var(--muted-foreground))]">Asystent prawny</p>
          </div>
        </div>
        <Button
          onClick={handleNewConversation}
          className="w-full gradient-primary hover:opacity-90 transition-all rounded-2xl h-12 font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02]"
        >
          <Plus size={20} weight="bold" className="mr-2" />
          Nowa rozmowa
        </Button>
      </div>

      {/* LISTA ROZMÓW */}
      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="p-3 space-y-2">
          {(conversations || []).length === 0 ? (
            <div className="text-center py-12 text-[rgb(var(--muted-foreground))] text-sm">
              <ChatCircleDots size={56} className="mx-auto mb-4 opacity-30" weight="thin" />
              <p className="font-medium">Brak rozmów</p>
              <p className="text-xs mt-2 opacity-70">Kliknij "Nowa rozmowa" aby rozpocząć</p>
            </div>
          ) : (
            (conversations || []).map((conv) => {
              const isActive = conv.id === currentConversationId
              const messageCount = conv.messages.length
              
              return (
                <div
                  key={conv.id}
                  className={`group relative flex items-center gap-3 px-4 py-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
                    isActive
                      ? "bg-gradient-to-br from-purple-500/15 via-purple-500/10 to-blue-500/10 border-purple-500/40 shadow-md"
                      : "hover:bg-[rgb(var(--muted))] border-transparent hover:border-[rgb(var(--border))]"
                  }`}
                  onClick={() => onConversationSelect(conv.id)}
                >
                  <ChatCircleDots 
                    size={22} 
                    weight={isActive ? "fill" : "regular"} 
                    className={isActive ? "text-purple-400" : "text-[rgb(var(--muted-foreground))]"} 
                  />
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold truncate ${
                      isActive ? "text-[rgb(var(--foreground))]" : "text-[rgb(var(--muted-foreground))]"
                    }`}>
                      {conv.title}
                    </div>
                    <div className="text-xs text-[rgb(var(--muted-foreground))] mt-1 flex items-center gap-2">
                      <span>{messageCount === 0 ? "Pusta" : `${messageCount} wiadomości`}</span>
                      <span className="opacity-50">•</span>
                      <span>{formatDate(conv.updatedAt)}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-9 w-9 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500/20 ${
                      isActive ? "opacity-100" : ""
                    }`}
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                  >
                    <Trash size={16} weight="bold" className="text-red-400" />
                  </Button>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>

      {/* FOOTER z disclaimer */}
      <div className="p-4 border-t border-[rgb(var(--border))] bg-gradient-to-t from-purple-500/5 to-transparent">
        <div className="flex items-start gap-2.5 text-xs text-[rgb(var(--muted-foreground))] leading-relaxed bg-[rgb(var(--muted))]/40 p-3 rounded-xl border border-[rgb(var(--border))]">
          <Info size={16} className="mt-0.5 flex-shrink-0 text-purple-400" weight="fill" />
          <p>
            LegalAI to narzędzie analityczne. Nie zastępuje profesjonalnej porady prawnej.
          </p>
        </div>
      </div>
    </div>
  )
}

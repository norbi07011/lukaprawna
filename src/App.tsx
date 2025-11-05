import { useState } from "react"
import { Toaster } from "@/components/ui/sonner"
import { ChatInterface } from "@/components/chat/ChatInterface"
import { Sidebar } from "@/components/chat/Sidebar"
import { CodingView } from "@/components/views/CodingView"
import { Button } from "@/components/ui/button"
import { Scales, Code } from "@phosphor-icons/react"

type ViewMode = "legal" | "coding"

function App() {
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("legal")

  return (
    <div className="flex h-screen bg-[rgb(var(--background))] overflow-hidden">
      {/* ULTRA MODERN SIDEBAR - zaokrąglony, z glow */}
      <div className="w-20 border-r border-[rgb(var(--border))] bg-gradient-card flex flex-col items-center py-6 gap-4 relative">
        {/* Glow effect na górze */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-purple-500/10 to-transparent pointer-events-none" />
        
        <Button
          variant={viewMode === "legal" ? "default" : "ghost"}
          size="icon"
          onClick={() => setViewMode("legal")}
          className={`h-14 w-14 rounded-2xl transition-all duration-300 ${
            viewMode === "legal" 
              ? "gradient-primary glow-primary scale-105" 
              : "hover:bg-[rgb(var(--muted))] hover:scale-105"
          }`}
          title="Analiza prawna"
        >
          <Scales size={24} weight={viewMode === "legal" ? "fill" : "bold"} />
        </Button>
        
        <div className="w-10 h-px bg-gradient-to-r from-transparent via-[rgb(var(--border))] to-transparent" />
        
        <Button
          variant={viewMode === "coding" ? "default" : "ghost"}
          size="icon"
          onClick={() => setViewMode("coding")}
          className={`h-14 w-14 rounded-2xl transition-all duration-300 ${
            viewMode === "coding" 
              ? "gradient-accent glow-accent scale-105" 
              : "hover:bg-[rgb(var(--muted))] hover:scale-105"
          }`}
          title="Generator kodu"
        >
          <Code size={24} weight={viewMode === "coding" ? "fill" : "bold"} />
        </Button>
      </div>

      {viewMode === "legal" ? (
        <>
          <Sidebar 
            currentConversationId={currentConversationId}
            onConversationSelect={setCurrentConversationId}
          />
          <ChatInterface conversationId={currentConversationId} />
        </>
      ) : (
        <CodingView />
      )}
      
      <Toaster position="top-right" closeButton richColors />
    </div>
  )
}

export default App
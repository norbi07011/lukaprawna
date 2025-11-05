import { useState, useEffect, useRef } from "react"
import { useKV } from "@github/spark/hooks"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChatInput } from "./ChatInput"
import { MessageBubble } from "./MessageBubble"
import { EmptyState } from "./EmptyState"
import type { Conversation, Message, MessageAttachment } from "@/lib/types"
import { queryLegalAPI } from "@/lib/api"
import { ulid } from "ulid"
import { toast } from "sonner"

interface ChatInterfaceProps {
  conversationId: string | null
}

export function ChatInterface({ conversationId }: ChatInterfaceProps) {
  const [conversations, setConversations] = useKV<Conversation[]>("conversations", [])
  const [isProcessing, setIsProcessing] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const currentConversation = (conversations || []).find(c => c.id === conversationId)

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentConversation?.messages, isProcessing])

  const handleSendMessage = async (content: string, model: string, attachments?: MessageAttachment[]) => {
    if (!conversationId || !content.trim()) return

    const userMessage: Message = {
      id: ulid(),
      role: "user",
      content: content.trim(),
      timestamp: new Date().toISOString(),
      attachments
    }

    setConversations((current) => {
      const updated = (current || []).map(conv => {
        if (conv.id === conversationId) {
          const isFirstMessage = conv.messages.length === 0
          const newTitle = isFirstMessage 
            ? (content.length > 60 ? content.slice(0, 60) + '...' : content)
            : conv.title
          return {
            ...conv,
            title: newTitle,
            messages: [...conv.messages, userMessage],
            updatedAt: new Date().toISOString(),
            model
          }
        }
        return conv
      })
      return updated
    })

    setIsProcessing(true)

    try {
      const analysis = await queryLegalAPI({
        question: content.trim(),
        mode: "risk",
        model,
        top_k: 5,
        include_chunks: false
      })

      const assistantMessage: Message = {
        id: ulid(),
        role: "assistant",
        content: analysis.summary,
        timestamp: new Date().toISOString(),
        analysis
      }

      setConversations((current) => {
        const updated = (current || []).map(conv => {
          if (conv.id === conversationId) {
            return {
              ...conv,
              messages: [...conv.messages, assistantMessage],
              updatedAt: new Date().toISOString()
            }
          }
          return conv
        })
        return updated
      })

      if (analysis.is_refusal) {
        toast.warning("System odrzucił zapytanie", {
          description: "Zapytanie dotyczy działań potencjalnie nielegalnych"
        })
      }
    } catch (error) {
      toast.error("Błąd podczas przetwarzania", {
        description: "Nie udało się uzyskać odpowiedzi od AI"
      })
    } finally {
      setIsProcessing(false)
    }
  }

  if (!conversationId || !currentConversation) {
    return <EmptyState />
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="max-w-3xl mx-auto py-8 px-6 space-y-6">
          {currentConversation.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {isProcessing && (
            <div className="flex gap-3 items-start">
              <div className="h-9 w-9 rounded-full bg-primary flex-shrink-0 flex items-center justify-center shadow-sm">
                <div className="h-2 w-2 bg-primary-foreground rounded-full animate-pulse" />
              </div>
              <div className="bg-muted/60 rounded-2xl rounded-tl-sm px-5 py-4 max-w-[75%]">
                <div className="flex gap-1.5 items-center">
                  <div className="h-2 w-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-2 w-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-2 w-2 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <ChatInput 
        onSend={handleSendMessage} 
        disabled={isProcessing}
        currentModel={currentConversation.model}
      />
    </div>
  )
}

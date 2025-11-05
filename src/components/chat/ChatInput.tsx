import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PaperPlaneRight, Brain, Microphone, Image as ImageIcon, X, MonitorPlay } from "@phosphor-icons/react"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import { useScreenCapture } from "@/hooks/use-screen-capture"
import { toast } from "sonner"
import type { MessageAttachment } from "@/lib/types"

interface ChatInputProps {
  onSend: (message: string, model: string, attachments?: MessageAttachment[]) => void
  disabled?: boolean
  currentModel: string
}

export function ChatInput({ onSend, disabled, currentModel }: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [selectedModel, setSelectedModel] = useState(currentModel)
  const [attachments, setAttachments] = useState<MessageAttachment[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const {
    isListening,
    transcript,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition()

  const {
    isCapturing,
    isSupported: isScreenCaptureSupported,
    captureOnce
  } = useScreenCapture()

  useEffect(() => {
    if (transcript) {
      setMessage(prev => {
        const newText = prev ? `${prev} ${transcript}` : transcript
        return newText
      })
    }
  }, [transcript])

  const handleSubmit = () => {
    if (message.trim() && !disabled) {
      onSend(message, selectedModel, attachments.length > 0 ? attachments : undefined)
      setMessage("")
      setAttachments([])
      resetTranscript()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleMicClick = () => {
    if (!isSpeechSupported) {
      toast.error("Rozpoznawanie mowy nie jest dostępne", {
        description: "Twoja przeglądarka nie obsługuje Web Speech API"
      })
      return
    }

    if (isListening) {
      stopListening()
    } else {
      startListening()
      toast.info("Nasłuchuję...", {
        description: "Mów teraz, kliknij ponownie aby zakończyć"
      })
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Plik zbyt duży", {
          description: `${file.name} przekracza limit 10MB`
        })
        return
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Nieprawidłowy typ pliku", {
          description: "Akceptowane są tylko obrazy"
        })
        return
      }

      const reader = new FileReader()
      reader.onload = (event) => {
        const attachment: MessageAttachment = {
          id: crypto.randomUUID(),
          type: "image",
          name: file.name,
          dataUrl: event.target?.result as string,
          mimeType: file.type,
          size: file.size
        }
        setAttachments(prev => [...prev, attachment])
        toast.success("Obraz dodany", {
          description: file.name
        })
      }
      reader.readAsDataURL(file)
    })

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id))
  }

  const handleScreenCapture = async () => {
    if (!isScreenCaptureSupported) {
      toast.error("Nagrywanie ekranu niedostępne", {
        description: "Twoja przeglądarka nie obsługuje nagrywania ekranu"
      })
      return
    }

    try {
      const dataUrl = await captureOnce()
      
      if (!dataUrl) {
        toast.error("Anulowano", {
          description: "Nie udało się przechwycić ekranu"
        })
        return
      }

      const attachment: MessageAttachment = {
        id: crypto.randomUUID(),
        type: "image",
        name: `Screenshot-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`,
        dataUrl,
        mimeType: "image/png",
        size: Math.round(dataUrl.length * 0.75)
      }
      
      setAttachments(prev => [...prev, attachment])
      toast.success("Zrzut ekranu dodany", {
        description: "Obraz został dodany do wiadomości"
      })
    } catch (error) {
      toast.error("Błąd", {
        description: "Nie udało się przechwycić ekranu"
      })
    }
  }

  return (
    <div className="border-t bg-card/40 backdrop-blur-md p-5">
      <div className="max-w-3xl mx-auto space-y-2.5">
        {attachments.length > 0 && (
          <div className="flex gap-2 flex-wrap pb-2">
            {attachments.map(attachment => (
              <div key={attachment.id} className="relative group">
                <img 
                  src={attachment.dataUrl} 
                  alt={attachment.name}
                  className="h-20 w-20 object-cover rounded-lg border-2 border-border shadow-sm"
                />
                <button
                  onClick={() => removeAttachment(attachment.id)}
                  className="absolute -top-2 -right-2 h-6 w-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                >
                  <X size={14} weight="bold" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex items-end gap-3">
          <div className="flex-1 relative">
            <Textarea
              id="chat-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Zadaj pytanie prawne..."
              disabled={disabled}
              rows={1}
              className="resize-none min-h-[56px] max-h-[200px] pr-24 shadow-sm text-[15px] leading-relaxed"
            />
            <div className="absolute bottom-3.5 right-3 flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled}
                className="h-8 w-8 hover:bg-muted/70 rounded-lg"
                title="Dodaj zdjęcie"
              >
                <ImageIcon size={17} className="text-muted-foreground" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleScreenCapture}
                disabled={disabled || isCapturing}
                className="h-8 w-8 hover:bg-muted/70 rounded-lg"
                title="Zrzut ekranu"
              >
                <MonitorPlay size={17} className="text-muted-foreground" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleMicClick}
                disabled={disabled}
                className={`h-8 w-8 hover:bg-muted/70 rounded-lg ${isListening ? 'bg-destructive/10 text-destructive animate-pulse' : ''}`}
                title={isListening ? "Zatrzymaj nagrywanie" : "Nagrywanie głosowe"}
              >
                <Microphone size={17} className={isListening ? 'text-destructive' : 'text-muted-foreground'} weight={isListening ? 'fill' : 'regular'} />
              </Button>
              <Select value={selectedModel} onValueChange={setSelectedModel} disabled={disabled}>
                <SelectTrigger className="h-8 w-8 p-0 border-0 bg-transparent hover:bg-muted/70 rounded-lg transition-colors" title="Wybierz model AI">
                  <Brain size={17} className="text-muted-foreground" />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="qwen2.5-coder:7b">Qwen 2.5 Coder 7B</SelectItem>
                  <SelectItem value="deepseek-coder:6.7b">DeepSeek Coder 6.7B</SelectItem>
                  <SelectItem value="llama3.2:3b">Llama 3.2 3B</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            id="btn-send-message"
            onClick={handleSubmit}
            disabled={disabled || !message.trim()}
            size="lg"
            className="h-[56px] px-7 gap-2.5 shadow-sm"
          >
            <PaperPlaneRight size={18} weight="fill" />
            Wyślij
          </Button>
        </div>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground px-0.5">
          <div className="flex items-center gap-1.5">
            <kbd className="px-2 py-1 bg-muted/70 rounded text-[10px] font-mono">Enter</kbd> 
            <span className="text-muted-foreground/70">wyślij</span>
            <span className="text-muted-foreground/40 mx-0.5">•</span>
            <kbd className="px-2 py-1 bg-muted/70 rounded text-[10px] font-mono">Shift+Enter</kbd>
            <span className="text-muted-foreground/70">nowa linia</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground/80">
            <Brain size={13} />
            <span className="font-medium">{selectedModel.split(":")[0]}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export type RiskClass = "Low" | "Medium" | "High"

export type AnalysisMode = "risk" | "loophole" | "permit" | "simulation"

export interface Citation {
  source: string
  article: string
  excerpt: string
  confidence: number
}

export interface Sanction {
  type: string
  reference: string
  approx_range: string
}

export interface LegalQueryRequest {
  question: string
  mode: AnalysisMode
  model: string
  top_k?: number
  include_chunks?: boolean
  user_id?: string
}

export interface LegalQueryResponse {
  request_id: string
  summary: string
  citations: Citation[]
  risk_score: number
  risk_class: RiskClass
  evidence_points: string[]
  sanctions: Sanction[]
  recommended_actions: string[]
  is_refusal: boolean
  refusal_reason: string | null
  legal_alternatives?: string[]
  model_id: string
  timestamp: string
}

export interface ModelInfo {
  id: string
  name: string
  provider: string
  status: "available" | "unavailable"
  latency_ms?: number
}

export interface MessageAttachment {
  id: string
  type: "image" | "document"
  name: string
  dataUrl: string
  mimeType: string
  size: number
}

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: string
  analysis?: LegalQueryResponse
  attachments?: MessageAttachment[]
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: string
  updatedAt: string
  model: string
}

export interface DocumentMetadata {
  id: string
  type: "regulamin" | "umowa" | "promocja" | "other"
  name: string
  size: number
  uploaded_at: string
}

export interface Vulnerability {
  severity: RiskClass
  title: string
  evidence: string
  affected_articles: string[]
  remediation: string[]
}

export interface CaseAnalysisResponse {
  request_id: string
  vulnerabilities: Vulnerability[]
  timestamp: string
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  action: "legal_query" | "case_analyze" | "ingest" | "model_refresh"
  user_id: string
  request_payload: any
  response_summary: string
  model_used?: string
}

export interface IngestRequest {
  source_url?: string
  source_type: "ustawa" | "rozporządzenie" | "wyrok" | "interpretacja"
  metadata: {
    title: string
    date: string
    identifier: string
  }
}

export interface IngestResponse {
  ingest_id: string
  status: "processing" | "completed" | "failed"
  chunks_created: number
}

export interface WatchedAct {
  id: string
  url: string
  title: string
  last_check: string
  change_detected: boolean
  frequency: "daily" | "weekly"
}

export interface UserSettings {
  offline_mode: boolean
  default_model: string
  audit_retention_days: number
}

export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  verification?: Verification;
  plan?: PlanTask[];
  context?: any;
  router_decision?: string;
  graph_paths?: GraphPath[];
  graph_data?: GraphData;
  eval_metrics?: EvalMetrics;
  retrieved_chunks?: RetrievedChunk[];
}

export interface GraphData {
  nodes: { id: string; label: string; type: string; }[];
  edges: { source: string; target: string; label: string; }[];
}

export interface EvalMetrics {
  faithfulness: number;
  context_precision: number;
  context_recall: number;
  answer_relevance: number;
  latency_ms: number;
  token_usage: number;
  cost: number;
  model_used?: string;
}

export interface RetrievedChunk {
  source: string;
  page?: number | string;
  chunk_id: string;
  relevance: number;
  content: string;
}

export interface Verification {
  confidence_score: number;
  verified: boolean;
  claims: Claim[];
}

export interface Claim {
  statement: string;
  verified: boolean;
  confidence: number;
  citations: Citation[];
}

export interface Citation {
  source: string;
  page?: number | string;
  chunk_id?: string;
  relevance?: number;
  context_used: string;
}

export interface PlanTask {
  task_id: number;
  description: string;
  target_system: string;
}

export interface GraphPath {
  source: string;
  relation: string;
  target: string;
}

export interface AgentLog {
  id: string;
  agent: string;
  message: string;
  data?: any;
  timestamp: Date;
}

export interface Document {
  id: number;
  filename: string;
  size: number;
  status: string;
  chunksCount?: number;
  triplesCount?: number;
  timestamp: Date | string;
}

export interface ModelOption {
  id: string;
  label: string;
  provider: 'gemini' | 'groq' | 'openrouter' | 'local';
  modelName: string;
  tier: 'free';
  speed: 'ultra-fast' | 'fast' | 'balanced';
  available: boolean;
  description: string;
}

export interface HealthStatus {
  status: string;
  providers: {
    gemini: string;
    groq: string;
    openrouter: string;
    localFallback: string;
  };
  databases: {
    vector: string;
    graph: string;
  };
  stats: {
    documents: number;
    chunks: number;
    graphTriples: number;
  };
  activeFreeModels: number;
}

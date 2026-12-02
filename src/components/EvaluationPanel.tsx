import React from 'react';
import { Message } from '../types';
import { BarChart2, Database } from 'lucide-react';
import { cn } from '../lib/utils';

export const EvaluationPanel: React.FC<{ message: Message | null }> = ({ message }) => {
  if (!message || (!message.eval_metrics && !message.retrieved_chunks)) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-hd-muted p-6 text-center italic gap-4">
        <BarChart2 className="w-8 h-8 opacity-20" />
        <p>No evaluation data available.<br/>Select an assistant message to view RAG metrics and sources.</p>
      </div>
    );
  }

  const m = message.eval_metrics;
  const chunks = message.retrieved_chunks || [];

  return (
    <div className="flex flex-col h-full bg-hd-panel w-full overflow-y-auto hide-scrollbar pb-6">
      <div className="p-4 border-b border-hd-border bg-hd-bg flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-wider font-bold text-hd-text flex items-center gap-2">
          <BarChart2 className="w-3.5 h-3.5 text-hd-orange" /> Evaluation Framework
        </div>
      </div>

      {m && (
        <div className="p-4 space-y-3">
          <div className="text-[10px] text-hd-muted uppercase tracking-wider font-bold border-b border-hd-border pb-1">Ragas Core Metrics</div>
          <div className="grid grid-cols-2 gap-2">
            <MetricBox label="Faithfulness" score={m.faithfulness} />
            <MetricBox label="Answer Relevance" score={m.answer_relevance} />
            <MetricBox label="Context Precision" score={m.context_precision} />
            <MetricBox label="Context Recall" score={m.context_recall} />
          </div>

          <div className="text-[10px] text-hd-muted uppercase tracking-wider font-bold border-b border-hd-border pb-1 mt-4">Execution Telemetry</div>
          {m.model_used && (
            <div className="flex justify-between items-center bg-hd-bg p-2 rounded border border-hd-border">
              <span className="text-hd-muted">Model</span>
              <span className="font-mono text-hd-blue text-[10px] truncate max-w-[180px]" title={m.model_used}>{m.model_used}</span>
            </div>
          )}
          <div className="flex justify-between items-center bg-hd-bg p-2 rounded border border-hd-border">
            <span className="text-hd-muted">Latency</span>
            <span className="font-mono text-hd-text">{m.latency_ms}ms</span>
          </div>
          <div className="flex justify-between items-center bg-hd-bg p-2 rounded border border-hd-border">
            <span className="text-hd-muted">Token Usage</span>
            <span className="font-mono text-hd-text">{m.token_usage}</span>
          </div>
          <div className="flex justify-between items-center bg-hd-bg p-2 rounded border border-hd-border">
            <span className="text-hd-muted">Inference Cost</span>
            <span className="font-mono text-hd-green">${m.cost.toFixed(4)} (Free Tier)</span>
          </div>
        </div>
      )}

      {chunks.length > 0 && (
        <div className="p-4 pt-2 space-y-3">
          <div className="text-[10px] text-hd-muted uppercase tracking-wider font-bold border-b border-hd-border pb-1 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" /> Hybrid Retrieval Context ({chunks.length})
          </div>

          {chunks.map((chk, idx) => (
            <div key={idx} className="bg-hd-bg border border-hd-border rounded p-3">
              <div className="flex justify-between items-start mb-2 gap-2">
                <div className="text-[11px] font-bold text-hd-accent truncate">{chk.source}</div>
                <div className={cn("text-[10px] px-1.5 rounded font-mono shrink-0", chk.relevance > 0.7 ? "bg-hd-green/20 text-hd-green" : "bg-hd-orange/20 text-hd-orange")}>
                  Rel: {chk.relevance.toFixed(2)}
                </div>
              </div>
              <div className="text-[9px] text-hd-muted font-mono mb-2">CHUNK: {chk.chunk_id} | PAGE: {chk.page || 'N/A'}</div>
              <div className="text-[10px] text-hd-text leading-relaxed border-l-2 border-hd-border pl-2 line-clamp-3 hover:line-clamp-none transition-all cursor-pointer">
                {chk.content}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MetricBox = ({ label, score }: { label: string; score: number }) => {
  const getScoreColor = (s: number) => {
    if (s >= 0.75) return 'text-hd-green';
    if (s >= 0.5) return 'text-hd-orange';
    return 'text-red-400';
  };

  return (
    <div className="bg-hd-bg border border-hd-border p-2.5 rounded flex flex-col gap-1">
      <span className="text-[9px] text-hd-muted uppercase truncate" title={label}>{label}</span>
      <span className={cn("text-lg font-mono", getScoreColor(score))}>
        {score.toFixed(2)}
      </span>
    </div>
  );
};

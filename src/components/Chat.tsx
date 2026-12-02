import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Cpu, CheckCircle2, AlertTriangle, Link as LinkIcon, Network,
  Zap, Copy, Check, Trash2, Sparkles, PanelLeft, PanelRight
} from 'lucide-react';
import { Message, ModelOption } from '../types';
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface Props {
  messages: Message[];
  isProcessing: boolean;
  onSend: (text: string) => void;
  onClear: () => void;
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
  models: ModelOption[];
  selectedModel: string;
  onSelectModel: (id: string) => void;
  fastMode: boolean;
  onToggleFastMode: () => void;
  hasDocuments: boolean;
  onToggleLeftDrawer?: () => void;
  onToggleRightDrawer?: () => void;
}

const STARTER_PROMPTS = [
  'Summarize the Enterprise Hybrid GraphRAG architecture and SLA targets.',
  'What is our FinOps policy on Free-Tier LLM routing and monthly spend?',
  'Explain how SEV-2 and SEV-3 outages fail over automatically.',
  'Which security rules govern API keys and credential hygiene?'
];

export const Chat: React.FC<Props> = ({
  messages,
  isProcessing,
  onSend,
  onClear,
  selectedMessageId,
  onSelectMessage,
  models,
  selectedModel,
  onSelectModel,
  fastMode,
  onToggleFastMode,
  hasDocuments,
  onToggleLeftDrawer,
  onToggleRightDrawer
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleCopy = (e: React.MouseEvent, id: string, content: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-hd-bg relative font-sans text-sm min-w-0">
      {/* Top Toolbar */}
      <div className="px-4 py-2.5 bg-hd-panel border-b border-hd-border flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2">
          {onToggleLeftDrawer && (
            <button
              onClick={onToggleLeftDrawer}
              className="lg:hidden p-1.5 rounded bg-hd-bg border border-hd-border text-hd-muted hover:text-hd-text"
              title="Toggle Knowledge Base"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}
          <select
            value={selectedModel}
            onChange={(e) => onSelectModel(e.target.value)}
            disabled={isProcessing}
            className="bg-hd-bg border border-hd-border text-hd-text text-[11px] font-mono rounded px-2.5 py-1.5 focus:outline-none focus:border-hd-accent max-w-[260px]"
            title="Select Free-Tier Model or Local Engine"
          >
            {models.length === 0 ? (
              <option value="auto">Auto Free Router</option>
            ) : (
              models.map(m => (
                <option key={m.id} value={m.id} disabled={!m.available}>
                  {m.available ? '● ' : '○ '}{m.label}{!m.available ? ' (Add Key)' : ''}
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={onToggleFastMode}
            className={cn(
              'flex items-center gap-1 text-[10px] font-mono px-2.5 py-1.5 rounded border transition-colors',
              fastMode
                ? 'bg-hd-green/15 border-hd-green/40 text-hd-green'
                : 'bg-hd-bg border-hd-border text-hd-muted hover:text-hd-text'
            )}
            title="Fast Mode uses parallelized routing and sub-second citation verification"
          >
            <Zap className="w-3 h-3" />
            {fastMode ? 'FAST MODE: ON' : 'DEEP VERIFY'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              disabled={isProcessing}
              className="flex items-center gap-1 text-[10px] font-mono px-2.5 py-1.5 rounded bg-hd-bg border border-hd-border text-hd-muted hover:text-red-400 transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
          {onToggleRightDrawer && (
            <button
              onClick={onToggleRightDrawer}
              className="xl:hidden p-1.5 rounded bg-hd-bg border border-hd-border text-hd-muted hover:text-hd-text"
              title="Toggle Telemetry & Graph"
            >
              <PanelRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Chat Feed */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 hide-scrollbar flex flex-col items-center">
        <div className="w-full max-w-3xl space-y-6 pb-24">
          {messages.length === 0 && (
            <div className="text-center pt-10 md:pt-16 flex flex-col items-center">
              <div className="w-14 h-14 rounded-xl bg-hd-panel border border-hd-border flex items-center justify-center mb-5 shadow-2xl">
                <Cpu className="w-7 h-7 text-hd-accent" />
              </div>
              <h1 className="text-2xl font-semibold text-hd-text mb-2 tracking-tight">Enterprise GraphRAG Intelligence</h1>
              <p className="text-hd-muted text-sm max-w-md mx-auto mb-6">
                Hybrid Vector + BM25 search combined with Knowledge Graph traversal and claim-level verification — powered by Free-Tier AI models.
              </p>

              {!hasDocuments && (
                <div className="mb-6 px-4 py-2 rounded-md bg-hd-orange/10 border border-hd-orange/30 text-hd-orange text-xs">
                  Tip: Upload a document or click <strong>"Load Sample Enterprise Docs"</strong> in the sidebar to test immediately.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl text-left">
                {STARTER_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => onSend(prompt)}
                    className="p-3 rounded-lg bg-hd-panel border border-hd-border hover:border-hd-accent text-xs text-hd-text transition-all flex items-start gap-2 group"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-hd-accent shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                    <span className="leading-relaxed">{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id}
              className={cn('flex w-full', msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                onClick={() => msg.role === 'assistant' && onSelectMessage(msg.id)}
                className={cn(
                  'max-w-[92%] md:max-w-[86%] rounded-lg p-5 shadow-lg transition-all',
                  msg.role === 'user'
                    ? 'bg-hd-accent/20 border border-hd-accent/40 text-hd-text'
                    : 'bg-hd-panel border border-hd-border text-hd-text cursor-pointer hover:border-hd-muted',
                  msg.role === 'assistant' && selectedMessageId === msg.id && 'border-l-4 border-l-hd-accent'
                )}
              >
                {msg.role === 'assistant' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-hd-border pb-3 text-hd-muted">
                    <div className="flex items-center gap-2 text-hd-orange font-bold text-[10px] tracking-[1px] uppercase">
                      <Cpu className="w-4 h-4" /> Reasoning Core
                    </div>
                    <div className="flex items-center gap-2">
                      {msg.eval_metrics?.latency_ms && (
                        <span className="text-[9px] font-mono bg-hd-bg border border-hd-border px-2 py-0.5 rounded text-hd-green">
                          {msg.eval_metrics.latency_ms}ms
                        </span>
                      )}
                      {msg.router_decision && (
                        <div className="text-[9px] uppercase tracking-wider font-mono bg-hd-bg border border-hd-border px-2 py-0.5 rounded">
                          Domain: <span className="text-hd-accent">{msg.router_decision}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, msg.id, msg.content)}
                        className="p-1 rounded bg-hd-bg border border-hd-border hover:border-hd-accent text-hd-muted hover:text-hd-text transition-colors"
                        title="Copy answer"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-hd-green" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                )}

                <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-hd-bg prose-pre:border prose-pre:border-hd-border text-hd-text">
                  <Markdown>{msg.content}</Markdown>
                </div>

                {msg.graph_paths && msg.graph_paths.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-hd-border">
                    <div className="text-[10px] uppercase tracking-[1px] text-hd-muted font-bold mb-2.5 flex items-center gap-2">
                      <Network className="w-3 h-3 text-hd-purple" />
                      Knowledge Graph Traversal ({msg.graph_paths.length})
                    </div>
                    <div className="flex flex-col gap-1.5 p-3 bg-hd-bg rounded border border-hd-border font-mono text-[10px]">
                      {msg.graph_paths.map((path, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-hd-text overflow-x-auto hide-scrollbar">
                          <span className="bg-hd-panel px-2 py-0.5 rounded border border-hd-border shrink-0">{path.source}</span>
                          <span className="text-hd-purple px-1 shrink-0">─[ {path.relation} ]→</span>
                          <span className="bg-hd-panel px-2 py-0.5 rounded border border-hd-border shrink-0">{path.target}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {msg.verification && msg.verification.claims && msg.verification.claims.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-hd-border">
                    <div className="flex flex-col gap-3">
                      <div className="p-3 bg-hd-green/5 border border-hd-green/20 rounded flex justify-between items-center">
                        <div className="flex items-center gap-2 text-[11px] font-bold text-hd-green uppercase tracking-wide">
                          {msg.verification.verified ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-yellow-500" />
                          )}
                          <span className={!msg.verification.verified ? 'text-yellow-500' : ''}>Evidence-Based Confidence</span>
                        </div>
                        <span className={`text-lg font-mono ${msg.verification.verified ? 'text-hd-green' : 'text-yellow-500'}`}>
                          {msg.verification.confidence_score}%
                        </span>
                      </div>

                      <div className="p-3 bg-hd-bg border border-hd-border rounded">
                        <div className="text-[10px] uppercase tracking-[1px] text-hd-muted font-bold mb-2.5">Claim-by-Claim Verification</div>
                        <div className="space-y-3">
                          {msg.verification.claims.map((claim, i) => (
                            <div key={i} className="flex flex-col gap-1.5 border-l-2 pl-3 py-1 border-hd-border">
                              <div className="text-[11px] text-hd-text flex items-start gap-2">
                                {claim.verified ? <CheckCircle2 className="w-3.5 h-3.5 text-hd-green mt-0.5 shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 mt-0.5 shrink-0" />}
                                <span>{claim.statement}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                                <span className="text-[9px] font-mono text-hd-muted tracking-wider">CONFIDENCE: {claim.confidence}%</span>
                                {claim.citations?.map((cit, cIdx) => (
                                  <div key={cIdx} className="flex items-center gap-1 text-[9px] font-mono cursor-help bg-hd-panel border border-hd-border px-1.5 py-0.5 rounded" title={cit.context_used}>
                                    <LinkIcon className="w-2.5 h-2.5 text-hd-accent" />
                                    <span className="text-hd-text truncate max-w-[140px]">{cit.source}</span>
                                    {cit.page && <span className="text-hd-muted ml-0.5">p.{cit.page}</span>}
                                    {cit.relevance && <span className="text-hd-blue ml-0.5">[{cit.relevance.toFixed(2)}]</span>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start w-full"
            >
              <div className="bg-hd-panel border border-hd-border rounded-lg shadow-lg p-4 pr-8 flex items-center gap-3">
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hd-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-hd-accent"></span>
                </span>
                <span className="text-hd-muted text-xs font-mono animate-pulse">Matrix orchestrating hybrid vector & graph retrieval...</span>
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} className="h-4" />
        </div>
      </div>

      {/* Bottom Input Bar */}
      <div className="p-4 bg-hd-panel border-t border-hd-border absolute bottom-0 w-full flex justify-center z-10 shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.5)]">
        <form onSubmit={handleSubmit} className="w-full max-w-3xl relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isProcessing}
            placeholder="Ask anything about your uploaded enterprise documents..."
            className="w-full bg-hd-bg border border-hd-border rounded-md pl-4 pr-12 py-3 text-hd-text placeholder:text-hd-muted focus:outline-none focus:ring-1 focus:ring-hd-accent focus:border-hd-accent disabled:opacity-50 transition-all font-mono text-xs"
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-hd-accent hover:bg-hd-blue text-white rounded disabled:opacity-50 transition-colors"
            title="Send query"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

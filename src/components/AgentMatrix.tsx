import React from 'react';
import { AgentLog } from '../types';
import { cn } from '../lib/utils';
import { Activity, Brain, Server, Shield, FileText, Settings, Key } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface Props {
  logs: AgentLog[];
  isProcessing: boolean;
}

const getAgentIcon = (agent: string) => {
  switch (agent.toLowerCase()) {
    case 'planner': return <Settings className="w-4 h-4 text-hd-blue" />;
    case 'retriever': return <Server className="w-4 h-4 text-hd-green" />;
    case 'graph': return <Activity className="w-4 h-4 text-hd-purple" />;
    case 'reasoning': return <Brain className="w-4 h-4 text-hd-orange" />;
    case 'checker': return <Shield className="w-4 h-4 text-red-400" />;
    case 'system': return <Key className="w-4 h-4 text-hd-muted" />;
    default: return <FileText className="w-4 h-4 text-hd-muted" />;
  }
};

export const AgentMatrix: React.FC<Props> = ({ logs, isProcessing }) => {
  return (
    <div className="flex flex-col h-full bg-hd-panel font-mono text-xs w-full">
      <div className="p-4 border-b border-hd-border flex items-center justify-between bg-hd-bg">
        <h2 className="text-hd-text text-[10px] uppercase tracking-[1px] font-bold flex items-center gap-2">
          <Activity className="w-4 h-4 text-hd-accent" />
          Agent Telemetry
        </h2>
        {isProcessing && (
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hd-green opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-hd-green"></span>
          </span>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {logs.map((log) => (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              key={log.id}
              className="border-l-2 border-hd-border pl-3 py-1 relative"
            >
              <div className="flex items-center gap-2 mb-1">
                {getAgentIcon(log.agent)}
                <span className="text-hd-text font-bold text-[11px] uppercase tracking-wider">{log.agent}</span>
                <span className="text-hd-muted text-[10px] ml-auto">
                  {log.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <div className="text-hd-text text-[11px]">
                {log.message}
              </div>
              {log.data && (
                <div className="mt-2 bg-hd-bg rounded border border-hd-border p-2 overflow-x-auto">
                  <pre className="text-[10px] text-hd-muted font-mono">
                    {JSON.stringify(log.data, null, 2)}
                  </pre>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {logs.length === 0 && !isProcessing && (
          <div className="text-hd-muted italic text-[11px] text-center py-8">
            Awaiting system interaction...
          </div>
        )}
      </div>
    </div>
  );
};

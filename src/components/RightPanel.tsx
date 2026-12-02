import React, { useState } from 'react';
import { AgentLog, Message } from '../types';
import { AgentMatrix } from './AgentMatrix';
import { GraphVisualization } from './GraphVisualization';
import { EvaluationPanel } from './EvaluationPanel';
import { Network, Activity, BarChart2 } from 'lucide-react';
import { cn } from '../lib/utils';

type Tab = 'TELEMETRY' | 'GRAPH' | 'EVALUATION';

interface Props {
  logs: AgentLog[];
  isProcessing: boolean;
  currentMessage: Message | null;
}

export const RightPanel: React.FC<Props> = ({ logs, isProcessing, currentMessage }) => {
  const [activeTab, setActiveTab] = useState<Tab>('TELEMETRY');

  return (
    <div className="flex flex-col h-full bg-hd-panel w-full xl:w-[380px] font-mono text-xs z-10 border-l border-hd-border shrink-0">
      <div className="flex bg-hd-bg border-b border-hd-border p-1 gap-1">
        <button
          onClick={() => setActiveTab('TELEMETRY')}
          className={cn('flex-1 py-2 flex justify-center items-center gap-1.5 rounded transition-all', activeTab === 'TELEMETRY' ? 'bg-hd-panel text-hd-text font-bold' : 'text-hd-muted hover:text-hd-text')}
        >
          <Activity className="w-3.5 h-3.5" /> Timeline
        </button>
        <button
          onClick={() => setActiveTab('GRAPH')}
          className={cn('flex-1 py-2 flex justify-center items-center gap-1.5 rounded transition-all', activeTab === 'GRAPH' ? 'bg-hd-panel text-hd-purple font-bold' : 'text-hd-muted hover:text-hd-text')}
        >
          <Network className="w-3.5 h-3.5" /> Graph
        </button>
        <button
          onClick={() => setActiveTab('EVALUATION')}
          className={cn('flex-1 py-2 flex justify-center items-center gap-1.5 rounded transition-all', activeTab === 'EVALUATION' ? 'bg-hd-panel text-hd-orange font-bold' : 'text-hd-muted hover:text-hd-text')}
        >
          <BarChart2 className="w-3.5 h-3.5" /> Eval & Src
        </button>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {activeTab === 'TELEMETRY' && <AgentMatrix logs={logs} isProcessing={isProcessing} />}
        {activeTab === 'GRAPH' && <GraphVisualization data={currentMessage?.graph_data} paths={currentMessage?.graph_paths} />}
        {activeTab === 'EVALUATION' && <EvaluationPanel message={currentMessage} />}
      </div>
    </div>
  );
};

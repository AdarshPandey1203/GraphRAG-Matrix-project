import React, { useMemo, useState } from 'react';
import { GraphData, GraphPath } from '../types';
import { Network } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  data?: GraphData;
  paths?: GraphPath[];
}

export const GraphVisualization: React.FC<Props> = ({ data, paths }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const nodes = data?.nodes || [];
  const edges = data?.edges || [];

  const pathKeys = useMemo(() => {
    const keys = new Set<string>();
    paths?.forEach(p => keys.add(`${p.source}-${p.relation}-${p.target}`));
    return keys;
  }, [paths]);

  if (nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-hd-muted p-6 text-center italic gap-4">
        <Network className="w-8 h-8 opacity-20" />
        <p>No graph data available.<br/>Run a query or select a response to inspect Knowledge Graph paths.</p>
      </div>
    );
  }

  const width = 360;
  const height = 300;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(108, Math.max(75, nodes.length * 14));

  const nodePositions = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, idx) => {
    const angle = (idx / Math.max(1, nodes.length)) * 2 * Math.PI - Math.PI / 2;
    nodePositions.set(n.id, {
      x: centerX + (nodes.length === 1 ? 0 : radius * Math.cos(angle)),
      y: centerY + (nodes.length === 1 ? 0 : radius * Math.sin(angle))
    });
  });

  const filteredPaths = selectedNodeId
    ? paths?.filter(p => p.source === selectedNodeId || p.target === selectedNodeId)
    : paths;

  return (
    <div className="flex flex-col h-full bg-hd-panel w-full relative">
      <div className="p-4 border-b border-hd-border bg-hd-bg flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-wider font-bold text-hd-text flex items-center gap-2">
          <Network className="w-3.5 h-3.5 text-hd-purple" /> Active Graph Traversal ({nodes.length} nodes)
        </div>
        {selectedNodeId && (
          <button
            onClick={() => setSelectedNodeId(null)}
            className="text-[10px] text-hd-accent hover:underline"
          >
            Reset filter
          </button>
        )}
      </div>

      <div className="flex-1 overflow-hidden p-2 flex items-center justify-center">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[320px]">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#8957e5" />
            </marker>
          </defs>

          {edges.map((e, idx) => {
            const source = nodePositions.get(e.source);
            const target = nodePositions.get(e.target);
            const isHighlighted = pathKeys.has(`${e.source}-${e.label}-${e.target}`);
            const isDimmed = selectedNodeId && e.source !== selectedNodeId && e.target !== selectedNodeId;

            if (!source || !target) return null;

            return (
              <g key={idx} opacity={isDimmed ? 0.15 : 1}>
                <line
                  x1={source.x} y1={source.y}
                  x2={target.x} y2={target.y}
                  stroke={isHighlighted ? '#a78bfa' : '#374151'}
                  strokeWidth={isHighlighted ? 1.8 : 1}
                  markerEnd="url(#arrow)"
                />
                <text
                  x={(source.x + target.x) / 2}
                  y={(source.y + target.y) / 2 - 4}
                  fill="#9ca3af"
                  fontSize="7"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {e.label.length > 14 ? e.label.slice(0, 12) + '..' : e.label}
                </text>
              </g>
            );
          })}

          {nodes.map((n, idx) => {
            const pos = nodePositions.get(n.id);
            if (!pos) return null;
            const isSelected = selectedNodeId === n.id;
            const shortLabel = n.label.length > 16 ? n.label.slice(0, 14) + '..' : n.label;
            const initials = n.label.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'EN';

            return (
              <motion.g
                key={n.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedNodeId(isSelected ? null : n.id)}
                className="cursor-pointer"
              >
                <title>{n.label}</title>
                <circle
                  cx={pos.x} cy={pos.y}
                  r={isSelected ? 22 : 19}
                  fill={isSelected ? '#1e1b4b' : '#030712'}
                  stroke={isSelected ? '#6366f1' : '#a78bfa'}
                  strokeWidth={isSelected ? 2.5 : 1.75}
                />
                <text
                  x={pos.x} y={pos.y + 3}
                  fill="#60a5fa"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {initials}
                </text>
                <text
                  x={pos.x} y={pos.y + 31}
                  fill="#e5e7eb"
                  fontSize="8.5"
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {shortLabel}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      <div className="p-4 border-t border-hd-border bg-hd-bg">
        <div className="text-[10px] text-hd-muted uppercase tracking-wider mb-2">
          Traversal Path Details {selectedNodeId ? `(${selectedNodeId})` : ''}
        </div>
        <div className="space-y-1.5 overflow-y-auto max-h-32 hide-scrollbar">
          {filteredPaths?.map((p, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-[9px] flex-wrap">
              <span className="bg-hd-panel border border-hd-border px-1.5 py-0.5 rounded text-hd-text">{p.source}</span>
              <span className="text-hd-purple font-bold">→</span>
              <span className="text-hd-muted">{p.relation}</span>
              <span className="text-hd-purple font-bold">→</span>
              <span className="bg-hd-panel border border-hd-border px-1.5 py-0.5 rounded text-hd-text">{p.target}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

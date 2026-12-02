import React, { useState, useEffect, useRef } from 'react';
import { Layers, File, Upload, Network, Database, Loader2, Trash2, Users, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Document, HealthStatus } from '../types';
import { cn } from '../lib/utils';

interface Props {
  guestName?: string;
  health: HealthStatus | null;
  onRefreshHealth: () => void;
  onSampleLoaded?: () => void;
}

export const Sidebar: React.FC<Props> = ({ guestName, health, onRefreshHealth, onSampleLoaded }) => {
  const [docs, setDocs] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [guests, setGuests] = useState<any[]>([]);
  const [loadingGuests, setLoadingGuests] = useState(Boolean(db));

  const fetchDocs = async () => {
    try {
      const res = await fetch('/api/files');
      const data = await res.json();
      setDocs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch documents', error);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  useEffect(() => {
    if (!db) {
      setLoadingGuests(false);
      return;
    }
    try {
      const q = query(collection(db, 'guests'), orderBy('loginTime', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const guestList: any[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          guestList.push({
            id: doc.id,
            name: data.name,
            loginTime: data.loginTime?.toDate ? data.loginTime.toDate() : data.loginTime
          });
        });
        const uniqueGuests: any[] = [];
        const seenNames = new Set();
        for (const g of guestList) {
          if (g.name && !seenNames.has(g.name.toLowerCase())) {
            seenNames.add(g.name.toLowerCase());
            uniqueGuests.push(g);
          }
        }
        setGuests(uniqueGuests);
        setLoadingGuests(false);
      }, () => setLoadingGuests(false));
      return () => unsubscribe();
    } catch {
      setLoadingGuests(false);
    }
  }, []);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadNotice(null);
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      await fetchDocs();
      onRefreshHealth();
      setUploadNotice({ type: 'ok', text: `Indexed ${files.length} file${files.length > 1 ? 's' : ''}` });
    } catch (error: any) {
      setUploadNotice({ type: 'err', text: error.message || 'Upload failed' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadSample = async () => {
    setIsLoadingSample(true);
    setUploadNotice(null);
    try {
      const res = await fetch('/api/sample-data', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load samples');
      await fetchDocs();
      onRefreshHealth();
      onSampleLoaded?.();
      setUploadNotice({ type: 'ok', text: data.loaded > 0 ? `Loaded ${data.loaded} sample docs` : 'Sample docs already active' });
    } catch (err: any) {
      setUploadNotice({ type: 'err', text: err.message || 'Sample load failed' });
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/files/${id}`, { method: 'DELETE' });
      await fetchDocs();
      onRefreshHealth();
    } catch (error) {
      console.error('Failed to delete document', error);
    }
  };

  const vectorLabel = health?.databases.vector === 'chromadb' ? 'ChromaDB' : 'Hybrid BM25';
  const graphLabel = health?.databases.graph === 'neo4j' ? 'Neo4j Aura' : 'Local Graph';

  return (
    <div className="flex flex-col h-full bg-hd-panel w-72 text-sm z-10 border-r border-hd-border shrink-0">
      <div className="p-4 border-b border-hd-border">
        <h1 className="text-hd-text font-bold flex items-center gap-2 tracking-tighter">
          <Layers className="w-5 h-5 text-hd-accent" />
          MATRIX<span className="text-hd-accent underline">G-RAG</span>
          <span className="ml-auto text-[9px] font-mono bg-hd-accent/15 text-hd-accent px-1.5 py-0.5 rounded">v2.0</span>
        </h1>
        <p className="text-hd-muted text-[10px] mt-1 uppercase tracking-wider truncate">
          {guestName ? `Workspace: ${guestName}` : 'Enterprise Knowledge Matrix'}
        </p>
      </div>

      <div className="p-4 flex-1 overflow-y-auto hide-scrollbar">
        <div className="mb-5">
          <h2 className="text-[10px] uppercase tracking-[1px] text-hd-muted font-semibold mb-2.5 px-1">Live Infrastructure</h2>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center px-2.5 py-1.5 rounded bg-hd-bg border border-hd-border">
              <span className="flex items-center gap-2 text-hd-text text-xs">
                <Database className="w-3.5 h-3.5 text-hd-blue" /> {vectorLabel}
              </span>
              <span className="text-[9px] font-mono text-hd-green flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-hd-green"></span> READY
              </span>
            </div>
            <div className="flex justify-between items-center px-2.5 py-1.5 rounded bg-hd-bg border border-hd-border">
              <span className="flex items-center gap-2 text-hd-text text-xs">
                <Network className="w-3.5 h-3.5 text-hd-purple" /> {graphLabel}
              </span>
              <span className="text-[9px] font-mono text-hd-green flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-hd-green"></span> READY
              </span>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-[10px] uppercase tracking-[1px] text-hd-muted font-semibold mb-2.5 px-1">Knowledge Base</h2>

          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
            }}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={cn(
              'border border-dashed rounded-md p-3 text-center cursor-pointer transition-all mb-2.5',
              isDragging ? 'border-hd-accent bg-hd-accent/10' : 'border-hd-border bg-hd-bg hover:border-hd-muted',
              isUploading && 'opacity-60 cursor-not-allowed'
            )}
          >
            <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-hd-text">
              {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-hd-accent" /> : <Upload className="w-3.5 h-3.5 text-hd-accent" />}
              <span>{isUploading ? 'Ingesting chunks & graph...' : 'Drop files or click to upload'}</span>
            </div>
            <p className="text-[9px] text-hd-muted mt-1">PDF, DOCX, XLSX, PPTX, TXT, MD, CSV, Image</p>
          </div>

          <button
            onClick={handleLoadSample}
            disabled={isLoadingSample || isUploading}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-hd-accent/15 hover:bg-hd-accent/25 border border-hd-accent/30 text-hd-accent rounded transition-colors mb-3 text-[11px] font-medium disabled:opacity-50"
          >
            {isLoadingSample ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            {isLoadingSample ? 'Loading sample docs...' : 'Load Sample Enterprise Docs'}
          </button>

          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={(e) => e.target.files && uploadFiles(e.target.files)}
            className="hidden"
          />

          {uploadNotice && (
            <div className={cn(
              'flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded mb-3 border',
              uploadNotice.type === 'ok'
                ? 'bg-hd-green/10 border-hd-green/30 text-hd-green'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            )}>
              {uploadNotice.type === 'ok' ? <CheckCircle2 className="w-3 h-3 shrink-0" /> : <AlertCircle className="w-3 h-3 shrink-0" />}
              <span className="truncate">{uploadNotice.text}</span>
            </div>
          )}

          <div className="space-y-1 mb-5">
            {docs.length === 0 ? (
              <p className="text-[11px] text-hd-muted px-2 py-2 italic bg-hd-bg/50 rounded border border-hd-border/60">
                No documents indexed yet. Upload files or load samples above.
              </p>
            ) : (
              docs.map(doc => (
                <div key={doc.id} className="flex items-start justify-between gap-2 p-2 rounded hover:bg-hd-bg transition-colors group border border-transparent hover:border-hd-border">
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    <File className="w-3.5 h-3.5 text-hd-blue mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-hd-text text-[11px] font-mono truncate" title={doc.filename}>{doc.filename}</p>
                      <p className="text-hd-muted text-[9px] font-mono mt-0.5">
                        {doc.status} • {Math.max(1, Math.round(doc.size / 1024))} KB
                        {typeof doc.chunksCount === 'number' ? ` • ${doc.chunksCount}c` : ''}
                        {typeof doc.triplesCount === 'number' ? ` • ${doc.triplesCount}g` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-hd-muted hover:text-red-400 rounded transition-all"
                    title="Delete file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <h2 className="text-[10px] uppercase tracking-[1px] text-hd-muted font-semibold mb-2.5 px-1">Index Telemetry</h2>
          <div className="space-y-1 mb-5">
            <div className="flex justify-between items-center px-2.5 py-1.5 rounded bg-hd-bg border border-hd-border">
              <span className="text-hd-text text-xs">Vector Chunks</span>
              <span className="text-hd-blue text-[10px] font-mono">{health?.stats.chunks ?? 0}</span>
            </div>
            <div className="flex justify-between items-center px-2.5 py-1.5 rounded bg-hd-bg border border-hd-border">
              <span className="text-hd-text text-xs">Graph Triples</span>
              <span className="text-hd-purple text-[10px] font-mono">{health?.stats.graphTriples ?? 0}</span>
            </div>
            <div className="flex justify-between items-center px-2.5 py-1.5 rounded bg-hd-bg border border-hd-border">
              <span className="text-hd-text text-xs">Free Models Active</span>
              <span className="text-hd-green text-[10px] font-mono">{health?.activeFreeModels ?? 2} READY</span>
            </div>
          </div>

          {db && (
            <>
              <h2 className="text-[10px] uppercase tracking-[1px] text-hd-muted font-semibold mb-2.5 px-1 flex items-center gap-1.5">
                <Users className="w-3 h-3 text-hd-accent" /> Active Sessions ({guests.length})
              </h2>
              <div className="space-y-1 mb-4 max-h-36 overflow-y-auto pr-1">
                {loadingGuests ? (
                  <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-hd-muted">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Loading...</span>
                  </div>
                ) : guests.length === 0 ? (
                  <p className="text-[11px] text-hd-muted px-2 py-1 italic">No sessions recorded</p>
                ) : (
                  guests.map((g) => (
                    <div key={g.id} className="flex justify-between items-center px-2 py-1.5 rounded bg-hd-bg border border-hd-border">
                      <span className="text-hd-text text-xs truncate max-w-[130px]" title={g.name}>{g.name}</span>
                      <span className="text-hd-muted text-[9px] font-mono shrink-0">
                        {g.loginTime ? new Date(g.loginTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-hd-border text-center bg-hd-panel">
        <p className="text-[10px] text-hd-muted uppercase tracking-widest font-medium">
          Enterprise <span className="text-hd-accent font-semibold">GraphRAG Matrix</span>
        </p>
      </div>
    </div>
  );
};

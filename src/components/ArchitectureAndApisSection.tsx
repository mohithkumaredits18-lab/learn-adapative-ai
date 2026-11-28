import { useEffect, useState } from 'react';
import { Check, Copy, Play, RotateCcw } from 'lucide-react';
import {
  API_ENDPOINTS,
  ARCHITECTURE_NODES,
  COMPARISON_TABLES,
  TRACE_SCENARIOS,
  type ArchitectureNode,
  type ComparisonTableData,
} from '../data/moduleData';

const ARCHITECTURE_EDGES: { from: string; to: string; label?: string }[] = [
  { from: 'react-spa', to: 'cdn-waf' },
  { from: 'cdn-waf', to: 'auth-rbac' },
  { from: 'cdn-waf', to: 'fastapi-learning' },
  { from: 'auth-rbac', to: 'fastapi-learning' },
  { from: 'auth-rbac', to: 'fastapi-analytics' },
  { from: 'fastapi-learning', to: 'bkt-irt-engine' },
  { from: 'fastapi-learning', to: 'redis-broker' },
  { from: 'fastapi-learning', to: 'postgres-primary' },
  { from: 'fastapi-analytics', to: 'redis-broker' },
  { from: 'fastapi-analytics', to: 'postgres-replica' },
  { from: 'fastapi-analytics', to: 'object-storage' },
  { from: 'redis-broker', to: 'ai-content-worker' },
  { from: 'ai-content-worker', to: 'postgres-primary' },
  { from: 'postgres-primary', to: 'postgres-replica' },
];

function getNodeCenter(node: ArchitectureNode) {
  return {
    cx: node.x + node.width / 2,
    cy: node.y + node.height / 2,
  };
}

export function ArchitectureAndApisSection() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('fastapi-learning');
  const [activeTraceId, setActiveTraceId] = useState<string | null>(null);
  const [traceStepIdx, setTraceStepIdx] = useState<number>(0);

  const [selectedApiId, setSelectedApiId] = useState<string>(API_ENDPOINTS[2].id);
  const [copiedApi, setCopiedApi] = useState(false);

  const [activeTableId, setActiveTableId] = useState<ComparisonTableData['id']>('backend');

  const activeTrace = TRACE_SCENARIOS.find((t) => t.id === activeTraceId) ?? null;
  const activeTraceStep = activeTrace ? activeTrace.steps[traceStepIdx] : null;

  useEffect(() => {
    if (!activeTrace) return;
    const step = activeTrace.steps[traceStepIdx];
    if (step) {
      setSelectedNodeId(step.toNode);
    }
    const timer = window.setInterval(() => {
      setTraceStepIdx((prev) => {
        if (prev >= activeTrace.steps.length - 1) {
          return 0;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [activeTrace, traceStepIdx]);

  const selectedNode =
    ARCHITECTURE_NODES.find((n) => n.id === selectedNodeId) ?? ARCHITECTURE_NODES[0];
  const selectedApi =
    API_ENDPOINTS.find((e) => e.id === selectedApiId) ?? API_ENDPOINTS[0];
  const activeTable =
    COMPARISON_TABLES.find((t) => t.id === activeTableId) ?? COMPARISON_TABLES[0];

  function handleStartTrace(scenarioId: string) {
    if (activeTraceId === scenarioId) {
      setActiveTraceId(null);
      setTraceStepIdx(0);
    } else {
      setActiveTraceId(scenarioId);
      setTraceStepIdx(0);
    }
  }

  async function handleCopyApiPayload() {
    try {
      await navigator.clipboard.writeText(
        `${selectedApi.method} ${selectedApi.path}\n\nRequest:\n${selectedApi.requestExample}\n\nResponse:\n${selectedApi.responseExample}`
      );
      setCopiedApi(true);
      window.setTimeout(() => setCopiedApi(false), 1800);
    } catch {
      setCopiedApi(false);
    }
  }

  return (
    <section id="section-4" className="py-16 lg:py-20 border-b border-slate-200 bg-white">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Section 04 · System Architecture Diagram, APIs & Comparison Matrices
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
            04. Example, Comparison Tables & System Architecture
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Explore the five-tier production system architecture below. Click any service node to
            inspect its protocol, scaling mechanics, and security controls, or trigger an end-to-end
            request trace to watch live traffic move across React, FastAPI, Redis, AI/ML engines,
            and PostgreSQL.
          </p>
        </div>

        {/* Interactive System Architecture Diagram */}
        <div className="mt-10 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 lg:p-7">
          {/* Trace Scenario Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                LearnAdapt AI System Architecture Diagram
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Interactive 5-tier topology · Click any node to inspect or run a live request trace
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {TRACE_SCENARIOS.map((trace) => {
                const isRunning = activeTraceId === trace.id;
                return (
                  <button
                    key={trace.id}
                    type="button"
                    onClick={() => handleStartTrace(trace.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isRunning
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    <span>{trace.label.replace(/^Trace \d+: /, '')}</span>
                  </button>
                );
              })}
              {activeTraceId && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTraceId(null);
                    setTraceStepIdx(0);
                  }}
                  aria-label="Stop trace simulation"
                  className="p-1.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Active Trace Banner */}
          {activeTrace && activeTraceStep && (
            <div className="mt-4 px-4 py-3 bg-[#F0F9FF] border border-[#BAE6FD] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#0369A1] font-mono tabular-nums">
                  {activeTrace.label} · Hop {traceStepIdx + 1}/{activeTrace.steps.length}:{' '}
                  {activeTraceStep.label}
                </p>
                <p className="text-xs text-slate-700 mt-0.5">{activeTraceStep.payloadNote}</p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 tabular-nums">
                {activeTrace.latencyBudget}
              </span>
            </div>
          )}

          {/* Diagram Stage (Left 8 cols) + Node Inspector (Right 4 cols) */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-3 sm:p-4 overflow-x-auto">
              <svg
                viewBox="0 0 920 595"
                role="img"
                aria-label="Interactive LearnAdapt AI five-tier system architecture diagram"
                className="w-full min-w-[680px] h-auto select-none"
              >
                <defs>
                  <marker
                    id="arrow-slate"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                  </marker>
                  <marker
                    id="arrow-active"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
                  </marker>
                </defs>

                {/* Subtle Horizontal Tier Bands */}
                <g aria-hidden="true">
                  <rect x="14" y="18" width="892" height="118" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
                  <text x="26" y="34" fontSize="10" fontWeight="600" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
                    TIER 1–2 · CLIENT PORTALS, EDGE WAF & AUTHENTICATION
                  </text>

                  <rect x="14" y="156" width="892" height="126" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
                  <text x="26" y="173" fontSize="10" fontWeight="600" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
                    TIER 3 · STATELESS PYTHON FASTAPI APPLICATION SERVICES
                  </text>

                  <rect x="14" y="302" width="892" height="128" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
                  <text x="26" y="319" fontSize="10" fontWeight="600" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
                    TIER 4 · REAL-TIME PSYCHOMETRICS, REDIS CACHE & ASYNC AI WORKERS
                  </text>

                  <rect x="14" y="450" width="892" height="126" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
                  <text x="26" y="467" fontSize="10" fontWeight="600" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
                    TIER 5 · PERSISTENT RELATIONAL, VECTOR & ENCRYPTED BLOB STORAGE
                  </text>
                </g>

                {/* Connecting Edges */}
                {ARCHITECTURE_EDGES.map((edge) => {
                  const source = ARCHITECTURE_NODES.find((n) => n.id === edge.from);
                  const target = ARCHITECTURE_NODES.find((n) => n.id === edge.to);
                  if (!source || !target) return null;
                  const s = getNodeCenter(source);
                  const t = getNodeCenter(target);

                  const isActiveHop =
                    activeTraceStep &&
                    ((activeTraceStep.fromNode === edge.from &&
                      activeTraceStep.toNode === edge.to) ||
                      (activeTraceStep.fromNode === edge.to &&
                        activeTraceStep.toNode === edge.from));

                  const isConnectedToSelected =
                    !activeTrace &&
                    (selectedNodeId === edge.from || selectedNodeId === edge.to);

                  return (
                    <line
                      key={`${edge.from}-${edge.to}`}
                      x1={s.cx}
                      y1={s.cy}
                      x2={t.cx}
                      y2={t.cy}
                      stroke={
                        isActiveHop
                          ? '#0284C7'
                          : isConnectedToSelected
                          ? '#38BDF8'
                          : '#CBD5E1'
                      }
                      strokeWidth={isActiveHop ? 3 : isConnectedToSelected ? 2 : 1.5}
                      strokeDasharray={isActiveHop ? '6 6' : undefined}
                      className={isActiveHop ? 'animate-dash-flow' : undefined}
                      markerEnd={isActiveHop ? 'url(#arrow-active)' : 'url(#arrow-slate)'}
                    />
                  );
                })}

                {/* Interactive Architecture Nodes */}
                {ARCHITECTURE_NODES.map((node) => {
                  const isSelected = node.id === selectedNodeId;
                  const isInTrace =
                    activeTraceStep &&
                    (activeTraceStep.fromNode === node.id ||
                      activeTraceStep.toNode === node.id);

                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${node.label}`}
                      onClick={() => {
                        setActiveTraceId(null);
                        setSelectedNodeId(node.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveTraceId(null);
                          setSelectedNodeId(node.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <rect
                        x={node.x}
                        y={node.y}
                        width={node.width}
                        height={node.height}
                        rx="9"
                        fill={isSelected ? '#0F172A' : isInTrace ? '#F0F9FF' : '#FFFFFF'}
                        stroke={
                          isSelected
                            ? '#0284C7'
                            : isInTrace
                            ? '#0284C7'
                            : '#CBD5E1'
                        }
                        strokeWidth={isSelected || isInTrace ? 2 : 1.25}
                      />
                      <text
                        x={node.x + 14}
                        y={node.y + 24}
                        fontSize="10"
                        fontWeight="500"
                        fill={isSelected ? '#7DD3FC' : '#0284C7'}
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {node.shortLabel}
                      </text>
                      <text
                        x={node.x + 14}
                        y={node.y + 45}
                        fontSize="13"
                        fontWeight="700"
                        fill={isSelected ? '#FFFFFF' : '#0F172A'}
                        fontFamily="Bricolage Grotesque, sans-serif"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x + 14}
                        y={node.y + 63}
                        fontSize="10"
                        fill={isSelected ? '#CBD5E1' : '#64748B'}
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {node.protocol.length > 34
                          ? `${node.protocol.slice(0, 33)}…`
                          : node.protocol}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right 4 cols: Selected Node Inspector */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="pb-3.5 border-b border-slate-200">
                <p className="text-xs font-medium text-[#0284C7]">
                  {selectedNode.tier} Layer · {selectedNode.protocol}
                </p>
                <h4 className="mt-1 text-lg font-bold text-slate-900">
                  {selectedNode.label}
                </h4>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  {selectedNode.technology}
                </p>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedNode.description}
              </p>

              <div>
                <h5 className="text-xs font-semibold text-slate-900 mb-2">
                  Key Responsibilities
                </h5>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {selectedNode.responsibilities.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                <div>
                  <span className="font-semibold text-slate-900">Scaling Strategy: </span>
                  <span className="text-slate-600">{selectedNode.scalingStrategy}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Security Controls: </span>
                  <span className="text-slate-600">{selectedNode.securityControls}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Basic REST APIs Specification Explorer */}
        <div id="api-spec" className="mt-14 pt-12 border-t border-slate-200">
          <div className="max-w-3xl">
            <h3 className="text-2xl font-bold text-slate-900">
              Core REST API Specifications
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Every endpoint follows versioned REST conventions (<code className="text-xs font-mono text-slate-800">/api/v1/*</code>),
              strict Pydantic v2 validation, role-based access control, and explicit rate-limiting rules.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Endpoint List */}
            <div className="lg:col-span-5 divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
              {API_ENDPOINTS.map((ep) => {
                const isSelected = ep.id === selectedApiId;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => setSelectedApiId(ep.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F0F9FF]' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-xs font-bold tabular-nums w-11 shrink-0 ${
                          ep.method === 'POST'
                            ? 'text-[#0284C7]'
                            : ep.method === 'GET'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="font-mono text-xs font-medium text-slate-900 truncate">
                        {ep.path}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2 pl-[54px]">
                      {ep.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Endpoint Detail Inspector */}
            <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 lg:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-sm font-semibold text-slate-900 break-all">
                    <span className="text-[#0284C7]">{selectedApi.method}</span>
                    <span>{selectedApi.path}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{selectedApi.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyApiPayload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedApi ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied Spec</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Spec</span>
                    </>
                  )}
                </button>
              </div>

              {/* Unboxed metadata row */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Authorized Roles</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">
                    {selectedApi.rbacRoles}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Authentication</span>
                  <span className="font-mono font-medium text-slate-900 mt-0.5 block">
                    {selectedApi.authScheme}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Rate Limit</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums mt-0.5 block">
                    {selectedApi.rateLimit}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#0F172A] rounded-lg border border-slate-800 overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                    Request Payload
                  </div>
                  <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    <code>{selectedApi.requestExample}</code>
                  </pre>
                </div>
                <div className="bg-[#0F172A] rounded-lg border border-slate-800 overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                    Response JSON
                  </div>
                  <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    <code>{selectedApi.responseExample}</code>
                  </pre>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  <strong className="font-semibold text-slate-900">Architecture Note:</strong>{' '}
                  {selectedApi.notes}
                </span>
                <span className="font-mono text-slate-500 shrink-0 tabular-nums">
                  {selectedApi.statusCodes}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Tables & Security / Scalability Matrix */}
        <div className="mt-14 pt-12 border-t border-slate-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                Architectural Comparisons, Security & Scalability Matrices
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                {activeTable.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Comparison matrices"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit"
            >
              {COMPARISON_TABLES.map((table) => {
                const isActive = table.id === activeTableId;
                return (
                  <button
                    key={table.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTableId(table.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {table.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border border-slate-200 rounded-xl overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {activeTable.columns.map((col, idx) => (
                    <th
                      key={col}
                      className={`py-3.5 px-4 text-xs font-semibold tracking-normal ${
                        idx === 1 && (activeTable.id === 'backend' || activeTable.id === 'database')
                          ? 'text-[#0369A1] bg-[#F0F9FF]/70'
                          : 'text-slate-700'
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {activeTable.rows.map((row) => (
                  <tr key={row.criterion} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 align-top">
                      {row.criterion}
                    </td>
                    {row.values.map((val, colIdx) => (
                      <td
                        key={colIdx}
                        className={`py-3.5 px-4 align-top leading-relaxed tabular-nums ${
                          colIdx === 0 &&
                          (activeTable.id === 'backend' || activeTable.id === 'database')
                            ? 'text-slate-900 font-medium bg-[#F0F9FF]/40'
                            : 'text-slate-600'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { TECH_DEEP_DIVES, type TechDeepDive } from '../data/moduleData';

export function TechStackSection() {
  const [activeId, setActiveId] = useState<TechDeepDive['id']>('react');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeTech =
    TECH_DEEP_DIVES.find((item) => item.id === activeId) ?? TECH_DEEP_DIVES[0];

  async function handleCopyCode(tech: TechDeepDive) {
    try {
      await navigator.clipboard.writeText(tech.codeSnippet);
      setCopiedId(tech.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <section id="section-2" className="py-16 lg:py-20 border-b border-slate-200 bg-white">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Section 02 · Detailed Research & Core Technology Study
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
            02. Detailed Research and Technical Explanation
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            An adaptive learning system must balance rich, responsive student interfaces with strict
            relational data integrity and low-latency statistical inference. Below is the technical
            research synthesis across <strong className="font-semibold text-slate-900">React, Python, FastAPI, PostgreSQL</strong>,
            and their end-to-end <strong className="font-semibold text-slate-900">AI/ML integration</strong>.
          </p>
        </div>

        {/* Interactive Technology Selector Bar */}
        <div
          role="tablist"
          aria-label="Core technology research modules"
          className="mt-10 flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-xl w-fit max-w-full overflow-x-auto"
        >
          {TECH_DEEP_DIVES.map((tech) => {
            const isActive = tech.id === activeId;
            return (
              <button
                key={tech.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tech.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tech.name}
              </button>
            );
          })}
        </div>

        {/* Selected Tech Panel */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 columns: Technical Research Prose & Key Concepts */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs font-medium text-[#0284C7]">
                {activeTech.layer}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                {activeTech.name}
              </h3>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {activeTech.summary}
              </p>
            </div>

            {/* Key Architectural Capabilities */}
            <div className="border-t border-slate-200 pt-6">
              <h4 className="text-sm font-semibold text-slate-900 mb-4">
                Core Technical Concepts Researched
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {activeTech.keyConcepts.map((concept) => (
                  <div key={concept.title}>
                    <h5 className="text-sm font-semibold text-slate-900">
                      {concept.title}
                    </h5>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {concept.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Application inside LearnAdapt AI */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between gap-4 mb-3">
                <h4 className="text-sm font-semibold text-slate-900">
                  Role Inside LearnAdapt AI
                </h4>
                <a
                  href={activeTech.docSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{activeTech.docSourceLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 list-disc pl-5">
                {activeTech.learnAdaptUsage.map((point, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right 5 columns: Reference Code Implementation */}
          <div className="lg:col-span-5">
            <div className="bg-[#0F172A] text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-300 truncate">
                  {activeTech.codeTitle}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(activeTech)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === activeTech.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs leading-relaxed font-mono overflow-x-auto text-slate-200">
                <code>{activeTech.codeSnippet}</code>
              </pre>
            </div>

            {/* Concise 4-Layer Integration Summary Strip */}
            <div className="mt-6 pt-5 border-t border-slate-200">
              <h4 className="text-xs font-semibold text-slate-900 mb-3">
                Four-Layer Data Flow Contract
              </h4>
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-500">Frontend → Backend</dt>
                  <dd className="font-mono text-slate-800 text-right">HTTPS JSON + JWT RS256</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-500">Backend → Database</dt>
                  <dd className="font-mono text-slate-800 text-right">asyncpg + PgBouncer + RLS</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-500">Fast-Path AI/ML</dt>
                  <dd className="font-mono text-slate-800 text-right">Inline BKT/IRT (&lt; 2 ms)</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-500">Slow-Path Generative AI</dt>
                  <dd className="font-mono text-slate-800 text-right">Redis + Celery Async Worker</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

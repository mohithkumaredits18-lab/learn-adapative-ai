import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  LIMITATIONS_AND_CHALLENGES,
  REFERENCES_LIST,
  type LimitationItem,
} from '../data/moduleData';

type DomainFilter = 'All' | LimitationItem['domain'];

const DOMAIN_TABS: DomainFilter[] = [
  'All',
  'AI & Pedagogy',
  'Infrastructure',
  'Security & Privacy',
];

export function LimitationsAndReferencesSection() {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('All');

  const visibleLimitations = useMemo(() => {
    if (domainFilter === 'All') return LIMITATIONS_AND_CHALLENGES;
    return LIMITATIONS_AND_CHALLENGES.filter((item) => item.domain === domainFilter);
  }, [domainFilter]);

  return (
    <>
      {/* Section 05: Limitations and Challenges */}
      <section id="section-5" className="py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Section 05 · Engineering Trade-offs & Risk Mitigation
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
                05. Limitations and Challenges
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Deploying AI-driven adaptive learning inside real schools introduces strict
                pedagogical, statistical, privacy, and infrastructure constraints. Addressing these
                risks explicitly at design time prevents classroom failures and compliance blockers.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter limitations by domain"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit shrink-0"
            >
              {DOMAIN_TABS.map((domain) => {
                const active = domain === domainFilter;
                return (
                  <button
                    key={domain}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDomainFilter(domain)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleLimitations.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      {item.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        item.severity === 'High'
                          ? 'font-semibold text-amber-700'
                          : 'font-medium text-slate-600'
                      }
                    >
                      {item.severity} Risk
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {item.challenge}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-sm">
                  <p className="text-slate-600 leading-relaxed">
                    <strong className="font-semibold text-slate-900">Impact:</strong> {item.impact}
                  </p>
                  <p className="text-slate-700 leading-relaxed">
                    <strong className="font-semibold text-[#0369A1]">Mitigation:</strong>{' '}
                    {item.mitigation}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 06: References and Source Links */}
      <section id="section-6" className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Section 06 · Verified Technical Documentation & Academic Sources
            </p>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              06. References and Source Links
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Primary research synthesized from the official React documentation, FastAPI tutorial,
              PostgreSQL manual, security standards, and foundational knowledge-tracing literature.
            </p>
          </div>

          <div className="mt-10 divide-y divide-slate-200 border-t border-b border-slate-200">
            {REFERENCES_LIST.map((ref) => (
              <div
                key={ref.id}
                className="py-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-700 tabular-nums">
                      {ref.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        ref.category === 'Core Listed Resource'
                          ? 'font-semibold text-[#0284C7]'
                          : 'text-slate-600'
                      }
                    >
                      {ref.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ref.organization}</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {ref.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {ref.relevance}
                  </p>
                </div>

                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] hover:text-[#0369A1] hover:underline underline-offset-4 whitespace-nowrap shrink-0 md:mt-2"
                >
                  <span>Open Documentation</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

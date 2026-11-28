import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import {
  STAKEHOLDER_REQUIREMENTS,
  type RequirementType,
  type StakeholderRole,
} from '../data/moduleData';

type RoleFilter = 'all' | StakeholderRole;
type TypeFilter = 'all' | RequirementType;

const ROLE_TABS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All Roles' },
  { id: 'student', label: 'Student' },
  { id: 'teacher', label: 'Teacher' },
  { id: 'administrator', label: 'Administrator' },
];

const TYPE_TABS: { id: TypeFilter; label: string }[] = [
  { id: 'all', label: 'All Types' },
  { id: 'Functional', label: 'Functional' },
  { id: 'Non-Functional', label: 'Non-Functional' },
];

const PERSONA_SUMMARIES = [
  {
    role: 'Student',
    focus: 'Personalized Mastery & Scaffolding',
    summary:
      'Needs rapid diagnostic placement, lessons matched to current mastery level, tiered hints without answer spoilers, transparent skill progress, and smooth performance on school Chromebooks.',
    count: STAKEHOLDER_REQUIREMENTS.filter((r) => r.role === 'student').length,
  },
  {
    role: 'Teacher',
    focus: 'Instructional Control & Cohort Insight',
    summary:
      'Needs curriculum-aligned authoring with mandatory approval over AI drafts, real-time cohort mastery heat-maps, early-warning alerts for struggling learners, and instant override controls.',
    count: STAKEHOLDER_REQUIREMENTS.filter((r) => r.role === 'teacher').length,
  },
  {
    role: 'Administrator',
    focus: 'Multi-Tenant Security & Compliance',
    summary:
      'Needs district SSO/roster sync, strict Role-Based Access Control (RBAC), FERPA/COPPA/GDPR privacy safeguards, AI usage guardrails, immutable audit trails, and 99.9% peak exam uptime.',
    count: STAKEHOLDER_REQUIREMENTS.filter((r) => r.role === 'administrator').length,
  },
];

export function RequirementsSection() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('REQ-STU-01');

  const filteredRequirements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STAKEHOLDER_REQUIREMENTS.filter((req) => {
      if (roleFilter !== 'all' && req.role !== roleFilter) return false;
      if (typeFilter !== 'all' && req.type !== typeFilter) return false;
      if (
        q &&
        !req.title.toLowerCase().includes(q) &&
        !req.description.toLowerCase().includes(q) &&
        !req.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [roleFilter, typeFilter, searchQuery]);

  return (
    <section id="section-1" className="py-16 lg:py-20 border-b border-slate-200">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Chapter heading */}
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500 tracking-normal mb-2">
            Section 01 · Common Document Format · Product Requirements
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
            01. Introduction to the Assigned Topic
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Traditional digital learning platforms deliver identical readings, static problem sequences,
            and uniform pacing to every student—leaving advanced learners unchallenged while struggling
            students fall further behind. <strong className="font-semibold text-slate-900">LearnAdapt AI</strong>{' '}
            addresses this gap by combining psychometric mastery modeling (Bayesian Knowledge Tracing
            and Item Response Theory) with curriculum-grounded adaptive content delivery.
          </p>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            This module defines the end-to-end Product Requirements and Technical Architecture for
            LearnAdapt AI across three institutional personas—Students, Teachers, and Administrators—built
            on a cohesive <strong className="font-semibold text-slate-900">React, Python, FastAPI, and PostgreSQL</strong>{' '}
            technology stack with secure, low-latency AI/ML integration.
          </p>
        </div>

        {/* Three Stakeholder Overview Columns (whitespace + hairline dividers, zero nested cards) */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200">
          {PERSONA_SUMMARIES.map((persona) => (
            <div key={persona.role} className="flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-lg font-semibold text-slate-900">{persona.role}</h3>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {persona.count} requirements
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#0284C7]">{persona.focus}</p>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{persona.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRoleFilter(persona.role.toLowerCase() as StakeholderRole);
                  setExpandedId(null);
                }}
                className="mt-4 self-start text-sm font-medium text-slate-900 hover:text-[#0284C7] underline underline-offset-4 decoration-slate-300 hover:decoration-[#0284C7] transition-colors cursor-pointer"
              >
                Filter {persona.role.toLowerCase()} requirements
              </button>
            </div>
          ))}
        </div>

        {/* Interactive Stakeholder Requirements Register */}
        <div className="mt-14 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">
                Stakeholder Requirements Matrix
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Inspect functional and non-functional requirements, priority tiers, mapped architecture layers, and acceptance criteria.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Role Filter Segmented Control */}
              <div
                role="tablist"
                aria-label="Filter requirements by stakeholder role"
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
              >
                {ROLE_TABS.map((tab) => {
                  const active = roleFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setRoleFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Type Filter Segmented Control */}
              <div
                role="tablist"
                aria-label="Filter requirements by type"
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
              >
                {TYPE_TABS.map((tab) => {
                  const active = typeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTypeFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Search Bar & Count */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, keyword, or capability..."
                aria-label="Search requirements"
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284C7] transition-colors"
              />
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 font-mono tabular-nums">
              <span>
                Showing {filteredRequirements.length} of {STAKEHOLDER_REQUIREMENTS.length} specifications
              </span>
              {(roleFilter !== 'all' || typeFilter !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setRoleFilter('all');
                    setTypeFilter('all');
                    setSearchQuery('');
                  }}
                  className="font-sans font-medium text-[#0284C7] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Requirements Accordion List */}
          <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
            {filteredRequirements.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No requirements match the current filter combination.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRoleFilter('all');
                    setTypeFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-[#0284C7] transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredRequirements.map((req) => {
                const isExpanded = expandedId === req.id;
                const roleLabel = req.role.charAt(0).toUpperCase() + req.role.slice(1);
                return (
                  <div key={req.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : req.id)}
                      aria-expanded={isExpanded}
                      className="w-full text-left flex items-start justify-between gap-4 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] rounded"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                          <span className="font-mono font-medium text-slate-700 tabular-nums">
                            {req.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">{roleLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{req.type}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              req.priority === 'P0 Critical'
                                ? 'font-semibold text-[#0369A1]'
                                : 'text-slate-600'
                            }
                          >
                            {req.priority}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-base font-semibold text-slate-900 group-hover:text-[#0284C7] transition-colors">
                          {req.title}
                        </h4>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed max-w-4xl">
                          {req.description}
                        </p>
                      </div>
                      <span className="mt-1 p-1.5 text-slate-400 group-hover:text-slate-700 shrink-0">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                          <p className="text-xs font-semibold text-slate-900 mb-2">
                            Verifiable Acceptance Criteria
                          </p>
                          <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                            {req.acceptanceCriteria.map((criterion, idx) => (
                              <li key={idx} className="leading-relaxed">
                                {criterion}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900 mb-2">
                            Mapped System Layers
                          </p>
                          <p className="text-sm font-mono text-slate-700 leading-relaxed">
                            {req.systemLayers.join('  /  ')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

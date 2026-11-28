import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Header } from './components/Header';
import { RequirementsSection } from './components/RequirementsSection';
import { TechStackSection } from './components/TechStackSection';
import { WorkflowsAndSimulatorSection } from './components/WorkflowsAndSimulatorSection';
import { BktRlIntegrationSection } from './components/BktRlIntegrationSection';
import { ArchitectureAndApisSection } from './components/ArchitectureAndApisSection';
import { LimitationsAndReferencesSection } from './components/LimitationsAndReferencesSection';
import { ExportModal } from './components/ExportModal';
import { DOCUMENT_CHAPTERS } from './data/moduleData';

export default function App() {
  const [exportOpen, setExportOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header onOpenExport={() => setExportOpen(true)} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 lg:py-16 border-b border-slate-200 bg-white">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left 6 cols: Editorial Title & Scope */}
              <div className="lg:col-span-6 flex flex-col justify-between py-1">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Adaptive Learning Content · Product Requirements &amp; Technical Architecture
                  </p>
                  <h1 className="mt-3 text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-[1.08] max-w-xl">
                    LearnAdapt AI Technical Specification
                  </h1>
                  <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                    A complete engineering and product blueprint covering student, teacher, and
                    administrator requirements, operational workflows, full-stack research across{' '}
                    <span className="font-semibold text-slate-900">
                      React, Python, FastAPI, and PostgreSQL
                    </span>
                    , AI/ML mastery integration, REST APIs, security, and institutional scalability.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#bkt-rl-integration"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                  >
                    <span>Explore BKT ↔ RL Interface</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#section-4"
                    className="text-sm font-semibold text-slate-800 hover:text-[#0284C7] underline underline-offset-4 decoration-slate-300 hover:decoration-[#0284C7] transition-colors whitespace-nowrap shrink-0"
                  >
                    Inspect System Architecture
                  </a>
                </div>
              </div>

              {/* Right 6 cols: Bespoke Architectural Blueprint Illustration */}
              <div className="lg:col-span-6">
                <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
                  {!heroImgError ? (
                    <img
                      src="/src/assets/images/hero_architecture_blueprint_1795847826559.jpg"
                      alt="Isometric layered technical architecture illustration depicting frontend interface, API gateway, application services, relational database cylinders, and adaptive computation nodes"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                      <p className="font-display text-lg font-bold text-slate-800">
                        Five-Tier Adaptive Learning Architecture
                      </p>
                      <p className="mt-2 text-sm text-slate-500 max-w-sm">
                        React SPA · Edge WAF · Python FastAPI · BKT/IRT &amp; AI Workers · PostgreSQL + pgvector
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-Width 6-Chapter Common Document Format Navigator Strip */}
            <nav
              aria-label="Document chapters"
              className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {DOCUMENT_CHAPTERS.map((chapter) => (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  className="group p-3.5 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-[#0284C7] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums block">
                    Chapter {chapter.number}
                  </span>
                  <span className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-[#0284C7] transition-colors block leading-snug">
                    {chapter.short}
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Chapter 01: Introduction & Stakeholder Requirements */}
        <RequirementsSection />

        {/* Chapter 02: Detailed Research & Technical Explanation */}
        <TechStackSection />

        {/* Chapter 03: How It Will Be Used in LearnAdapt AI (Workflows + BKT Sandbox) */}
        <WorkflowsAndSimulatorSection />

        {/* BKT ↔ RL Interface Specification & Live Handoff Workbench */}
        <BktRlIntegrationSection />

        {/* Chapter 04: Example, Comparison Tables, APIs & Interactive System Architecture */}
        <ArchitectureAndApisSection />

        {/* Chapters 05 & 06: Limitations, Challenges & Verified References */}
        <LimitationsAndReferencesSection />
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-10 no-print">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-slate-900">
              LearnAdapt AI — Adaptive Learning Content
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Product Requirements &amp; Technical Architecture Specification · React · Python · FastAPI · PostgreSQL
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#top" className="hover:text-slate-900 transition-colors">
              Back to Top
            </a>
            <a href="#section-4" className="hover:text-slate-900 transition-colors">
              Architecture Diagram
            </a>
            <a href="#section-6" className="hover:text-slate-900 transition-colors">
              References
            </a>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="text-[#0284C7] hover:text-[#0369A1] font-semibold cursor-pointer"
            >
              Export Markdown / PDF
            </button>
          </div>
        </div>
      </footer>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}

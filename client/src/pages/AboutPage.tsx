import { useEvent } from '../context/EventContext';

export function AboutPage() {
  const { config } = useEvent();

  return (
    <div className="w-full">
      {/* Dark Editorial Intro */}
      <section className="border-b border-white/10 bg-[#171717] py-20 text-[#F5F3EC]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
            ZERO-ONE // BEYOND THE BINARY.
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-6xl">
            Where engineering discipline meets artificial intelligence.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-[#A6ABB1] sm:text-lg">
            Hosted by the Department of{' '}
            <span className="text-[#F5F3EC]">
              {config?.departmentName ||
                'Computer Science and Engineering (Artificial Intelligence & Machine Learning)'}
            </span>{' '}
            at <span className="text-[#F5F3EC]">Kuppam Engineering College</span>, AK BLOCK, Kuppam, Andhra Pradesh.
          </p>
        </div>
      </section>

      {/* Warm White Institutional & Departmental Split */}
      <section className="border-b border-[#171717]/10 bg-[#F5F3EC] py-20 text-[#171717]">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 md:grid-cols-2">
          <div className="border-t border-[#171717]/15 pt-6">
            <div className="font-mono-tech text-[11px] font-medium uppercase tracking-widest text-[#596BFF]">
              01 / Institution
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold">
              Kuppam Engineering College
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#292D32]/80">
              Located in Kuppam, Andhra Pradesh, Kuppam Engineering College fosters engineering rigor, applied research, and industry-ready technical leadership across emerging technology domains.
            </p>
          </div>

          <div className="border-t border-[#171717]/15 pt-6">
            <div className="font-mono-tech text-[11px] font-medium uppercase tracking-widest text-[#596BFF]">
              02 / Department
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold">
              Department of CSE (AI &amp; ML)
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#292D32]/80">
              The Department of Computer Science and Engineering (Artificial Intelligence &amp; Machine Learning) trains engineers to build intelligent systems spanning deep learning, LLMs, computer vision, and ethical AI.
            </p>
          </div>

          <div className="border-t border-[#171717]/15 pt-6">
            <div className="font-mono-tech text-[11px] font-medium uppercase tracking-widest text-[#596BFF]">
              03 / Vision &amp; Mission
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold">
              From Research to Production
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#292D32]/80">
              To establish a premier national-level innovation forum where student engineers transform ambitious research ideas into deployable AI and software products.
            </p>
          </div>

          <div className="border-t border-[#171717]/15 pt-6">
            <div className="font-mono-tech text-[11px] font-medium uppercase tracking-widest text-[#596BFF]">
              04 / Objectives
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold">
              Core Hackathon Mandate
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-sm text-[#292D32]/80">
              <li>Solve high-impact societal and industrial problem statements.</li>
              <li>Foster interdisciplinary collaboration across institutions nationwide.</li>
              <li>Provide direct mentorship from industry engineers and faculty experts.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Hairline-Divided 5 Key Event Benefits */}
      <section className="bg-[#171717] py-20 text-[#F5F3EC]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
            Why Participate
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
            Five Key Event Benefits
          </h2>
          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {[
              { title: '1-on-1 Mentorship', desc: 'Guidance from AI/ML faculty and industry practitioners.' },
              { title: 'National Network', desc: 'Collaborate with top student builders across institutions.' },
              { title: 'Applied AI Build', desc: 'Ship real, verifiable prototypes within the build window.' },
              { title: 'Awards & Prizes', desc: 'Cash prizes, special innovation awards, and verified certificates.' },
              { title: 'AK BLOCK Arena', desc: 'High-energy on-campus hackathon labs at Kuppam Engineering College.' },
            ].map((b, idx) => (
              <div key={b.title} className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-baseline">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono-tech text-xs text-[#FFF21A]">0{idx + 1}</span>
                  <span className="font-display text-lg font-medium text-[#F5F3EC]">{b.title}</span>
                </div>
                <span className="text-sm text-[#A6ABB1]">{b.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

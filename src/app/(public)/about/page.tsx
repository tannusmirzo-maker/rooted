import type { Metadata } from "next";
import { siteContent } from "@/content/siteContent";

export const metadata: Metadata = { title: "About" };

const { about } = siteContent;

export default function AboutPage() {
  return (
    <div className="wrap page">
      <header className="max-w-3xl">
        <h1 className="title">{about.pageTitle}</h1>
        <p className="mt-5 text-xl leading-relaxed">{about.intro}</p>
        {about.isSample && (
          <p className="mt-6 rounded-xl bg-warn-soft px-4 py-3 text-[15px] text-warn">{about.sampleNote}</p>
        )}
      </header>

      <section className="mt-16 md:mt-20">
        <h2 className="heading">{about.goalsTitle}</h2>
        <dl className="mt-6 border-t border-line">
          {about.goals.map((goal) => (
            <div key={goal.title} className="grid gap-1 border-b border-line py-5 md:grid-cols-[2fr_3fr] md:gap-8">
              <dt className="text-lg font-semibold">{goal.title}</dt>
              <dd className="text-muted">{goal.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 md:mt-20">
        <h2 className="heading">{about.projectsTitle}</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {about.projects.map((project) => (
            <li key={project.title} className="flex flex-col rounded-3xl bg-surface p-6">
              <span className="text-sm text-muted">
                {project.period}, {project.location}
              </span>
              <span className="mt-6 text-3xl font-semibold text-forest" style={{ letterSpacing: "-0.03em" }}>
                {project.result}
              </span>
              <h3 className="mt-3 text-lg">{project.title}</h3>
              <p className="mt-1 text-muted">{project.notes}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 rounded-3xl bg-lawn p-6 text-forest-dark sm:p-10 md:mt-20">
        <h2 className="heading text-forest-dark">{about.plansTitle}</h2>
        <ul className="mt-5 grid gap-x-10 gap-y-3 text-lg md:grid-cols-2">
          {about.plans.map((plan) => (
            <li key={plan}>{plan}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

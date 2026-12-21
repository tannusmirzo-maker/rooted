import Link from "next/link";
import { Calendar, Compass, Info, MapPin, Target } from "lucide-motion";
import { siteContent } from "@/content/siteContent";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Editable Draft Content
        </span>
        <h1 className="mt-4 text-4xl font-extrabold text-forest sm:text-5xl">
          {siteContent.about.pageTitle}
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-ink leading-relaxed">
          {siteContent.about.intro}
        </p>
        <div className="mt-4 rounded-xl border border-terracotta/40 bg-[#f7e6de] px-4 py-3 text-sm text-terracotta-dark">
          <strong>Template note:</strong> {siteContent.about.disclaimer}
        </div>
      </header>

      {/* Goals */}
      <section>
        <h2 className="flex items-center gap-2 text-3xl font-bold text-forest">
          <Target className="h-7 w-7 text-terracotta" aria-hidden="true" />
          {siteContent.about.missionTitle}
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {siteContent.about.goals.map((goal) => (
            <div key={goal.title} className="paper-card p-6">
              <h3 className="text-xl font-bold text-forest">{goal.title}</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                {goal.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Plans for the future */}
      <section className="paper-card bg-mint/55 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-3xl font-bold text-forest">
          <Compass className="h-7 w-7 text-teal-dark" aria-hidden="true" />
          {siteContent.about.futurePlansTitle}
        </h2>
        <ul className="mt-5 space-y-3">
          {siteContent.about.futurePlans.map((plan, idx) => (
            <li key={idx} className="flex items-start gap-3 text-base text-ink">
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream">
                {idx + 1}
              </span>
              <span>{plan}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Past projects */}
      <section>
        <h2 className="flex items-center gap-2 text-3xl font-bold text-forest">
          <Calendar className="h-7 w-7 text-terracotta" aria-hidden="true" />
          {siteContent.about.pastProjectsTitle}
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {siteContent.about.pastProjects.map((project) => (
            <article key={project.title} className="paper-card flex flex-col p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                {project.period}
              </span>
              <h3 className="mt-2 text-xl font-bold text-forest">
                {project.title}
              </h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-teal-dark">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {project.location}
              </p>
              <p className="mt-2 rounded-lg bg-sand/70 px-3 py-1.5 text-sm font-bold text-forest">
                {project.treesPlanted}
              </p>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                {project.notes}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted italic">
          {siteContent.about.noteOnData}
        </p>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/map" className="btn-primary">
          Explore the live tree map
        </Link>
        <Link href="/volunteer" className="btn-secondary">
          Join our next planting day
        </Link>
      </div>
    </div>
  );
}

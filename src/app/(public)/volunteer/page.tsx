import { siteContent } from "@/content/siteContent";
import { VolunteerForm } from "@/components/VolunteerForm";

export default function VolunteerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <header>
        <h1 className="text-4xl font-extrabold text-forest">
          {siteContent.volunteer.pageTitle}
        </h1>
        <p className="mt-3 text-base text-muted leading-relaxed">
          {siteContent.volunteer.intro}
        </p>
      </header>

      <VolunteerForm />
    </div>
  );
}

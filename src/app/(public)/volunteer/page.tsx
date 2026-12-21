import type { Metadata } from "next";
import { siteContent } from "@/content/siteContent";
import { VolunteerForm } from "@/components/VolunteerForm";

export const metadata: Metadata = { title: "Volunteer" };

export default function VolunteerPage() {
  return (
    <div className="wrap page grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
      <header className="lg:sticky lg:top-36 lg:self-start">
        <h1 className="title">{siteContent.volunteer.pageTitle}</h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{siteContent.volunteer.intro}</p>
      </header>
      <VolunteerForm />
    </div>
  );
}

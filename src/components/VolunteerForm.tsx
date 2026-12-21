"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, HeartHandshake, Shield } from "lucide-motion";
import { siteContent } from "@/content/siteContent";

export function VolunteerForm() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [ageGroup, setAgeGroup] = useState<string>(siteContent.volunteer.ageGroups[1]);
  const [district, setDistrict] = useState<string>(siteContent.volunteer.districts[2]);
  const [availability, setAvailability] = useState<string>(
    siteContent.volunteer.availabilityOptions[0]
  );
  const [motivation, setMotivation] = useState("");
  const [experience, setExperience] = useState("");
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!consent) {
      setError("Please check the consent box so our team knows we can contact you.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          ageGroup,
          district,
          availability,
          motivation,
          experience,
          consent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong. Please check your answers.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Could not send your form right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="paper-card p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint text-forest">
          <CircleCheck className="h-9 w-9" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-3xl font-bold text-forest">
          {siteContent.volunteer.thankYouTitle}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-base text-muted leading-relaxed">
          {siteContent.volunteer.thankYouBody}
        </p>
        <button
          type="button"
          className="btn-secondary mt-6"
          onClick={() => {
            setSubmitted(false);
            setFullName("");
            setPhone("");
            setEmail("");
            setMotivation("");
            setExperience("");
            setConsent(false);
          }}
        >
          Submit another application
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="paper-card p-6 sm:p-8 space-y-5" noValidate>
      <div className="flex items-start gap-3 rounded-xl border border-teal/30 bg-mint p-4 text-sm text-forest">
        <Shield className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>{siteContent.volunteer.privacyNote}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-terracotta bg-[#f7e6de] px-4 py-3 text-sm font-bold text-terracotta-dark"
        >
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="vol-name" className="field-label">
            Full name *
          </label>
          <input
            id="vol-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Dilnoza Karimova"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="vol-phone" className="field-label">
            Phone number *
          </label>
          <input
            id="vol-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998 90 123 45 67"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="vol-email" className="field-label">
            Email address *
          </label>
          <input
            id="vol-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="vol-age" className="field-label">
            Age group *
          </label>
          <select
            id="vol-age"
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value)}
            className="field-input"
          >
            {siteContent.volunteer.ageGroups.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="vol-district" className="field-label">
            District *
          </label>
          <select
            id="vol-district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="field-input"
          >
            {siteContent.volunteer.districts.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="vol-availability" className="field-label">
            Availability *
          </label>
          <select
            id="vol-availability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="field-input"
          >
            {siteContent.volunteer.availabilityOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="vol-motivation" className="field-label">
            Why do you want to work with us? *
          </label>
          <textarea
            id="vol-motivation"
            rows={4}
            required
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            placeholder="Tell us what makes urban trees or environmental work important to you."
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="vol-experience" className="field-label">
            Previous experience <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="vol-experience"
            rows={2}
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="Any eco-club projects, gardening, mapping, or photography experience — beginners are completely welcome!"
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-sand-dark bg-cream/60 p-4 text-sm text-ink">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-5 w-5 rounded border-forest accent-forest"
            />
            <span>
              I agree that team <strong>Frozen Horse House</strong> may store this application
              and contact me about Rooted tree-planting and care activities. I understand my
              contact details stay private to project admins. *
            </span>
          </label>
        </div>
      </div>

      <button data-motion-icon-group type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        <HeartHandshake className="h-5 w-5" aria-hidden="true" />
        {submitting ? "Sending application…" : "Send Volunteer Application"}
      </button>
    </form>
  );
}

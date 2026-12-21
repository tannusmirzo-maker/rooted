"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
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
      setError("Tick the box so we know we can contact you.");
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
        setError(json.error ?? "Something went wrong, please check your answers.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("We couldn't send your form just now, please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl bg-lawn p-8 text-forest-dark sm:p-10" role="status">
        <h2 className="heading text-forest-dark">{siteContent.volunteer.thankYouTitle}</h2>
        <p className="mt-3 max-w-md text-lg">{siteContent.volunteer.thankYouBody}</p>
        <Link href="/map" className="btn-primary mt-6">
          See the trees
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl bg-surface p-5 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="vol-name" className="field-label">
            Full name
          </label>
          <input
            id="vol-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="vol-phone" className="field-label">
            Phone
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
            Email
          </label>
          <input
            id="vol-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="vol-age" className="field-label">
            Age group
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
            District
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
            When are you free?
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
            Why do you want to join?
          </label>
          <textarea
            id="vol-motivation"
            rows={4}
            required
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="vol-experience" className="field-label">
            Relevant experience <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="vol-experience"
            rows={2}
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 text-[15px]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-forest accent-forest"
            />
            <span>
              Frozen Horse House may keep these details and contact me about planting and tree care.{" "}
              {siteContent.volunteer.privacyNote}
            </span>
          </label>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-alert-soft px-4 py-3 text-[15px] font-medium text-alert-dark"
        >
          {error}
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        {submitting ? "Sending…" : "Send"}
      </button>
    </form>
  );
}

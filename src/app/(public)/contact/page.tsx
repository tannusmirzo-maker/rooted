import { Clock, Mail, MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-motion";
import { siteContent } from "@/content/siteContent";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold text-forest">
          {siteContent.contact.pageTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted leading-relaxed">
          {siteContent.contact.intro}
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="paper-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-forest">Email</h2>
          <p className="mt-1 text-lg font-bold text-terracotta">
            {siteContent.contact.email}
          </p>
          <p className="mt-2 text-xs text-muted">
            Placeholder — edit <code>src/content/siteContent.ts</code> to add your real team email.
          </p>
        </div>

        <div className="paper-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
            <Phone className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-forest">Phone</h2>
          <p className="mt-1 text-lg font-bold text-terracotta">
            {siteContent.contact.phone}
          </p>
          <p className="mt-2 text-xs text-muted">
            Placeholder — replace with a team coordinator phone number if you wish.
          </p>
        </div>

        <div className="paper-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-forest">Social Media</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-ink">
            <li>
              <strong>Telegram:</strong>{" "}
              <span className="font-bold text-terracotta">{siteContent.contact.telegram}</span>
            </li>
            <li>
              <strong>Instagram:</strong>{" "}
              <span className="font-bold text-terracotta">{siteContent.contact.instagram}</span>
            </li>
          </ul>
        </div>

        <div className="paper-card p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-forest">Field Site</h2>
          <p className="mt-2 text-sm text-ink">{siteContent.contact.address}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {siteContent.contact.officeHours}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-teal/35 bg-mint p-6 flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold text-forest">Spotted a tree in danger?</h2>
          <p className="mt-1 text-sm text-ink leading-relaxed">
            {siteContent.contact.safetyTip}
          </p>
        </div>
      </div>
    </div>
  );
}

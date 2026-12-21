import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@/content/siteContent";

export const metadata: Metadata = { title: "Contact" };

const contact: Record<keyof typeof siteContent.contact, string> = siteContent.contact;

const CHANNELS = [
  { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^+\d]/g, "")}` },
  { label: "Telegram", value: contact.telegram && `@${contact.telegram}`, href: `https://t.me/${contact.telegram}` },
  {
    label: "Instagram",
    value: contact.instagram && `@${contact.instagram}`,
    href: `https://www.instagram.com/${contact.instagram}`,
  },
];

export default function ContactPage() {
  return (
    <div className="wrap page grid gap-12 md:grid-cols-[3fr_2fr] md:gap-16">
      <div>
        <h1 className="title">{contact.pageTitle}</h1>
        <dl className="mt-8 border-t border-line">
          {CHANNELS.map(({ label, value, href }) => (
            <div key={label} className="flex items-baseline justify-between gap-6 border-b border-line py-4 text-lg">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 break-words text-right">
                {value ? (
                  <a href={href} className="link">
                    {value}
                  </a>
                ) : (
                  <span className="text-muted">Not added yet</span>
                )}
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-6 border-b border-line py-4 text-lg">
            <dt className="text-muted">Where we work</dt>
            <dd className="max-w-xs text-right">{contact.site}</dd>
          </div>
        </dl>
      </div>

      <aside className="self-start rounded-3xl bg-lawn p-6 text-forest-dark sm:p-8 md:mt-24">
        <h2 className="text-2xl text-forest-dark">{contact.reportTitle}</h2>
        <p className="mt-2">{contact.reportText}</p>
        <Link href="/map" className="btn-primary mt-6">
          Find the tree
        </Link>
      </aside>
    </div>
  );
}

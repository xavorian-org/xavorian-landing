import Link from 'next/link';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'For property agents',
  description: 'Contact Xavorian to ask about onboarding and current listing requirements.',
  path: '/agents',
});

const steps = [["Tell us about your business", "Include your name, brokerage if applicable, the areas you cover, and the types of properties you list."], ["Prepare accurate listing details", "Have the asking price, fees, current photos, availability, and authority to list on hand. Disclose the stated title type if known. We do not certify title."], ["Confirm the next step", "Contact the Xavorian team for onboarding. Xavorian does not collect, hold, or transfer property payments or offer escrow."]];

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
      <h1 className="font-serif text-5xl tracking-tight">For property agents</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">Contact Xavorian to ask about onboarding and current listing requirements.</p>
      <ol className="mt-12 grid gap-5 sm:grid-cols-2">
        {steps.map(([heading, body], i) => (
          <li key={heading} className="rounded-xl border border-border p-6">
            <span className="text-sm font-semibold text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
            <h2 className="mt-2 text-lg font-semibold">{heading}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
      <Link href="/contact" className="mt-10 inline-flex rounded-lg bg-[#141414] px-6 py-3 text-sm font-semibold text-white">Contact Xavorian</Link>
    </main>
  );
}

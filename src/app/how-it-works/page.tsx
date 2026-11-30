import Link from 'next/link';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { MARKETPLACE_URL } from '@/data/site';

export const metadata: Metadata = pageMetadata({
  title: 'How Xavorian works',
  description: 'Find a property, check the details independently, and make an informed decision.',
  path: '/how-it-works',
});

const steps = [["Search and compare", "Browse homes, rentals, land, and commercial listings. Compare asking prices and confirm what the advertised price includes."], ["Contact the lister", "Confirm the address and availability, ask about additional fees, and arrange an inspection."], ["Check the title independently", "A displayed title type is a seller disclosure, not legal verification. Ask an independent property lawyer to review the original documents and check the relevant land registry."], ["Verify the recipient before paying", "Xavorian does not collect, hold, or transfer property payments or offer escrow. Independently confirm who is entitled to receive any payment."]];

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
      <h1 className="font-serif text-5xl tracking-tight">How Xavorian works</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">Find a property, check the details independently, and make an informed decision.</p>
      <ol className="mt-12 grid gap-5 sm:grid-cols-2">
        {steps.map(([heading, body], i) => (
          <li key={heading} className="rounded-xl border border-border p-6">
            <span className="text-sm font-semibold text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
            <h2 className="mt-2 text-lg font-semibold">{heading}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
      <Link href={MARKETPLACE_URL} className="mt-10 inline-flex rounded-lg bg-[#141414] px-6 py-3 text-sm font-semibold text-white">Browse properties</Link>
    </main>
  );
}

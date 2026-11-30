export interface FaqEntry {
  q: string;
  a: string;
}

export const FAQS: readonly FaqEntry[] = [
  {
    q: 'What is Xavorian?',
    a: 'Browse houses, apartments, and land for sale or rent in Nigeria. Compare asking prices and contact listers on Xavorian.',
  },
  {
    q: 'Does Xavorian certify property titles?',
    a: 'No. Title details are seller disclosures. Verify original title documents independently with a Nigerian property lawyer and the relevant land registry.',
  },
  {
    q: 'How do I arrange an inspection?',
    a: 'Contact the lister and confirm the address and viewing details before visiting.',
  },
  {
    q: 'Does Xavorian collect or hold property payments?',
    a: 'No. Xavorian does not collect, hold, or transfer property payments and does not offer escrow. Confirm the recipient independently before paying.',
  },
  {
    q: 'Is it free to browse?',
    a: 'Yes. Buyers and tenants can browse listings for free. Ask the lister to confirm the total price and any fees.',
  },
  {
    q: 'Can I browse from outside Nigeria?',
    a: 'Yes. For an independent inspection, consider working with a trusted local representative and a qualified property lawyer.',
  },
  {
    q: 'How can I contact Xavorian?',
    a: 'Email info@xavorian.com or call or WhatsApp +234 902 094 3827.',
  },
  {
    q: 'Does a badge guarantee a property has no legal disputes?',
    a: 'No. An account or listing badge is not a title guarantee. Check the property and its documents independently.',
  },
];

export const FAQ_ITEMS = FAQS.map((item) => ({
  '@type': 'Question' as const,
  name: item.q,
  acceptedAnswer: {
    '@type': 'Answer' as const,
    text: item.a,
  },
}));

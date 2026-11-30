import type { Metadata } from 'next';
import { Hero } from '@/components/landing/Hero';
import { FeaturedListings } from '@/components/landing/FeaturedListings';
import { FEATURED_PROPERTIES } from '@/data/featuredListings';
import { Locations } from '@/components/landing/Locations';
import { FaqTeaser } from '@/components/landing/FaqTeaser';
import { FAQ_ITEMS } from '@/data/faqItems';
import { FinalCta } from '@/components/landing/FinalCta';
import {
  BASE_URL,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  LAST_UPDATED_ISO,
  SCHEMA_IDS,
  SITE_NAME,
  JsonLdGraph,
  founderSchema,
  organizationSchema,
  webSiteSchema,
  webApplicationSchema,
  buildWebPageSchema,
  buildRealEstateListingItemList,
  buildFaqSchema,
  buildBreadcrumbSchema,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: {
    absolute: 'Properties for Sale & Rent in Nigeria | Xavorian',
  },
  description:
    'Browse houses, apartments, and land for sale or rent in Nigeria. Compare asking prices and contact listers on Xavorian.',
  keywords: [
    'Properties for Sale & Rent in Nigeria',
    'houses for sale in Lagos',
    'houses for sale in Abuja',
    'apartments for rent in Nigeria',
    'land for sale in Nigeria with C of O',
    'buy property in Nigeria from diaspora',
    'Xavorian Nigeria',
    'Xavorian Technology Company',
  ],
  alternates: {
    canonical: BASE_URL,
    types: {
      'application/atom+xml': '/feed.xml',
    },
  },
  openGraph: {
    title: 'Properties for Sale & Rent in Nigeria | Xavorian',
    description:
      'Browse houses, apartments, and land for sale or rent in Nigeria. Compare asking prices and contact listers on Xavorian.',
    url: BASE_URL,
    siteName: SITE_NAME,
    locale: 'en_NG',
    type: 'website',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: DEFAULT_OG_IMAGE_WIDTH,
        height: DEFAULT_OG_IMAGE_HEIGHT,
        alt: 'Properties for Sale & Rent in Nigeria | Xavorian',
        type: DEFAULT_OG_IMAGE_TYPE,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@xavorianxyz',
    creator: '@xavorianxyz',
    title: 'Properties for Sale & Rent in Nigeria | Xavorian',
    description:
      'Browse houses, apartments, and land for sale or rent in Nigeria. Compare asking prices and contact listers on Xavorian.',
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const webPageSchema = buildWebPageSchema({
  url: BASE_URL,
  id: SCHEMA_IDS.webpage,
  name: 'Properties for Sale & Rent in Nigeria | Xavorian',
  description:
    'Browse houses, apartments, and land for sale or rent in Nigeria. Compare asking prices and contact listers on Xavorian.',
  datePublished: '2025-06-01',
  dateModified: LAST_UPDATED_ISO,
  speakableSelectors: ['.aeo-summary', '.aeo-passage'],
  breadcrumbId: SCHEMA_IDS.breadcrumb,
  mainEntityId: SCHEMA_IDS.featuredListings,
});

const breadcrumbSchema = buildBreadcrumbSchema([
  {
    name: 'Home',
    item: BASE_URL,
  },
]);

const faqSchema = buildFaqSchema(FAQ_ITEMS);

export default function LandingPage() {
  const featuredListingsSchema = buildRealEstateListingItemList(FEATURED_PROPERTIES);

  return (
    <>
      <JsonLdGraph
        nodes={[
          organizationSchema,
          founderSchema,
          webSiteSchema,
          webPageSchema,
          webApplicationSchema,
          featuredListingsSchema,
          faqSchema,
          breadcrumbSchema,
        ]}
      />
      <Hero />
      <FeaturedListings />
      <Locations />
      <FaqTeaser />
      <FinalCta />
    </>
  );
}

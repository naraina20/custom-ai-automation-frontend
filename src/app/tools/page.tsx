import type { Metadata } from 'next';
import React from 'react';
import { fetchMarketplaceToolsServer, getServerSiteUrl } from '@/lib/server-tools';
import { ToolsDashboardClient } from '@/components/tools/ToolsDashboardClient';
import { ToolCardServer } from '@/components/tools/ToolCardServer';
import { COMPANY_NAME } from '@/config/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'AI Tools Marketplace & Agent Workflows',
  description: `Explore, deploy, and execute schema-driven autonomous AI tools, webhook integrations, and Google Workspace automations on ${COMPANY_NAME}.`,
  alternates: {
    canonical: '/tools',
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

interface ToolsDashboardPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function ToolsDashboardPage({ searchParams }: ToolsDashboardPageProps) {
  const resolvedParams = await searchParams;
  const initialQuery = (resolvedParams?.q || '').trim();
  const [initialMarketplaceTools, siteUrl] = await Promise.all([
    fetchMarketplaceToolsServer(initialQuery || undefined),
    getServerSiteUrl(),
  ]);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${COMPANY_NAME} AI Tools Marketplace`,
    url: `${siteUrl}/tools`,
    description: `Browse public autonomous AI tools and workflows available on ${COMPANY_NAME}.`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: initialMarketplaceTools.length,
      itemListElement: initialMarketplaceTools.slice(0, 50).map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/tools/${tool.slug}`,
        name: tool.title,
      })),
    },
  };

  const ssrMarketplaceGrid =
    initialMarketplaceTools.length > 0
      ? initialMarketplaceTools.map((tool) => (
          <ToolCardServer key={tool.id} tool={tool} />
        ))
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ToolsDashboardClient
        initialMarketplaceTools={initialMarketplaceTools}
        initialQuery={initialQuery}
        ssrMarketplaceGrid={ssrMarketplaceGrid}
      />
    </>
  );
}

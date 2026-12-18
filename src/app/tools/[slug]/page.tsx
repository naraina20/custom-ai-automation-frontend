import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { ToolDetailClient } from '@/components/tools/ToolDetailClient';
import { fetchToolBySlugServer, getServerSiteUrl } from '@/lib/server-tools';
import { COMPANY_NAME } from '@/config/site';
import {
  Wrench,
  Globe,
  Lock,
  Layers,
  KeyRound,
  GitBranch,
  CheckCircle2,
  FileText,
  ChevronRight,
  Calendar,
  ArrowLeft,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface ToolDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ToolDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = await fetchToolBySlugServer(slug);

  if (!tool) {
    return {
      title: 'Tool Not Found',
      robots: { index: false, follow: false },
    };
  }

  const rawDesc = (tool.description || '').trim();
  const shortDesc =
    rawDesc.length > 155
      ? `${rawDesc.slice(0, 152)}...`
      : rawDesc || `Deploy and execute ${tool.title} on ${COMPANY_NAME}.`;

  return {
    title: tool.title,
    description: shortDesc,
    alternates: {
      canonical: `/tools/${tool.slug}`,
    },
    openGraph: {
      title: `${tool.title} | ${COMPANY_NAME}`,
      description: shortDesc,
      url: `/tools/${tool.slug}`,
      siteName: COMPANY_NAME,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${tool.title} | ${COMPANY_NAME}`,
      description: shortDesc,
    },
    robots: tool.is_public
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
  };
}

function parseTaskPoints(tasks?: string): string[] {
  if (!tasks) return [];
  return tasks
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*•]\s*/, '').replace(/^\d+[\.\)]\s*/, '').trim())
    .filter(Boolean);
}

export default async function ToolDetailPage({ params }: ToolDetailPageProps) {
  const { slug } = await params;
  const tool = await fetchToolBySlugServer(slug);

  if (!tool) {
    notFound();
  }

  const siteUrl = await getServerSiteUrl();
  const canonicalUrl = `${siteUrl}/tools/${tool.slug}`;

  const schemaProperties = Object.entries(tool.form_schema?.properties || {});
  const requiredKeys = tool.form_schema?.required || [];
  const taskPoints = parseTaskPoints(tool.tasks);

  const isOnlyGmail =
    tool.oauth_provider === 'google' &&
    (!tool.google_products ||
      tool.google_products.length === 0 ||
      (tool.google_products.length === 1 && tool.google_products[0].toLowerCase() === 'gmail')) &&
    !!tool.add_gmail_oauth_flag;

  const showOAuthBadge = tool.requires_oauth && tool.oauth_provider !== 'none' && !isOnlyGmail;

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'AI Tools',
            item: `${siteUrl}/tools`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: tool.title,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        name: tool.title,
        url: canonicalUrl,
        description: tool.description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web / Cloud',
        datePublished: tool.created_at,
        dateModified: tool.updated_at || tool.created_at,
        provider: {
          '@type': 'Organization',
          name: COMPANY_NAME,
          url: siteUrl,
        },
      },
    ],
  };

  return (
    <AppShell>
      {/* Structured Data JSON-LD for Google Search */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
        {/* SSR Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4 flex-wrap">
          <ol className="flex items-center gap-1.5 text-xs text-slate-400 flex-wrap">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            </li>
            <li>
              <Link href="/tools" className="hover:text-white transition-colors">
                AI Tools
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            </li>
            <li className="text-slate-200 font-medium truncate max-w-[260px]" aria-current="page">
              {tool.title}
            </li>
          </ol>

          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Tools</span>
          </Link>
        </nav>

        {/* SSR Tool Header Card */}
        <header className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 md:p-7 backdrop-blur-xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white break-words">
                  {tool.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono text-indigo-300/90 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                    {tool.slug}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Added {new Date(tool.created_at).toLocaleDateString()}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${
                  tool.is_public
                    ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {tool.is_public ? (
                  <>
                    <Globe className="w-3.5 h-3.5" />
                    <span>Public Marketplace</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Private Tool</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* SSR Capability Badges */}
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-200 border border-slate-700/60">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {schemaProperties.length} {schemaProperties.length === 1 ? 'Input Parameter' : 'Input Parameters'}
              </span>
            </span>

            {showOAuthBadge && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/25 capitalize">
                <KeyRound className="w-3.5 h-3.5 text-purple-400" />
                <span>{tool.oauth_provider} OAuth</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
              <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
              <span>Webhook Ingest Ready</span>
            </span>

            {tool.google_products &&
              tool.google_products.map((prod) => (
                <span
                  key={prod}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 capitalize"
                >
                  {prod}
                </span>
              ))}
          </div>
        </header>

        {/* SSR Tool Description & Execution Plan Points */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Description Card */}
          <section
            aria-labelledby="tool-description-heading"
            className="lg:col-span-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 space-y-3"
          >
            <h2
              id="tool-description-heading"
              className="text-xs font-mono text-indigo-400 uppercase tracking-wider flex items-center gap-2 font-semibold"
            >
              <FileText className="w-4 h-4" />
              <span>Tool Description</span>
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {tool.description || 'No description provided for this AI tool.'}
            </p>
          </section>

          {/* Execution Plan Points Card */}
          <section
            aria-labelledby="tool-plan-heading"
            className="lg:col-span-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 space-y-3"
          >
            <h2
              id="tool-plan-heading"
              className="text-xs font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-2 font-semibold"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Execution Plan Points {taskPoints.length > 0 ? `(${taskPoints.length} steps)` : ''}
              </span>
            </h2>

            {taskPoints.length > 0 ? (
              <ol className="space-y-2.5">
                {taskPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-200">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center text-[11px] font-mono font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-400">
                Autonomous execution tasks are orchestrated directly from the tool specification.
              </p>
            )}
          </section>
        </div>

        {/* SSR Input Parameters Schema Overview */}
        {schemaProperties.length > 0 && (
          <section
            aria-labelledby="tool-inputs-heading"
            className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2
                id="tool-inputs-heading"
                className="text-xs font-mono text-slate-300 uppercase tracking-wider flex items-center gap-2 font-semibold"
              >
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Input Parameters Schema</span>
              </h2>
              <span className="text-xs text-slate-400">
                {schemaProperties.length} configured {schemaProperties.length === 1 ? 'field' : 'fields'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {schemaProperties.map(([key, prop]) => {
                const isRequired = requiredKeys.includes(key);
                return (
                  <div
                    key={key}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {prop.title || key}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {prop.type || 'string'}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            isRequired
                              ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                              : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
                          }`}
                        >
                          {isRequired ? 'Required' : 'Optional'}
                        </span>
                      </div>
                    </div>
                    {prop.description && (
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {prop.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Client Interactive Deployment Instances + Modals */}
        <ToolDetailClient tool={tool} />
      </div>
    </AppShell>
  );
}

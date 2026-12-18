import { auth } from '@clerk/nextjs/server';
import { CustomTool } from './types';
import { APP_URL } from '@/config/site';

const BACKEND_BASE_URL = (process.env.BACKEND_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const CANONICAL_SITE_URL = 'https://customaitools.bodhixtech.in';

/**
 * Resolves the canonical public site origin on the server.
 */
export async function getServerSiteUrl(): Promise<string> {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured && !configured.includes('localhost') && !configured.includes('api.')) {
    return configured;
  }
  return (APP_URL && !APP_URL.includes('localhost') ? APP_URL : CANONICAL_SITE_URL).replace(/\/+$/, '');
}

/**
 * Fetches all public marketplace tools directly from the Django backend for SSR & sitemap.
 */
export async function fetchMarketplaceToolsServer(query?: string): Promise<CustomTool[]> {
  try {
    const qs = query ? `?q=${encodeURIComponent(query)}` : '';
    const res = await fetch(`${BACKEND_BASE_URL}/api/tools/marketplace/${qs}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * Fetches a single tool by slug on the server for SSR.
 * Sends Clerk auth headers if a signed-in user requests their private tool.
 */
export async function fetchToolBySlugServer(slug: string): Promise<CustomTool | null> {
  try {
    const reqHeaders: Record<string, string> = {
      Accept: 'application/json',
    };

    try {
      const authObj = await auth();
      if (authObj?.userId) {
        reqHeaders['X-User-Id'] = authObj.userId;
        const token = await authObj.getToken();
        if (token) {
          reqHeaders['Authorization'] = `Bearer ${token}`;
        }
      }
    } catch {
      // Unauthenticated / crawler request
    }

    const res = await fetch(`${BACKEND_BASE_URL}/api/tools/detail/${encodeURIComponent(slug)}/`, {
      headers: reqHeaders,
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as CustomTool;
  } catch {
    return null;
  }
}

import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';

export const metadata: Metadata = {
  title: 'OAuth & Webhook Recovery',
  robots: { index: false, follow: false },
};

export default async function OAuthReauthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  return <>{children}</>;
}

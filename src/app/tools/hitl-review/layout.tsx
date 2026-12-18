import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';

export const metadata: Metadata = {
  title: 'Human-in-the-Loop Review',
  robots: { index: false, follow: false },
};

export default async function HITLReviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  return <>{children}</>;
}

import type { Metadata } from 'next';
import { COMPANY_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: 'AI Tools Platform & Agent Gateway',
  description: `Build, govern, and deploy autonomous custom AI tools and agent workflows with schema generation and webhook ingestion on ${COMPANY_NAME}.`,
  alternates: {
    canonical: '/tools',
  },
};

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import { auth } from '@clerk/nextjs/server';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';
import { ParticlesBackground } from '@/components/ui/ParticlesBackground';
import { NotificationProvider } from '@/lib/NotificationContext';
import { GoogleAuthProvider } from '@/components/providers/GoogleAuthProvider';
import { AuthSessionGuard } from '@/components/providers/AuthSessionGuard';
import { Toaster } from 'sonner';
import { COMPANY_NAME, APP_TITLE, APP_DESCRIPTION } from '@/config/site';
import { clerkDarkAppearance } from '@/lib/clerkAppearance';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://customaitools.bodhixtech.in'),
  title: {
    default: APP_TITLE,
    template: `%s | ${COMPANY_NAME}`,
  },
  description: APP_DESCRIPTION,
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon' },
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  openGraph: {
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    siteName: COMPANY_NAME,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: APP_TITLE,
    description: APP_DESCRIPTION,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let hasServerAuthHint = false;
  try {
    const authObj = await auth();
    if (authObj?.userId) {
      hasServerAuthHint = true;
    } else {
      const cookieStore = await cookies();
      const allCookies = cookieStore.getAll();
      hasServerAuthHint = allCookies.some(
        (c) =>
          (c.name.startsWith('__session') && Boolean(c.value)) ||
          (c.name.startsWith('__client_uat') && Boolean(c.value) && c.value !== '0')
      );
    }
  } catch {
    hasServerAuthHint = false;
  }

  return (
    <ClerkProvider appearance={clerkDarkAppearance}>
      <html lang="en" className={`dark ${inter.variable}`}>
        <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
          <ParticlesBackground />
          <AuthSessionGuard hasServerAuthHint={hasServerAuthHint}>
            <NotificationProvider>
              <GoogleAuthProvider>
                <div className="relative z-10 min-h-screen flex flex-col">
                  {children}
                </div>
                <Toaster
                  position="bottom-right"
                  theme="dark"
                  toastOptions={{
                    unstyled: true,
                    className: 'flex justify-end w-full',
                  }}
                />
              </GoogleAuthProvider>
            </NotificationProvider>
          </AuthSessionGuard>
        </body>
      </html>
    </ClerkProvider>
  );
}

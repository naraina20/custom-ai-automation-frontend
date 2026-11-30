import type { Metadata } from 'next';
import { SignIn } from '@clerk/nextjs';
import { COMPANY_NAME } from '@/config/site';
import { clerkDarkAppearance } from '@/lib/clerkAppearance';

export const metadata: Metadata = {
  title: `Sign In | ${COMPANY_NAME}`,
  description: `Sign in to access your ${COMPANY_NAME} autonomous AI tools platform and statutory tax intelligence assistant.`,
};

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 p-1 mb-3 shadow-lg shadow-indigo-500/10">
            <img
              src="/bodhixtech_logo.png"
              alt={COMPANY_NAME}
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome to {COMPANY_NAME}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Sign in to access your tools and AI assistant
          </p>
        </div>
        <div className="flex justify-center">
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            appearance={clerkDarkAppearance}
          />
        </div>
      </div>
    </div>
  );
}

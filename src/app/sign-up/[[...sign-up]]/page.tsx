import type { Metadata } from 'next';
import { SignUp } from '@clerk/nextjs';
import { COMPANY_NAME } from '@/config/site';
import { clerkDarkAppearance } from '@/lib/clerkAppearance';

export const metadata: Metadata = {
  title: `Get Started | ${COMPANY_NAME}`,
  description: `Create an account on ${COMPANY_NAME} to engineer AI tools, deploy autonomous webhook pipelines, and access Indian GST tax intelligence.`,
};

export default function SignUpPage() {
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
            Get Started with {COMPANY_NAME}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Build tools, run autonomous workflows, and access tax intelligence
          </p>
        </div>
        <div className="flex justify-center">
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            appearance={clerkDarkAppearance}
          />
        </div>
      </div>
    </div>
  );
}

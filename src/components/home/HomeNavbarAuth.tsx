'use client';

import React from 'react';
import Link from 'next/link';
import { useUser, UserButton } from '@clerk/nextjs';
import { ArrowRight, Wrench } from 'lucide-react';

export function HomeNavbarAuth() {
  const { isSignedIn } = useUser();

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white border border-indigo-400/25 text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Wrench className="w-3.5 h-3.5 shrink-0" />
          <span>Explore AI Tools</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </Link>
        <UserButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <Link
        href="/tools"
        className="hidden sm:inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white border border-indigo-400/25 text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] whitespace-nowrap shrink-0"
      >
        <Wrench className="w-3.5 h-3.5 shrink-0" />
        <span>Explore AI Tools</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
      </Link>
      <Link
        href="/sign-in"
        className="py-1.5 px-3.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors whitespace-nowrap"
      >
        Log In
      </Link>
      <Link
        href="/sign-up"
        className="py-1.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700/70 transition-all hover:scale-[1.02] whitespace-nowrap"
      >
        Get Started
      </Link>
    </div>
  );
}

/**
 * Custom dark appearance configuration for Clerk authentication components.
 * Matches BodhixTech's glassmorphic dark palette (--bg-base: #07090e, --bg-surface: #0e131f).
 */
export const clerkDarkAppearance = {
  variables: {
    colorPrimary: '#6366f1',
    colorBackground: '#0e131f',
    colorInputBackground: '#141c2e',
    colorInputText: '#f8fafc',
    colorText: '#f8fafc',
    colorTextSecondary: '#94a3b8',
    colorTextOnPrimaryBackground: '#ffffff',
    colorNeutral: '#f8fafc',
    colorShimmer: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '0.75rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'w-full shadow-2xl shadow-indigo-950/40 rounded-2xl',
    card: 'bg-[#0e131f]/95 border border-white/10 shadow-2xl backdrop-blur-xl rounded-2xl p-6 sm:p-8 w-full',
    headerTitle: 'text-white text-xl font-bold tracking-tight',
    headerSubtitle: 'text-slate-400 text-sm mt-1',
    socialButtonsBlockButton:
      'bg-[#141c2e] hover:bg-[#1a233a] border border-white/10 text-white font-medium transition-all rounded-xl py-2.5 hover:border-indigo-500/40 hover:shadow-md hover:shadow-indigo-500/10',
    socialButtonsBlockButtonText: 'text-white font-medium text-sm',
    socialButtonsProviderIcon: 'w-5 h-5',
    dividerRow: 'my-4',
    dividerLine: 'bg-white/10',
    dividerText: 'text-slate-400 text-xs uppercase tracking-wider font-medium px-3',
    formFieldLabel: 'text-slate-300 font-medium text-xs mb-1.5',
    formFieldInput:
      'bg-[#141c2e] border border-white/10 text-white placeholder-slate-500 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 py-2.5 px-3.5 transition-all text-sm',
    formButtonPrimary:
      'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold shadow-lg shadow-indigo-500/25 py-2.5 rounded-xl transition-all text-sm hover:scale-[1.01] active:scale-[0.99]',
    footer: 'mt-5 pt-3 border-t border-white/5',
    footerAction: 'text-slate-400 text-sm flex items-center justify-center gap-1.5',
    footerActionText: 'text-slate-400 text-sm',
    footerActionLink: 'text-indigo-400 hover:text-indigo-300 font-medium transition-colors hover:underline',
    formFieldInputShowPasswordButton: 'text-slate-400 hover:text-slate-200 focus:text-indigo-400',
    identityPreviewText: 'text-white text-sm font-medium',
    identityPreviewEditButton: 'text-indigo-400 hover:text-indigo-300',
    formFieldSuccessText: 'text-emerald-400 text-xs mt-1',
    formFieldErrorText: 'text-rose-400 text-xs mt-1 font-medium',
    alert: 'bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl p-3 mb-4',
    alertText: 'text-rose-300 text-sm font-medium',
    userButtonPopoverCard: 'bg-[#0e131f]/95 border border-white/10 shadow-2xl backdrop-blur-xl rounded-2xl',
    userButtonPopoverActionButton: 'text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl',
    userButtonPopoverActionButtonText: 'text-slate-300 hover:text-white text-sm',
    userButtonPopoverActionButtonIcon: 'text-slate-400',
    userButtonPopoverFooter: 'border-t border-white/10',
    userPreviewMainIdentifier: 'text-white font-semibold',
    userPreviewSecondaryIdentifier: 'text-slate-400 text-xs',
  },
};


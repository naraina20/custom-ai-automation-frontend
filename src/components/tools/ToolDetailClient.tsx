'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useAuthSession } from '@/components/providers/AuthSessionGuard';
import { apiClient } from '@/lib/api-client';
import { CustomTool, UserToolDeployment } from '@/lib/types';
import { ToolDeployModal } from '@/components/tools/ToolDeployModal';
import { ToolExecuteModal } from '@/components/tools/ToolExecuteModal';
import { EditToolModal } from '@/components/tools/EditToolModal';
import { LoginRequiredModal } from '@/components/auth/LoginRequiredModal';
import { appToast } from '@/lib/toast';
import {
  Play,
  Share2,
  Edit2,
  ShieldAlert,
  ShieldCheck,
  Mail,
  Bell,
  HardDrive,
  GitBranch,
  Copy,
  Check,
  LogIn,
  Loader2,
  Layers,
  Calendar,
  Sparkles,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';

interface ToolDetailClientProps {
  tool: CustomTool;
}

const INTERNAL_CONFIG_KEYS = new Set([
  'requires_hitl',
  'notify_on_completion',
  'file_products',
  'google_file_id',
  'google_file_name',
  'google_file_mime',
  'google_file_url',
  'file_access_choice',
]);

function formatEmailServiceLabel(service?: string, googleEmail?: string): string {
  if (service === 'gmail') return googleEmail ? `Gmail OAuth (${googleEmail})` : 'Gmail OAuth';
  if (service === 'app_password') return googleEmail ? `SMTP App Password (${googleEmail})` : 'SMTP App Password';
  return 'Platform Email';
}

function formatConfigDisplayValue(val: any): string {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'boolean') return val ? 'Enabled' : 'Disabled';
  if (Array.isArray(val)) {
    const names = val.map((item) => (typeof item === 'object' && item?.name ? item.name : String(item)));
    return names.join(', ');
  }
  if (typeof val === 'object') {
    if (val.name) return String(val.name);
    if (val.file_path) return String(val.file_path);
    return JSON.stringify(val);
  }
  const str = String(val);
  if (str.startsWith('data:')) return 'Attached file';
  return str;
}

export function ToolDetailClient({ tool: initialTool }: ToolDetailClientProps) {
  const router = useRouter();
  const { user, isLoaded: isUserLoaded, isSignedIn } = useUser();
  const { isAuthReady } = useAuthSession();

  const [tool, setTool] = useState<CustomTool>(initialTool);
  const [deployments, setDeployments] = useState<UserToolDeployment[]>([]);
  const [isLoadingDeployments, setIsLoadingDeployments] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Modals state (kept on tool details page)
  const [isDeployOpen, setIsDeployOpen] = useState(false);
  const [isExecuteOpen, setIsExecuteOpen] = useState(false);
  const [executeDeploymentId, setExecuteDeploymentId] = useState<number | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loginPromptAction, setLoginPromptAction] = useState<'deploy' | 'execute' | null>(null);

  // Keep synced with SSR prop refresh
  useEffect(() => {
    setTool(initialTool);
  }, [initialTool]);

  const fetchDeployments = useCallback(async () => {
    if (!isAuthReady || !isUserLoaded) return;
    if (!isSignedIn || !user?.id) {
      setDeployments([]);
      setIsLoadingDeployments(false);
      return;
    }

    setIsLoadingDeployments(true);
    try {
      const deps = await apiClient.getUserDeployments(user.id, tool.id);
      setDeployments(deps);
    } catch (err) {
      console.warn('Failed to load tool deployments:', err);
    } finally {
      setIsLoadingDeployments(false);
    }
  }, [isAuthReady, isUserLoaded, isSignedIn, user?.id, tool.id]);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  const handleOpenDeploy = () => {
    if (!isAuthReady || !isUserLoaded) return;
    if (!isSignedIn) {
      setLoginPromptAction('deploy');
      return;
    }
    setIsDeployOpen(true);
  };

  const handleOpenExecute = (deploymentId?: number) => {
    if (!isAuthReady || !isUserLoaded) return;
    if (!isSignedIn) {
      setLoginPromptAction('execute');
      return;
    }
    setExecuteDeploymentId(deploymentId ?? null);
    setIsExecuteOpen(true);
  };

  const handleCopyWebhook = (dep: UserToolDeployment) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = dep.user_webhook_secret
      ? `${origin}/api/proxy/webhooks/${dep.user_webhook_secret}/`
      : dep.webhook_url || '';
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedId(dep.id);
    appToast.info('Webhook URL Copied', {
      description: 'Instance inbound webhook URL copied to clipboard.',
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const isAuthor = Boolean(isSignedIn && user?.id && tool.author_id === user.id);
  const schemaProperties = tool.form_schema?.properties || {};
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <>
      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => handleOpenExecute()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 border border-indigo-400/20 transition-all active:scale-[0.98]"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Execute Tool</span>
        </button>

        <button
          type="button"
          onClick={handleOpenDeploy}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700/70 transition-all active:scale-[0.98]"
        >
          <Share2 className="w-4 h-4 text-indigo-400" />
          <span>{deployments.length > 0 ? 'Deploy Another Instance' : 'Deploy Tool'}</span>
        </button>

        {isAuthor && (
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700/70 transition-all"
          >
            <Edit2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Edit Tool</span>
          </button>
        )}

        {isUserLoaded && !isSignedIn && (
          <Link
            href={`/sign-in?redirect_url=${encodeURIComponent(`/tools/${tool.slug}`)}`}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Log in to Deploy &amp; Run</span>
          </Link>
        )}
      </div>

      {/* Deployment Instances Section */}
      <section aria-labelledby="deployments-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 id="deployments-heading" className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>Your Deployment Instances</span>
              {isSignedIn && deployments.length > 0 && (
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {deployments.length}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Configured personal instances with dedicated webhook endpoints and runtime settings.
            </p>
          </div>

          {isSignedIn && deployments.length > 0 && (
            <button
              type="button"
              onClick={handleOpenDeploy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors self-start sm:self-auto"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Instance</span>
            </button>
          )}
        </div>

        {!isAuthReady || !isUserLoaded ? (
          <div className="p-8 rounded-2xl border border-slate-800/80 bg-slate-900/40 flex items-center justify-center gap-3 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span>Checking authentication state...</span>
          </div>
        ) : !isSignedIn ? (
          <div className="p-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">Sign in to manage &amp; execute instances</h3>
              <p className="text-xs text-slate-400 max-w-xl">
                Create a personal deployment of <strong>{tool.title}</strong> to receive your isolated inbound webhook URL, connect Google Drive or email channels, and run workflows.
              </p>
            </div>
            <Link
              href={`/sign-in?redirect_url=${encodeURIComponent(`/tools/${tool.slug}`)}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log In to Continue</span>
            </Link>
          </div>
        ) : isLoadingDeployments ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-48 rounded-2xl border border-slate-800/70 bg-slate-900/40 p-5 animate-pulse space-y-3"
              >
                <div className="h-4 bg-slate-800 rounded w-1/3" />
                <div className="h-3 bg-slate-800 rounded w-2/3" />
                <div className="h-16 bg-slate-800/60 rounded-xl" />
              </div>
            ))}
          </div>
        ) : deployments.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/25 text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400 mx-auto">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">No Deployed Instances Yet</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                Deploy an instance of this tool to configure default parameters, permissions, and get your dedicated webhook URL.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenDeploy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Deploy Personal Instance</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {deployments.map((dep, index) => {
              const cfg = dep.config_data || {};
              const connectedAsset = dep.shared_assets?.[0];
              const connectedFileName = connectedAsset?.asset_name || null;

              const visibleParams = Object.entries(cfg)
                .filter(([key, val]) => {
                  if (INTERNAL_CONFIG_KEYS.has(key)) return false;
                  const formatted = formatConfigDisplayValue(val);
                  return formatted !== '';
                })
                .map(([key, val]) => ({
                  key,
                  label: schemaProperties[key]?.title || key.replace(/_/g, ' '),
                  value: formatConfigDisplayValue(val),
                }));

              const webhookUrl = dep.user_webhook_secret
                ? `${origin}/api/proxy/webhooks/${dep.user_webhook_secret}/`
                : dep.webhook_url || '';

              return (
                <div
                  key={dep.id}
                  className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur-xl flex flex-col justify-between gap-4 hover:border-indigo-500/35 transition-colors"
                >
                  <div className="space-y-4">
                    {/* Instance Top Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white">
                            Instance #{index + 1}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                              dep.is_active
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{dep.is_active ? 'Active' : 'Inactive'}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          <span>
                            Deployed {new Date(dep.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenExecute(dep.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-[0.98] shrink-0"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Execute</span>
                      </button>
                    </div>

                    {/* Key Instance Details Badges */}
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg border ${
                          dep.requires_hitl
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700/60'
                        }`}
                      >
                        {dep.requires_hitl ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                        <span>{dep.requires_hitl ? 'HITL Approval Required' : 'Auto-Execute'}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/60">
                        <Mail className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="truncate max-w-[220px]">
                          {formatEmailServiceLabel(dep.email_service, dep.google_email)}
                        </span>
                      </span>

                      {dep.notify_on_completion && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/25">
                          <Bell className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Completion Email On</span>
                        </span>
                      )}

                      {connectedFileName && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                          <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="truncate max-w-[200px]" title={connectedFileName}>
                            {connectedFileName}
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Saved Config Parameters (Only Non-Internal Fields) */}
                    {visibleParams.length > 0 && (
                      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                          Saved Parameters
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {visibleParams.map((param) => (
                            <div key={param.key} className="text-xs min-w-0">
                              <span className="text-slate-400 block text-[11px] capitalize truncate">
                                {param.label}
                              </span>
                              <span className="text-slate-100 font-medium block truncate" title={param.value}>
                                {param.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Inbound Webhook URL */}
                  {webhookUrl && (
                    <div className="pt-3 border-t border-slate-800/70 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400 uppercase tracking-wider">
                        <span className="flex items-center gap-1.5">
                          <GitBranch className="w-3 h-3" />
                          <span>Inbound Webhook URL</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-slate-800">
                        <code className="text-[11px] font-mono text-cyan-300 flex-1 truncate">
                          {webhookUrl}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyWebhook(dep)}
                          className="p-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0 inline-flex items-center gap-1 text-[10px]"
                          title="Copy Instance Webhook URL"
                        >
                          {copiedId === dep.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modals kept as-is on Tool Details Page */}
      <ToolDeployModal
        tool={tool}
        isOpen={isDeployOpen}
        onClose={() => setIsDeployOpen(false)}
        onDeploySuccess={() => {
          fetchDeployments();
        }}
      />

      <ToolExecuteModal
        tool={tool}
        isOpen={isExecuteOpen}
        onClose={() => {
          setIsExecuteOpen(false);
          setExecuteDeploymentId(null);
          fetchDeployments();
        }}
        userDeployments={deployments}
        initialDeploymentId={executeDeploymentId}
        onOpenDeploy={() => {
          setIsExecuteOpen(false);
          setIsDeployOpen(true);
        }}
      />

      <EditToolModal
        tool={tool}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={(updated) => {
          setTool(updated);
          router.refresh();
        }}
      />

      <LoginRequiredModal
        isOpen={loginPromptAction !== null}
        onClose={() => setLoginPromptAction(null)}
        title={
          loginPromptAction === 'execute'
            ? 'Log In Required to Execute Tool'
            : 'Log In Required to Deploy Tool'
        }
        description={
          loginPromptAction === 'execute'
            ? `Please log in to access your deployed instances and execute "${tool.title}".`
            : `Please log in to deploy your own personal instance of "${tool.title}" with a dedicated webhook URL and custom configuration.`
        }
        redirectUrl={`/tools/${tool.slug}`}
      />
    </>
  );
}

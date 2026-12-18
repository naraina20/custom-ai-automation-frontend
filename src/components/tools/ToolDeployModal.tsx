'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@clerk/nextjs';
import { apiClient } from '@/lib/api-client';
import { CustomTool, UserToolDeployment, GooglePickerDoc } from '@/lib/types';
import { GoogleAuthIntegrationSection, GmailAuthMode } from './GoogleAuthIntegrationSection';
import { CompletionEmailToggle } from './CompletionEmailToggle';
import { appToast } from '@/lib/toast';
import { COMPANY_NAME } from '@/config/site';
import {
  X,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Terminal,
  ShieldCheck,
  PlusCircle,
  KeyRound,
  GitBranch,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Trash2,
  Paperclip,
  HardDrive,
} from 'lucide-react';

interface ToolDeployModalProps {
  tool: CustomTool | null;
  isOpen: boolean;
  onClose: () => void;
  onDeploySuccess?: (deployment: UserToolDeployment) => void;
}

function normalizeGoogleProduct(raw: string): string | null {
  const s = raw.toLowerCase().trim();
  if (!s) return null;
  if (s.includes('sheet')) return 'sheets';
  if (s.includes('doc')) return 'docs';
  if (s.includes('drive')) return 'drive';
  if (s.includes('gmail') || s.includes('mail') || s.includes('email')) return 'gmail';
  if (s.includes('meet')) return 'meet';
  if (s.includes('calendar')) return 'calendar';
  if (s.includes('form')) return 'forms';
  return s;
}

function isDriveFileTypeOrProduct(raw: string): boolean {
  const s = (raw || '').toLowerCase().trim();
  return (
    s === 'drive_picker' ||
    s === 'drive.file' ||
    s.includes('picker') ||
    s.includes('drive') ||
    s.includes('sheet') ||
    s.includes('spreadsheet') ||
    s.includes('doc') ||
    s.includes('document') ||
    s.includes('slide') ||
    s.includes('presentation') ||
    s.includes('form') ||
    s.includes('file')
  );
}

function isGmailProduct(raw: string): boolean {
  const s = (raw || '').toLowerCase().trim();
  return s.includes('gmail') || s.includes('email') || s.includes('mail');
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function isFileProperty(key: string, prop: any): boolean {
  const type = (prop?.type || '').toLowerCase();
  const format = (prop?.format || '').toLowerCase();
  const title = (prop?.title || '').toLowerCase();
  const keyLower = key.toLowerCase();

  return (
    type === 'file' ||
    type === 'image' ||
    format === 'file' ||
    format === 'image' ||
    format === 'document' ||
    (type === 'string' && (format === 'file' || keyLower.includes('file') || keyLower.includes('image') || title.includes('file') || title.includes('image')))
  );
}

export function ToolDeployModal({ tool, isOpen, onClose, onDeploySuccess }: ToolDeployModalProps) {
  const { user } = useUser();
  const currentUserId = user?.id || 'guest_user';

  // Config data fields generated from tool schema
  const [configValues, setConfigValues] = useState<Record<string, any>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [fileFieldInfos, setFileFieldInfos] = useState<Record<string, Array<{ name: string; size: number; type: string; previewUrl?: string; data?: string }>>>({});
  const [dragOverField, setDragOverField] = useState<string | null>(null);
  const [manualPathModes, setManualPathModes] = useState<Record<string, boolean>>({});

  // Unified Google Auth & Permissions State (defaulting to company_email)
  const [emailChannel, setEmailChannel] = useState<GmailAuthMode>('company_email');
  const [appEmail, setAppEmail] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [drivePickerEnabled, setDrivePickerEnabled] = useState(false);
  const [pickedGoogleFile, setPickedGoogleFile] = useState<GooglePickerDoc | null>(null);
  const [isAuthValid, setIsAuthValid] = useState(true);

  const [requiresHitl, setRequiresHitl] = useState(false);
  const [notifyOnCompletion, setNotifyOnCompletion] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployment, setDeployment] = useState<UserToolDeployment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Multiple files selection helper
  const handleFilesSelect = useCallback((key: string, files: FileList | File[] | null, append = true) => {
    if (!files || files.length === 0) {
      setConfigValues((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      setFileFieldInfos((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      setTouchedFields((prev) => ({ ...prev, [key]: true }));
      return;
    }

    const fileList = Array.from(files);
    const readPromises = fileList.map((file) => {
      return new Promise<{ name: string; size: number; type: string; previewUrl?: string; data: string }>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          resolve({
            name: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
            previewUrl: file.type.startsWith('image/') ? dataUrl : undefined,
            data: dataUrl,
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then((newItems) => {
      setFileFieldInfos((prev) => {
        const existing = append ? (prev[key] || []) : [];
        return { ...prev, [key]: [...existing, ...newItems] };
      });

      setConfigValues((prev) => {
        const existing = append && Array.isArray(prev[key])
          ? prev[key]
          : prev[key] && typeof prev[key] === 'object' && prev[key].data
          ? [prev[key]]
          : [];
        const combined = [...existing, ...newItems];
        return {
          ...prev,
          [key]: combined.length === 1 ? combined[0] : combined,
        };
      });

      setTouchedFields((prev) => ({ ...prev, [key]: true }));
    });
  }, []);

  // Individual file removal helper
  const handleRemoveFileItem = useCallback((key: string, index: number) => {
    setFileFieldInfos((prev) => {
      const existing = prev[key] || [];
      const updated = existing.filter((_, idx) => idx !== index);
      if (updated.length === 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: updated };
    });

    setConfigValues((prev) => {
      const existing = Array.isArray(prev[key])
        ? prev[key]
        : prev[key] && typeof prev[key] === 'object' && prev[key].data
        ? [prev[key]]
        : [];
      const updated = existing.filter((_: any, idx: number) => idx !== index);
      if (updated.length === 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return {
        ...prev,
        [key]: updated.length === 1 ? updated[0] : updated,
      };
    });
  }, []);

  // Initialize form values from tool schema when modal opens
  useEffect(() => {
    if (tool && tool.form_schema?.properties) {
      const initial: Record<string, any> = {};
      Object.entries(tool.form_schema.properties).forEach(([key, prop]) => {
        initial[key] = prop.default !== undefined ? prop.default : (prop.type === 'boolean' ? false : '');
      });
      setConfigValues(initial);
      setTouchedFields({});
      setFileFieldInfos({});
      setDragOverField(null);
      setManualPathModes({});
      setDeployment(null);
      setError(null);
      setEmailChannel('company_email');
      setAppEmail('');
      setAppPassword('');
      setRequiresHitl(false);
      setNotifyOnCompletion(false);
      setPickedGoogleFile(null);
    }
  }, [tool, isOpen]);

  // Product Detection
  const toolDetected: string[] = (tool?.google_products && tool.google_products.length > 0)
    ? tool.google_products
    : (tool?.google_products_detected && tool.google_products_detected.length > 0)
      ? tool.google_products_detected
      : [];

  const titleDescScan = `${tool?.title || ''} ${tool?.description || ''} ${tool?.specification_summary || ''}`.toLowerCase();
  
  // Check for any file-type properties in tool schema
  const hasSchemaFileProperty = Object.entries(tool?.form_schema?.properties || {}).some(([k, p]) => isFileProperty(k, p));

  const hasDriveProducts = toolDetected.some((p: string) => isDriveFileTypeOrProduct(p)) ||
    titleDescScan.includes('sheet') ||
    titleDescScan.includes('spreadsheet') ||
    titleDescScan.includes('drive') ||
    titleDescScan.includes('doc') ||
    titleDescScan.includes('document') ||
    titleDescScan.includes('slide') ||
    titleDescScan.includes('presentation') ||
    titleDescScan.includes('form') ||
    hasSchemaFileProperty;

  const hasGmail = toolDetected.some((p: string) => isGmailProduct(p)) ||
    titleDescScan.includes('gmail') ||
    titleDescScan.includes('email') ||
    titleDescScan.includes('mail');

  // Universal permissions list: only Google Drive Picker for all drive file types & drive product, and Gmail for gmail
  const displayGoogleProducts = useMemo(() => {
    const list: string[] = [];
    if (hasDriveProducts) list.push('drive_picker');
    if (hasGmail) list.push('gmail');
    return list;
  }, [hasDriveProducts, hasGmail]);

  // Auto-enable drive picker if tool detects drive file types or product
  useEffect(() => {
    if (isOpen && hasDriveProducts) {
      setDrivePickerEnabled(true);
    }
  }, [isOpen, hasDriveProducts]);

  // Required Field Validation
  const properties = tool?.form_schema?.properties || {};
  const requiredKeys = tool?.form_schema?.required || [];

  const missingRequiredKeys = useMemo(() => {
    return requiredKeys.filter((key) => {
      const val = configValues[key];
      return val === undefined || val === null || String(val).trim() === '';
    });
  }, [requiredKeys, configValues]);

  const areAllRequiredFieldsFilled = missingRequiredKeys.length === 0;

  if (!isOpen || !tool) return null;

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthValid) {
      appToast.warning('Verification Needed', {
        description: 'Please complete the Google authentication / permission verification.',
      });
      return;
    }

    setIsDeploying(true);
    setError(null);

    try {
      const googleEmail = emailChannel === 'app_password'
        ? appEmail.trim()
        : (user?.primaryEmailAddress?.emailAddress || '');

      const emailService = emailChannel === 'oauth'
        ? 'gmail'
        : emailChannel === 'app_password'
        ? 'app_password'
        : 'company_email';

      const googleAppPassword = emailChannel === 'app_password' ? appPassword.trim() : '';

      const isDriveActive = drivePickerEnabled;
      const driveFileMode = isDriveActive ? 'granular_picker' : 'none';

      const configData: Record<string, any> = {
        ...configValues,
      };
      delete configData.file_products;
      delete configData.google_file_id;
      delete configData.google_file_name;
      delete configData.google_file_mime;
      delete configData.google_file_url;

      const res = await apiClient.deployTool({
        tool_id: tool.id,
        user_id: currentUserId,
        config_data: configData,
        requires_hitl: requiresHitl,
        notify_on_completion: notifyOnCompletion,
        email_service: emailService,
        drive_file_mode: driveFileMode,
        google_email: googleEmail,
        google_app_password: googleAppPassword,
        shared_user_asset_id: isDriveActive ? pickedGoogleFile?.sharedUserAssetId : undefined,
      });

      setDeployment(res);
      appToast.success('Tool Instance Deployed!', {
        description: `Dedicated automation webhook generated for "${tool.title}".`,
      });

      if (onDeploySuccess) {
        onDeploySuccess(res);
      }
    } catch (err: any) {
      const msg = err.message || 'Failed to deploy tool instance.';
      setError(msg);
      appToast.error('Deployment Failed', { description: msg });
    } finally {
      setIsDeploying(false);
    }
  };

  const host = typeof window !== 'undefined' ? window.location.origin : '';
  const webhookSecret = deployment?.user_webhook_secret;
  const activeWebhookUrl = webhookSecret
    ? `${host}/api/proxy/webhooks/${webhookSecret}/`
    : tool?.webhook_secret
    ? `${host}/api/proxy/webhooks/${tool.webhook_secret}/`
    : '';
  const webhookUrl = activeWebhookUrl;

  const handleCopy = () => {
    if (!webhookUrl) return;
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    appToast.info('Webhook Copied', { description: 'Inbound webhook URL copied to clipboard.' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetForAnotherDeploy = () => {
    setDeployment(null);
    setError(null);
  };

  const handleClose = () => {
    setDeployment(null);
    setError(null);
    onClose();
  };

  const isSubmitDisabled = isDeploying || !isAuthValid;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-2xl my-8 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Deploy Tool: {tool.title}
              </h2>
              <p className="text-xs text-slate-400">
                Configure operational parameters and email identity to generate a dedicated webhook instance.
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {!deployment ? (
            <form onSubmit={handleDeploy} className="space-y-6">
              {/* Tool summary card */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2.5">
                <div>
                  <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block mb-1">
                    Target AI Tool
                  </span>
                  <p className="font-semibold text-slate-100">{tool.title}</p>
                  <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed whitespace-pre-wrap">
                    {tool.description}
                  </p>
                </div>

                {tool.tasks && (
                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block mb-1.5 font-semibold">
                      Execution Tasks
                    </span>
                    <div className="space-y-1">
                      {tool.tasks
                        .split('\n')
                        .map((line: string) => line.trim())
                        .filter(Boolean)
                        .map((task: string, idx: number) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[9px] font-mono shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed text-slate-200">
                              {task.replace(/^[-*•]\s*/, '').replace(/^\d+[\.\)]\s*/, '').trim()}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Inbound Webhook Endpoint Preview */}
              {activeWebhookUrl && (
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Inbound Webhook Endpoint</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      Webhook Trigger Ready
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <code className="text-xs font-mono text-cyan-300 flex-1 truncate select-all">
                      {activeWebhookUrl}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs transition-colors shrink-0 flex items-center gap-1 border border-slate-700/60"
                      title="Copy Webhook URL"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-[10px] text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span className="text-[10px]">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    External tools or webhooks can invoke this automation by sending HTTP POST requests to this URL.
                  </p>
                </div>
              )}

              {/* Dynamic Input Properties from Schema with Required Field Highlighting */}
              {Object.keys(properties).length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Deployment Configuration Parameters
                    </h4>
                    {requiredKeys.length > 0 && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        Optional for deployment • Required at execution
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    {Object.entries(properties).map(([key, prop]) => {
                      const isRequired = requiredKeys.includes(key);
                      const val = configValues[key];
                      const isFilled =
                        val !== undefined &&
                        val !== null &&
                        (typeof val === 'object'
                          ? Boolean(val.data || val.name || val.file_path || Object.keys(val).length > 0)
                          : String(val).trim() !== '');
                      const isMissing = isRequired && !isFilled;

                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                              <span>{prop.title || key}</span>
                              {isRequired && <span className="text-indigo-400 font-bold">*</span>}
                            </label>
                            {isRequired && (
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border transition-colors ${
                                  isFilled
                                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                    : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                                }`}
                              >
                                {isFilled ? 'Filled ✓' : 'Required at Execution'}
                              </span>
                            )}
                          </div>

                          {prop.type === 'boolean' ? (
                            <label className="flex items-center gap-2 cursor-pointer mt-1">
                              <input
                                type="checkbox"
                                checked={!!configValues[key]}
                                onChange={(e) =>
                                  setConfigValues((prev) => ({
                                    ...prev,
                                    [key]: e.target.checked,
                                  }))
                                }
                                className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                              />
                              <span className="text-xs text-slate-300">Enable</span>
                            </label>
                          ) : isFileProperty(key, prop) ? (
                            <div className="space-y-2 mt-1">
                              {manualPathModes[key] ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] text-slate-400">File path or URL:</span>
                                    <button
                                      type="button"
                                      onClick={() => setManualPathModes((prev) => ({ ...prev, [key]: false }))}
                                      className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium underline"
                                    >
                                      Switch to File Upload
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    value={
                                      typeof configValues[key] === 'string'
                                        ? configValues[key]
                                        : configValues[key]?.name || configValues[key]?.data || ''
                                    }
                                    onChange={(e) =>
                                      setConfigValues((prev) => ({
                                        ...prev,
                                        [key]: e.target.value,
                                      }))
                                    }
                                    onBlur={() => setTouchedFields((prev) => ({ ...prev, [key]: true }))}
                                    placeholder={`Enter ${prop.title || key} path or URL...`}
                                    className={`w-full px-3 py-2 rounded-xl text-xs transition-colors focus:outline-none ${
                                      isMissing
                                        ? 'bg-rose-950/20 border border-rose-500/80 text-white placeholder:text-rose-300/40 ring-1 ring-rose-500/30 focus:border-rose-500'
                                        : 'bg-slate-900 border border-slate-700/80 text-slate-200 focus:border-indigo-500'
                                    }`}
                                  />
                                </div>
                              ) : (() => {
                                const rawVal = configValues[key];
                                const currentFiles = (fileFieldInfos[key] && fileFieldInfos[key].length > 0)
                                  ? fileFieldInfos[key]
                                  : Array.isArray(rawVal) && rawVal.length > 0
                                  ? rawVal.map((v: any) => ({
                                      name: v?.name || 'Attached file',
                                      size: v?.size || 0,
                                      type: v?.type || '',
                                      previewUrl: typeof v?.data === 'string' && v.data.startsWith('data:image') ? v.data : undefined,
                                      data: typeof v?.data === 'string' ? v.data : '',
                                    }))
                                  : rawVal && typeof rawVal === 'object' && (rawVal.data || rawVal.name)
                                  ? [{
                                      name: rawVal.name || 'Attached file',
                                      size: rawVal.size || 0,
                                      type: rawVal.type || '',
                                      previewUrl: typeof rawVal.data === 'string' && rawVal.data.startsWith('data:image') ? rawVal.data : undefined,
                                      data: typeof rawVal.data === 'string' ? rawVal.data : '',
                                    }]
                                  : [];

                                return currentFiles.length > 0 ? (
                                  /* File Attached Preview Card List */
                                  <div className="space-y-2">
                                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                                      {currentFiles.map((fileItem, fIdx) => (
                                        <div
                                          key={`${fileItem.name}-${fIdx}`}
                                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-700/80 gap-3 hover:border-slate-600 transition-colors"
                                        >
                                          <div className="flex items-center gap-3 min-w-0">
                                            {fileItem.previewUrl ? (
                                              <img
                                                src={fileItem.previewUrl}
                                                alt={fileItem.name}
                                                className="w-10 h-10 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-950"
                                              />
                                            ) : (
                                              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                                                <FileText className="w-5 h-5" />
                                              </div>
                                            )}
                                            <div className="min-w-0">
                                              <p className="text-xs font-semibold text-slate-100 truncate max-w-[220px] sm:max-w-xs" title={fileItem.name}>
                                                {fileItem.name}
                                              </p>
                                              <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] text-slate-400">
                                                  {fileItem.size ? formatFileSize(fileItem.size) : 'Ready'}
                                                </span>
                                                <span className="text-[10px] text-emerald-400 font-medium">✓ Ready to process</span>
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => handleRemoveFileItem(key, fIdx)}
                                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                              title="Remove file"
                                            >
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-1">
                                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-indigo-400 hover:text-indigo-300 text-xs font-medium cursor-pointer transition-colors">
                                        <UploadCloud className="w-3.5 h-3.5" />
                                        <span>+ Add more files</span>
                                        <input
                                          type="file"
                                          multiple
                                          accept={(prop.title || key).toLowerCase().includes('image') || (prop.format || '').toLowerCase() === 'image' ? 'image/*' : 'image/*,.pdf,.doc,.docx,.txt,.csv'}
                                          onChange={(e) => {
                                            if (e.target.files && e.target.files.length > 0) {
                                              handleFilesSelect(key, e.target.files, true);
                                            }
                                          }}
                                          className="hidden"
                                        />
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => handleFilesSelect(key, null)}
                                        className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
                                      >
                                        Clear all ({currentFiles.length})
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  /* Drag and Drop Upload Area */
                                  <div>
                                    <label
                                      htmlFor={`file-upload-${key}`}
                                      onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragOverField(key);
                                      }}
                                      onDragLeave={() => setDragOverField(null)}
                                      onDrop={(e) => {
                                        e.preventDefault();
                                        setDragOverField(null);
                                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                          handleFilesSelect(key, e.dataTransfer.files, true);
                                        }
                                      }}
                                      className={`flex flex-col items-center justify-center p-5 rounded-xl border border-dashed transition-all cursor-pointer ${
                                        dragOverField === key
                                          ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]'
                                          : isMissing
                                          ? 'border-rose-500/80 bg-rose-950/20 ring-1 ring-rose-500/30'
                                          : 'border-slate-700/80 hover:border-indigo-500/60 bg-slate-900/60 hover:bg-slate-900'
                                      }`}
                                    >
                                      <input
                                        id={`file-upload-${key}`}
                                        type="file"
                                        multiple
                                        accept={(prop.title || key).toLowerCase().includes('image') || (prop.format || '').toLowerCase() === 'image' ? 'image/*' : 'image/*,.pdf,.doc,.docx,.txt,.csv'}
                                        onChange={(e) => {
                                          if (e.target.files && e.target.files.length > 0) {
                                            handleFilesSelect(key, e.target.files, true);
                                          }
                                        }}
                                        className="hidden"
                                      />
                                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-2 shadow-sm shadow-indigo-500/10">
                                        {(prop.title || key).toLowerCase().includes('image') ? (
                                          <ImageIcon className="w-5 h-5" />
                                        ) : (
                                          <UploadCloud className="w-5 h-5" />
                                        )}
                                      </div>
                                      <p className="text-xs text-slate-200 font-medium">
                                        <span className="text-indigo-400 hover:underline">Click to upload</span> or drag and drop
                                      </p>
                                      <p className="text-[11px] text-slate-400 mt-0.5">
                                        {(prop.title || key).toLowerCase().includes('image')
                                          ? 'Select one or multiple images (PNG, JPG, WEBP, GIF)'
                                          : 'Select one or multiple files (Images, PDFs, or documents)'}
                                      </p>
                                    </label>
                                    <div className="flex justify-end mt-1">
                                      <button
                                        type="button"
                                        onClick={() => setManualPathModes((prev) => ({ ...prev, [key]: true }))}
                                        className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
                                      >
                                        or enter file path / URL directly
                                      </button>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          ) : (
                            <input
                              type={prop.type === 'number' ? 'number' : 'text'}
                              value={configValues[key] !== undefined ? configValues[key] : ''}
                              onChange={(e) =>
                                setConfigValues((prev) => ({
                                  ...prev,
                                  [key]: prop.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value,
                                }))
                              }
                              onBlur={() => setTouchedFields((prev) => ({ ...prev, [key]: true }))}
                              placeholder={`Enter ${prop.title || key}...`}
                              required={isRequired}
                              className={`w-full px-3 py-2 rounded-xl text-xs transition-colors focus:outline-none ${
                                isMissing
                                  ? 'bg-rose-950/20 border border-rose-500/80 text-white placeholder:text-rose-300/40 ring-1 ring-rose-500/30 focus:border-rose-500'
                                  : 'bg-slate-900 border border-slate-700/80 text-slate-200 focus:border-indigo-500'
                              }`}
                            />
                          )}

                          {isMissing && (
                            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-indigo-400 font-medium">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>Required when executing the tool. You can configure it now or fill it during execution.</span>
                            </div>
                          )}

                          {prop.description && !isMissing && (
                            <p className="text-[11px] text-slate-400 mt-1">{prop.description}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Unified Google Auth & Permissions Manager Component */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
                <GoogleAuthIntegrationSection
                  userId={currentUserId}
                  products={displayGoogleProducts}
                  emailChoice={emailChannel}
                  setEmailChoice={setEmailChannel}
                  appEmail={appEmail}
                  setAppEmail={setAppEmail}
                  appPassword={appPassword}
                  setAppPassword={setAppPassword}
                  drivePickerEnabled={drivePickerEnabled}
                  setDrivePickerEnabled={setDrivePickerEnabled}
                  pickedGoogleFile={pickedGoogleFile}
                  setPickedGoogleFile={setPickedGoogleFile}
                  showGmailSection={hasGmail}
                  showDriveSection={hasDriveProducts}
                  onAuthValidityChange={(valid) => setIsAuthValid(valid)}
                />
              </div>

              {/* Human-in-the-Loop (HITL) Deployment Gatekeeper */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        <span>Human-in-the-Loop (HITL) Gatekeeper</span>
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                          requiresHitl
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                            : 'bg-slate-800 text-slate-400 border-slate-700 font-medium'
                        }`}
                      >
                        {requiresHitl ? 'ENABLED' : 'DISABLED'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      When enabled for this deployment, incoming webhooks and automated workflow runs will pause before executing external actions, sending you an approval notification.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={requiresHitl}
                    onClick={() => setRequiresHitl((prev) => !prev)}
                    className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      requiresHitl ? 'bg-amber-500' : 'bg-slate-800 border-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        requiresHitl ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Completion Email Notification Toggle */}
              <CompletionEmailToggle
                enabled={notifyOnCompletion}
                onToggle={() => setNotifyOnCompletion((prev) => !prev)}
              />

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2 text-rose-300 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.99]"
              >
                {isDeploying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Provisioning Instance...</span>
                  </>
                ) : !isAuthValid ? (
                  <>
                    <KeyRound className="w-4 h-4 text-amber-300" />
                    <span>Complete Google Authorization to Deploy</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Deploy Tool Instance</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Confirmation after deployment */
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Tool instance deployed successfully! The Execute button on this tool is now active.</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Personal Webhook Endpoint
                </label>
                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <code className="text-xs font-mono text-indigo-300 flex-1 truncate select-all">
                    {webhookUrl}
                  </code>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors shrink-0"
                    title="Copy Webhook URL"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* cURL Example */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mb-2">
                  <Terminal className="w-3 h-3 text-slate-400" />
                  <span>Inbound Webhook Trigger Example:</span>
                </div>
                <pre className="text-slate-300 text-[11px] overflow-x-auto whitespace-pre-wrap select-all">
{`curl -X POST "${webhookUrl}" \\
  -H "Content-Type: application/json" \\
  -d '{"event": "trigger", "message": "Execute workflow"}'`}
                </pre>
              </div>

              {/* Config summary */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Active Deployment Configuration
                </span>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Email Dispatch:</span>
                  <span className="text-slate-200 capitalize flex items-center gap-1.5">
                    {(emailChannel === 'oauth' || emailChannel === 'app_password') && (
                      <img
                        src="/google/Gmail_Logo_512px.webp"
                        alt="Gmail"
                        className="w-3.5 h-3.5 object-contain shrink-0"
                      />
                    )}
                    <span>{emailChannel.replace('_', ' ')}</span>
                  </span>
                </div>
                {drivePickerEnabled && pickedGoogleFile && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Connected Drive File:</span>
                    <span className="text-emerald-300 flex items-center gap-1.5 truncate max-w-[200px]">
                      <HardDrive className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{pickedGoogleFile.name}</span>
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Human-In-The-Loop:</span>
                  <span className={`font-semibold ${deployment.requires_hitl ? 'text-amber-300' : 'text-slate-300'}`}>
                    {deployment.requires_hitl ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                {Object.entries(deployment.config_data || {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-[11px]">
                    <span className="text-slate-400">{k}:</span>
                    <span className="text-slate-200 truncate max-w-xs">{String(v)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetForAnotherDeploy}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Deploy Another Instance</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                >
                  Close &amp; View Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '@clerk/nextjs';
import { apiClient } from '@/lib/api-client';
import {
  CustomTool,
  UserToolDeployment,
  AgentRunResponse,
  GooglePickerDoc,
} from '@/lib/types';
import { GoogleAuthIntegrationSection, GmailAuthMode } from './GoogleAuthIntegrationSection';
import { CompletionEmailToggle } from './CompletionEmailToggle';
import { appToast } from '@/lib/toast';
import {
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  XCircle,
  ShieldAlert,
  Loader2,
  Share2,
  Layers,
  Copy,
  Check,
  GitBranch,
  ArrowRight,
  ArrowLeft,
  FileText,
  UploadCloud,
  Trash2,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  FileCode,
  Calendar,
  Mail,
  HardDrive,
  Pencil,
  Save,
  ShieldCheck,
} from 'lucide-react';

interface ToolExecuteModalProps {
  tool: CustomTool | null;
  isOpen: boolean;
  onClose: () => void;
  userDeployments?: UserToolDeployment[];
  onOpenDeploy?: (tool: CustomTool) => void;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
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
    (type === 'string' &&
      (format === 'file' ||
        keyLower.includes('file') ||
        keyLower.includes('image') ||
        title.includes('file') ||
        title.includes('image')))
  );
}

export function ToolExecuteModal({
  tool,
  isOpen,
  onClose,
  userDeployments: propDeployments,
  onOpenDeploy,
}: ToolExecuteModalProps) {
  const { user } = useUser();
  const currentUserId = user?.id || 'guest_user';

  // Navigation Steps: 1 = Select Instance, 2 = Fill Inputs & Execute
  const [step, setStep] = useState<1 | 2>(1);

  // Deployments state
  const [deployments, setDeployments] = useState<UserToolDeployment[]>([]);
  const [selectedDeploymentId, setSelectedDeploymentId] = useState<number | null>(null);
  const [isLoadingDeployments, setIsLoadingDeployments] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Execution Form Values (from tool.form_schema)
  const [executeValues, setExecuteValues] = useState<Record<string, any>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [fileFieldInfos, setFileFieldInfos] = useState<
    Record<string, Array<{ name: string; size: number; type: string; previewUrl?: string; data?: string }>>
  >({});
  const [dragOverField, setDragOverField] = useState<string | null>(null);
  const [manualPathModes, setManualPathModes] = useState<Record<string, boolean>>({});

  // Optional raw JSON payload
  const [runtimePayload, setRuntimePayload] = useState('');
  const [showAdvancedPayload, setShowAdvancedPayload] = useState(false);

  // Execution state
  const [isRunning, setIsRunning] = useState(false);
  const [executionResponse, setExecutionResponse] = useState<AgentRunResponse | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);

  // Step 2 Google OAuth & File Integration state (managed by GoogleAuthIntegrationSection)
  const [emailChannel, setEmailChannel] = useState<GmailAuthMode>('company_email');
  const [appEmail, setAppEmail] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [drivePickerEnabled, setDrivePickerEnabled] = useState(false);
  const [pickedGoogleFile, setPickedGoogleFile] = useState<GooglePickerDoc | null>(null);
  const [requiresHitl, setRequiresHitl] = useState(false);
  const [notifyOnCompletion, setNotifyOnCompletion] = useState(false);
  const [isAuthValid, setIsAuthValid] = useState(true);
  const [isSavingDeployment, setIsSavingDeployment] = useState(false);

  // HITL decision in flight
  const [isDeciding, setIsDeciding] = useState(false);

  // Tool Overview (Description & Confirmed Tasks) toggle
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(true);

  // Parse task points from tool.tasks for atomic step display
  const taskPoints = useMemo(() => {
    if (!tool?.tasks) return [];
    return tool.tasks
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.replace(/^[-*•]\s*/, '').replace(/^\d+[\.\)]\s*/, '').trim());
  }, [tool?.tasks]);

  // Reset state on open or tool change
  useEffect(() => {
    if (!isOpen || !tool) return;

    setStep(1);
    setIsOverviewExpanded(true);
    setExecutionResponse(null);
    setExecutionError(null);
    setTouchedFields({});
    setFileFieldInfos({});
    setDragOverField(null);
    setManualPathModes({});
    setRuntimePayload('');
    setShowAdvancedPayload(false);
    setEmailChannel('company_email');
    setAppEmail('');
    setAppPassword('');
    setDrivePickerEnabled(false);
    setPickedGoogleFile(null);
    setRequiresHitl(false);
    setNotifyOnCompletion(false);
    setIsAuthValid(true);
    setIsSavingDeployment(false);

    async function loadDeployments() {
      setIsLoadingDeployments(true);
      try {
        const fetched = await apiClient.getUserDeployments(currentUserId, tool!.id);
        setDeployments(fetched);
        if (fetched.length > 0) {
          setSelectedDeploymentId(fetched[0].id);
        } else {
          setSelectedDeploymentId(null);
        }
      } catch (err) {
        // Fallback to prop deployments if API fails
        if (propDeployments) {
          const filtered = propDeployments.filter(
            (d) => (typeof d.tool === 'object' ? d.tool.id : d.tool) === tool!.id
          );
          setDeployments(filtered);
          if (filtered.length > 0) setSelectedDeploymentId(filtered[0].id);
        }
      } finally {
        setIsLoadingDeployments(false);
      }
    }

    loadDeployments();
  }, [isOpen, tool, currentUserId, propDeployments]);

  // Selected deployment object
  const selectedDeployment = useMemo(() => {
    return deployments.find((d) => d.id === selectedDeploymentId) || deployments[0] || null;
  }, [deployments, selectedDeploymentId]);

  // Initialize Step 2 Form Values when an instance is chosen
  const initializeStep2Values = useCallback(
    (dep: UserToolDeployment | null) => {
      if (!tool?.form_schema?.properties) {
        setExecuteValues({});
        return;
      }
      const initial: Record<string, any> = {};
      const savedConfig = dep?.config_data || {};

      Object.entries(tool.form_schema.properties).forEach(([key, prop]) => {
        if (savedConfig[key] !== undefined && savedConfig[key] !== null && savedConfig[key] !== '') {
          initial[key] = savedConfig[key];
        } else if (prop.default !== undefined) {
          initial[key] = prop.default;
        } else {
          initial[key] = prop.type === 'boolean' ? false : '';
        }
      });

      setExecuteValues(initial);
      setTouchedFields({});
    },
    [tool]
  );

  // Detect Google products required by this tool
  const toolDetectedProducts: string[] =
    tool?.google_products && tool.google_products.length > 0
      ? tool.google_products
      : tool?.google_products_detected && tool.google_products_detected.length > 0
      ? tool.google_products_detected
      : [];

  const toolTextScan = `${tool?.title || ''} ${tool?.description || ''} ${tool?.specification_summary || ''} ${tool?.tasks || ''}`.toLowerCase();
  const hasSchemaFileProp = Object.entries(tool?.form_schema?.properties || {}).some(([k, p]) =>
    isFileProperty(k, p)
  );

  const hasDriveProducts =
    toolDetectedProducts.some((p) => isDriveFileTypeOrProduct(p)) ||
    toolTextScan.includes('sheet') ||
    toolTextScan.includes('spreadsheet') ||
    toolTextScan.includes('drive') ||
    toolTextScan.includes('doc') ||
    toolTextScan.includes('document') ||
    toolTextScan.includes('slide') ||
    toolTextScan.includes('presentation') ||
    toolTextScan.includes('form') ||
    hasSchemaFileProp;

  const hasGmailProduct =
    toolDetectedProducts.some((p) => isGmailProduct(p)) ||
    Boolean(tool?.add_gmail_oauth_flag) ||
    toolTextScan.includes('gmail') ||
    toolTextScan.includes('email') ||
    toolTextScan.includes('mail');

  const displayGoogleProducts = useMemo(() => {
    const list: string[] = [];
    if (hasDriveProducts) list.push('drive_picker');
    if (hasGmailProduct) list.push('gmail');
    return list;
  }, [hasDriveProducts, hasGmailProduct]);

  // Initialize Step 2 Google OAuth & File choices from the selected deployment
  const initializeStep2GoogleChoices = useCallback(
    (dep: UserToolDeployment | null) => {
      const cfg = dep?.config_data || {};
      const emailService = dep?.email_service || 'company_email';
      const mappedChoice: GmailAuthMode =
        emailService === 'gmail'
          ? 'oauth'
          : emailService === 'app_password'
          ? 'app_password'
          : 'company_email';

      setEmailChannel(mappedChoice);
      setAppEmail(dep?.google_email || '');
      setAppPassword(dep?.google_app_password || '');
      setRequiresHitl(Boolean(dep?.requires_hitl ?? cfg.requires_hitl));
      setNotifyOnCompletion(Boolean(dep?.notify_on_completion ?? cfg.notify_on_completion));

      const savedAsset = dep?.shared_assets?.[0];
      const hasSavedFile = Boolean(savedAsset?.google_file_or_folder_id || cfg.google_file_id);
      const savedFileMode = dep?.drive_file_mode ?? cfg.file_access_choice;
      const shouldEnableDrive =
        savedFileMode === 'none'
          ? false
          : savedFileMode === 'granular_picker' || hasSavedFile || hasDriveProducts;
      setDrivePickerEnabled(shouldEnableDrive);

      if (hasSavedFile) {
        setPickedGoogleFile({
          id: String(savedAsset?.google_file_or_folder_id || cfg.google_file_id),
          name: savedAsset?.asset_name || cfg.google_file_name || 'Connected Google File',
          mimeType: savedAsset?.mime_type || cfg.google_file_mime || 'application/vnd.google-apps.spreadsheet',
          type: 'file',
          url: cfg.google_file_url || '',
          sharedUserAssetId: savedAsset?.id,
        });
      } else {
        setPickedGoogleFile(null);
      }
    },
    [hasDriveProducts]
  );

  // Handle advancing from Step 1 to Step 2
  const handleProceedToStep2 = (targetDep?: UserToolDeployment) => {
    const depToUse = targetDep || selectedDeployment;
    if (!depToUse) {
      appToast.warning('Select an Instance', {
        description: 'Please select a deployed instance before proceeding.',
      });
      return;
    }
    setSelectedDeploymentId(depToUse.id);
    initializeStep2Values(depToUse);
    initializeStep2GoogleChoices(depToUse);
    setStep(2);
    setExecutionResponse(null);
    setExecutionError(null);
  };

  // Multiple files selection helper
  const handleFilesSelect = useCallback((key: string, files: FileList | File[] | null, append = true) => {
    if (!files || files.length === 0) {
      setExecuteValues((prev) => {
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

      setExecuteValues((prev) => {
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

    setExecuteValues((prev) => {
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

  // Form schema properties and validation for Step 2
  const properties = tool?.form_schema?.properties || {};
  const requiredKeys = tool?.form_schema?.required || [];

  const missingRequiredKeys = useMemo(() => {
    return requiredKeys.filter((key) => {
      const val = executeValues[key];
      if (val === undefined || val === null) return true;
      if (Array.isArray(val)) {
        return val.length === 0;
      }
      if (typeof val === 'object') {
        if (val.data || val.name || val.file_path) return false;
        return Object.keys(val).length === 0;
      }
      return String(val).trim() === '';
    });
  }, [requiredKeys, executeValues]);

  const areAllRequiredFieldsFilled = missingRequiredKeys.length === 0;

  if (!isOpen || !tool) return null;

  const host = typeof window !== 'undefined' ? window.location.origin : '';
  const activeWebhookSecret = selectedDeployment?.user_webhook_secret || tool.webhook_secret;
  const activeWebhookUrl = activeWebhookSecret ? `${host}/api/proxy/webhooks/${activeWebhookSecret}/` : '';

  const handleCopyWebhook = () => {
    if (!activeWebhookUrl) return;
    navigator.clipboard.writeText(activeWebhookUrl);
    setCopiedWebhook(true);
    appToast.info('Webhook Copied', { description: 'Inbound webhook URL copied to clipboard.' });
    setTimeout(() => setCopiedWebhook(false), 2000);
  };

  const buildDeploymentConfigPayload = () => {
    const emailService: 'gmail' | 'app_password' | 'company_email' =
      emailChannel === 'oauth'
        ? 'gmail'
        : emailChannel === 'app_password'
        ? 'app_password'
        : 'company_email';

    const googleEmail =
      emailChannel === 'app_password'
        ? appEmail.trim()
        : (selectedDeployment?.google_email || user?.primaryEmailAddress?.emailAddress || '');

    const googleAppPassword = emailChannel === 'app_password' ? appPassword.trim() : '';
    const driveFileMode: 'granular_picker' | 'none' = drivePickerEnabled ? 'granular_picker' : 'none';

    const nextConfig: Record<string, any> = {
      ...(selectedDeployment?.config_data || {}),
      requires_hitl: requiresHitl,
      notify_on_completion: notifyOnCompletion,
      file_products: drivePickerEnabled && hasDriveProducts ? ['drive_picker'] : [],
    };

    Object.entries(executeValues).forEach(([key, val]) => {
      const prop = properties[key];
      if (isFileProperty(key, prop) && typeof val === 'object' && val !== null) {
        return;
      }
      nextConfig[key] = val;
    });

    if (drivePickerEnabled && pickedGoogleFile) {
      nextConfig.google_file_id = pickedGoogleFile.id;
      nextConfig.google_file_name = pickedGoogleFile.name;
      nextConfig.google_file_mime = pickedGoogleFile.mimeType;
      nextConfig.google_file_url = pickedGoogleFile.url;
    } else {
      delete nextConfig.google_file_id;
      delete nextConfig.google_file_name;
      delete nextConfig.google_file_mime;
      delete nextConfig.google_file_url;
    }

    return {
      emailService,
      googleEmail,
      googleAppPassword,
      driveFileMode,
      nextConfig,
    };
  };

  // Save deployment changes directly to database for this instance
  const handleSaveDeploymentChanges = async () => {
    if (!selectedDeployment) return;

    if (!isAuthValid) {
      appToast.warning('Verification Needed', {
        description: 'Please verify your selected email/Google permissions or switch options before saving.',
      });
      return;
    }

    setIsSavingDeployment(true);
    setExecutionError(null);

    const {
      emailService,
      googleEmail,
      googleAppPassword,
      driveFileMode,
      nextConfig,
    } = buildDeploymentConfigPayload();

    try {
      const updated = await apiClient.updateDeployment({
        deployment_id: selectedDeployment.id,
        user_id: currentUserId,
        config_data: nextConfig,
        requires_hitl: requiresHitl,
        notify_on_completion: notifyOnCompletion,
        email_service: emailService,
        drive_file_mode: driveFileMode,
        google_email: googleEmail,
        google_app_password: googleAppPassword,
        shared_user_asset_id: drivePickerEnabled ? (pickedGoogleFile?.sharedUserAssetId ?? null) : null,
      });

      setDeployments((prev) =>
        prev.map((d) => (d.id === updated.id ? updated : d))
      );
      appToast.success('Deployment Changes Saved', {
        description: `Instance #${selectedIndex + 1} settings saved to database.`,
      });
    } catch (err: any) {
      const msg = err.message || 'Failed to save deployment changes.';
      setExecutionError(msg);
      appToast.error('Save Failed', { description: msg });
    } finally {
      setIsSavingDeployment(false);
    }
  };

  // Execution submit handler
  const handleRunAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeployment) return;

    if (!areAllRequiredFieldsFilled) {
      const touched: Record<string, boolean> = {};
      requiredKeys.forEach((k) => {
        touched[k] = true;
      });
      setTouchedFields(touched);
      appToast.warning('Missing Required Inputs', {
        description: `Please fill in all ${missingRequiredKeys.length} required tool input fields to execute.`,
      });
      return;
    }

    if (!isAuthValid) {
      appToast.warning('Google Authorization Needed', {
        description: 'Please authorize the enabled Google permissions or toggle them off before executing.',
      });
      return;
    }

    setIsRunning(true);
    setExecutionError(null);
    setExecutionResponse(null);

    const finalInputData: Record<string, any> = {
      ...executeValues,
    };

    if (runtimePayload.trim()) {
      try {
        const parsed = JSON.parse(runtimePayload.trim());
        Object.assign(finalInputData, parsed);
      } catch {
        finalInputData.raw_payload = runtimePayload.trim();
      }
    }

    const {
      emailService,
      googleEmail,
      googleAppPassword,
      driveFileMode,
      nextConfig,
    } = buildDeploymentConfigPayload();

    const effectiveDeployData: Record<string, any> = {
      ...nextConfig,
      requires_hitl: requiresHitl,
      email_service: emailService,
      drive_file_mode: driveFileMode,
      notify_on_completion: notifyOnCompletion,
      google_email: googleEmail,
      google_app_password: googleAppPassword,
    };

    try {
      const res = await apiClient.runAgent({
        tool_id: tool.id,
        user_id: currentUserId,
        deployment_id: selectedDeployment.id,
        input_data: finalInputData,
        deploy_tool_data: effectiveDeployData,
      });
      setExecutionResponse(res);
      appToast.success('Execution Started', {
        description: `Workflow run dispatched for "${tool.title}".`,
      });
    } catch (err: any) {
      const msg = err.message || 'Execution failed. Please verify backend connection.';
      setExecutionError(msg);
      appToast.error('Execution Failed', { description: msg });
    } finally {
      setIsRunning(false);
    }
  };

  // HITL decision handler
  const handleDecision = async (decision: 'approve' | 'reject') => {
    if (!executionResponse?.thread_id) return;
    setIsDeciding(true);
    setExecutionError(null);

    try {
      const res = await apiClient.submitDecision({
        thread_id: executionResponse.thread_id,
        decision,
      });
      setExecutionResponse(res);
      appToast.success(`Decision: ${decision === 'approve' ? 'Approved' : 'Terminated'}`, {
        description: `Execution workflow resumed.`,
      });
    } catch (err: any) {
      setExecutionError(err.message || `Failed to submit ${decision} decision.`);
    } finally {
      setIsDeciding(false);
    }
  };

  const selectedIndex = deployments.findIndex((d) => d.id === selectedDeployment?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-2xl my-8 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Modal Header with Step Flow Indicator */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Play className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Execute Tool: {tool.title}
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {step === 1 ? 'Step 1: Select Instance' : 'Step 2: Fill Inputs & Run'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {step === 1
                  ? 'Select the deployed instance that powers this automation.'
                  : `Configuring operational inputs for Instance #${selectedIndex + 1}.`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Tool Concept Description & Confirmed Tasks Card */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider flex items-center gap-1.5 font-semibold">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Tool Description</span>
              </span>
              <button
                type="button"
                onClick={() => setIsOverviewExpanded((prev) => !prev)}
                className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors px-2 py-0.5 rounded-md hover:bg-slate-800/60"
              >
                <span>{isOverviewExpanded ? 'Collapse' : 'Expand'}</span>
                {isOverviewExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {isOverviewExpanded ? (
              <div className="mt-2.5 space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {tool.description || 'No description provided for this AI tool.'}
                </p>

                {tool.tasks && taskPoints.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-semibold">
                        Execution Tasks {taskPoints.length > 1 ? `(${taskPoints.length} steps)` : ''}
                      </span>
                    </div>

                    {taskPoints.length > 1 ? (
                      <div className="space-y-1.5 pl-0.5">
                        {taskPoints.map((task, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-xs">
                            <span className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed text-slate-200">{task}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {taskPoints[0]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-400 truncate">
                {tool.description || 'No description provided.'}
              </p>
            )}
          </div>
          {isLoadingDeployments ? (
            <div className="p-12 text-center space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-400 mx-auto" />
              <p className="text-xs text-slate-400">Loading your deployed instances...</p>
            </div>
          ) : deployments.length === 0 ? (
            /* User has not deployed this tool yet */
            <div className="p-8 text-center space-y-4 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
                <Share2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Tool Deployment Required</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  You have not deployed this tool yet. Deployment provisions a dedicated webhook endpoint and sets up authentication credentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenDeploy) onOpenDeploy(tool);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Deploy This Tool Now</span>
              </button>
            </div>
          ) : step === 1 ? (
            /* =========================================================================
             * STEP 1: Select Deployed Instance & View Details
             * ========================================================================= */
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Select Deployed Instance</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Choose which deployed environment you wish to execute.
                  </p>
                </div>
                <span className="text-[10px] text-indigo-300 font-mono bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {deployments.length} instance{deployments.length === 1 ? '' : 's'} available
                </span>
              </div>

              {/* Instances List */}
              <div className="grid grid-cols-1 gap-3">
                {deployments.map((dep, idx) => {
                  const isSelected = dep.id === selectedDeployment?.id;
                  const emailService = dep.email_service || 'company_email';
                  const targetEmail = dep.google_email || '';
                  const googleFileName =
                    dep.shared_assets?.[0]?.asset_name || dep.config_data?.google_file_name;
                  const depWebhookSecret = dep.user_webhook_secret;
                  const depWebhookUrl = depWebhookSecret
                    ? `${host}/api/proxy/webhooks/${depWebhookSecret}/`
                    : '';

                  return (
                    <div
                      key={dep.id}
                      onClick={() => setSelectedDeploymentId(dep.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all space-y-3 ${
                        isSelected
                          ? 'bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/50 shadow-md shadow-indigo-950/30'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>Instance #{idx + 1}</span>
                              {isSelected && (
                                <span className="text-[10px] font-mono text-indigo-400 font-normal">
                                  (Selected)
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                              ID: {dep.id}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300 capitalize border border-slate-700/60 flex items-center gap-1.5">
                              {emailService === 'gmail' && (
                                <img
                                  src="/google/Gmail_Logo_512px.webp"
                                  alt="Gmail"
                                  className="w-3 h-3 object-contain shrink-0"
                                />
                              )}
                              <span>{emailService.replace('_', ' ')}</span>
                            </span>
                            {dep.requires_hitl && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                                HITL Gatekeeper Active
                              </span>
                            )}
                            {dep.notify_on_completion && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold">
                                Completion Email Active
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-400 space-y-1 pt-1">
                            {targetEmail && (
                              <p className="flex items-center gap-1.5 truncate">
                                <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                <span>Email:</span>
                                <span className="text-slate-200 font-medium">{targetEmail}</span>
                              </p>
                            )}

                            {googleFileName && (
                              <p className="flex items-center gap-1.5 truncate">
                                <HardDrive className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span>Connected Drive File:</span>
                                <span className="text-emerald-300 font-medium truncate">
                                  {googleFileName}
                                </span>
                              </p>
                            )}

                            <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
                              <Calendar className="w-3 h-3 text-slate-500 shrink-0" />
                              <span>
                                Deployed on{' '}
                                {new Date(dep.created_at).toLocaleDateString([], {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 pt-0.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProceedToStep2(dep);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15 border border-slate-800 hover:border-indigo-500/30 transition-colors"
                            title="Edit & fill inputs for this instance"
                            aria-label={`Edit Instance #${idx + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="radio"
                            name="selectedDeployment"
                            checked={isSelected}
                            onChange={() => setSelectedDeploymentId(dep.id)}
                            className="w-4 h-4 text-indigo-600 focus:ring-0 bg-slate-900 border-slate-700"
                          />
                        </div>
                      </div>

                      {/* Webhook URL Endpoint for this instance */}
                      {depWebhookUrl && (
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[10px]">
                          <span className="font-mono text-cyan-400/80 truncate select-all flex-1">
                            {depWebhookUrl}
                          </span>
                          <span className="text-slate-500 font-mono shrink-0">Dedicated Webhook</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Selected Instance Configuration Deep-Dive Preview */}
              {selectedDeployment && (
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Configuration Details for Instance #{selectedIndex + 1}</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-mono">
                      Active Instance Data
                    </span>
                  </div>

                  {activeWebhookUrl && (
                    <div className="space-y-1 pt-0.5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                        Instance Inbound Webhook Endpoint
                      </span>
                      <div className="flex items-center gap-2 p-1.5 pl-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <code className="text-xs font-mono text-cyan-300 truncate flex-1 select-all">
                          {activeWebhookUrl}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyWebhook}
                          className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs transition-colors shrink-0 flex items-center gap-1"
                        >
                          {copiedWebhook ? (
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
                    </div>
                  )}

                  {Object.keys(selectedDeployment.config_data || {}).length > 0 && (
                    <div className="pt-2">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                        Saved Deployment Parameters
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        {Object.entries(selectedDeployment.config_data || {}).map(([k, v]) => (
                          <div
                            key={k}
                            className="p-2 rounded-lg bg-slate-900/60 border border-slate-800/80"
                          >
                            <span className="text-slate-400 font-mono text-[10px] uppercase flex items-center gap-1">
                              {(k.includes('google_file') || k === 'drive_file_mode' || k === 'file_access_choice') && (
                                <HardDrive className="w-3 h-3 text-emerald-400 shrink-0" />
                              )}
                              {(k.includes('gmail') || (k === 'email_service' && String(v) === 'gmail')) && (
                                <img
                                  src="/google/Gmail_Logo_512px.webp"
                                  alt="Gmail"
                                  className="w-3 h-3 object-contain shrink-0"
                                />
                              )}
                              <span>{k}</span>
                            </span>
                            <span className="text-slate-200 truncate block mt-0.5">
                              {String(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* =========================================================================
             * STEP 2: Fill Tool Inputs & Execute
             * ========================================================================= */
            <form onSubmit={handleRunAgent} className="space-y-6">
              {/* Top Banner showing Selected Instance Context */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-md bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-white font-bold block truncate">
                      Running with Instance #{selectedIndex + 1} (ID: {selectedDeployment?.id})
                    </span>
                    <span className="text-slate-400 text-[10px] flex items-center gap-1.5 truncate">
                      <span>{selectedDeployment?.google_email || 'Default identity'}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 capitalize">
                        {selectedDeployment?.email_service === 'gmail' && (
                          <img
                            src="/google/Gmail_Logo_512px.webp"
                            alt="Gmail"
                            className="w-3 h-3 object-contain shrink-0"
                          />
                        )}
                        {(selectedDeployment?.email_service || 'company_email').replace('_', ' ')}
                      </span>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-indigo-300 text-[11px] font-medium border border-indigo-500/30 transition-colors shrink-0"
                >
                  Change Instance
                </button>
              </div>

              {/* Google OAuth & File Permissions (Same reusable GoogleAuthIntegrationSection) */}
              {(hasDriveProducts || hasGmailProduct) && (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <GoogleAuthIntegrationSection
                    key={`exec-google-auth-${selectedDeployment?.id}`}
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
                    setPickedGoogleFile={(doc) => {
                      setPickedGoogleFile(doc);
                      if (!selectedDeployment) return;
                      setDeployments((prev) =>
                        prev.map((d) => {
                          if (d.id !== selectedDeployment.id) return d;
                          const nextConfig = { ...(d.config_data || {}) };
                          if (doc) {
                            nextConfig.google_file_id = doc.id;
                            nextConfig.google_file_name = doc.name;
                            nextConfig.google_file_mime = doc.mimeType;
                            nextConfig.google_file_url = doc.url;
                          } else {
                            delete nextConfig.google_file_id;
                            delete nextConfig.google_file_name;
                            delete nextConfig.google_file_mime;
                            delete nextConfig.google_file_url;
                          }
                          return {
                            ...d,
                            drive_file_mode: doc ? 'granular_picker' : d.drive_file_mode,
                            config_data: nextConfig,
                          };
                        })
                      );
                    }}
                    drivePickerMimeTypes="application/vnd.google-apps.spreadsheet"
                    showGmailSection={hasGmailProduct}
                    showDriveSection={hasDriveProducts}
                    preserveInitialChoices={true}
                    onAuthValidityChange={(valid) => setIsAuthValid(valid)}
                  />
                </div>
              )}

              {/* Human-in-the-Loop (HITL) Gatekeeper Flag */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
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
                      Pause automated runs and inbound webhooks before external actions until you approve.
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

              {/* Completion Email Notification Flag (editable for this run) */}
              <CompletionEmailToggle
                enabled={notifyOnCompletion}
                onToggle={() => setNotifyOnCompletion((prev) => !prev)}
                description="Send an email to you (the deployer) when this tool finishes executing the task."
              />

              {/* Schema Inputs Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <span>Tool Execution Inputs</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Fill in the required inputs for this specific automation run.
                    </p>
                  </div>
                  {requiredKeys.length > 0 && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        areAllRequiredFieldsFilled
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30 font-semibold'
                      }`}
                    >
                      {requiredKeys.length - missingRequiredKeys.length}/{requiredKeys.length} required
                      filled
                    </span>
                  )}
                </div>

                {Object.keys(properties).length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
                    This tool has no custom schema parameters defined. You can execute directly with the selected instance.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    {Object.entries(properties).map(([key, prop]) => {
                      const isRequired = requiredKeys.includes(key);
                      const val = executeValues[key];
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
                              {isRequired && <span className="text-rose-400 font-bold">*</span>}
                            </label>
                            {isRequired && (
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border transition-colors ${
                                  isFilled
                                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                }`}
                              >
                                {isFilled ? 'Filled ✓' : 'Required'}
                              </span>
                            )}
                          </div>

                          {prop.type === 'boolean' ? (
                            <label className="flex items-center gap-2 cursor-pointer mt-1">
                              <input
                                type="checkbox"
                                checked={!!executeValues[key]}
                                onChange={(e) =>
                                  setExecuteValues((prev) => ({
                                    ...prev,
                                    [key]: e.target.checked,
                                  }))
                                }
                                className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                              />
                              <span className="text-xs text-slate-300">Enable</span>
                            </label>
                          ) : isFileProperty(key, prop) ? (
                            /* File Upload Field */
                            <div className="space-y-2 mt-1">
                              {manualPathModes[key] ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] text-slate-400">
                                      File path or URL:
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setManualPathModes((prev) => ({ ...prev, [key]: false }))
                                      }
                                      className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium underline"
                                    >
                                      Switch to File Upload
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    value={
                                      typeof executeValues[key] === 'string'
                                        ? executeValues[key]
                                        : executeValues[key]?.name || executeValues[key]?.data || ''
                                    }
                                    onChange={(e) =>
                                      setExecuteValues((prev) => ({
                                        ...prev,
                                        [key]: e.target.value,
                                      }))
                                    }
                                    onBlur={() =>
                                      setTouchedFields((prev) => ({ ...prev, [key]: true }))
                                    }
                                    placeholder={`Enter ${prop.title || key} path or URL...`}
                                    className={`w-full px-3 py-2 rounded-xl text-xs transition-colors focus:outline-none ${
                                      isMissing && touchedFields[key]
                                        ? 'bg-rose-950/20 border border-rose-500/80 text-white placeholder:text-rose-300/40 ring-1 ring-rose-500/30 focus:border-rose-500'
                                        : 'bg-slate-900 border border-slate-700/80 text-slate-200 focus:border-indigo-500'
                                    }`}
                                  />
                                </div>
                              ) : (() => {
                                const rawVal = executeValues[key];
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
                                  /* File Attached Preview List */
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
                                              <p className="text-xs font-semibold text-slate-100 truncate max-w-[200px]" title={fileItem.name}>
                                                {fileItem.name}
                                              </p>
                                              <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] text-slate-400">
                                                  {fileItem.size ? formatFileSize(fileItem.size) : 'Ready'}
                                                </span>
                                                <span className="text-[10px] text-emerald-400 font-medium">
                                                  ✓ Ready to process
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => handleRemoveFileItem(key, fIdx)}
                                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                              title="Remove this file"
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
                                          accept={
                                            (prop.title || key).toLowerCase().includes('image') ||
                                            (prop.format || '').toLowerCase() === 'image'
                                              ? 'image/*'
                                              : 'image/*,.pdf,.doc,.docx,.txt,.csv'
                                          }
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
                                      htmlFor={`exec-file-upload-${key}`}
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
                                          : isMissing && touchedFields[key]
                                          ? 'border-rose-500/80 bg-rose-950/20 ring-1 ring-rose-500/30'
                                          : 'border-slate-700/80 hover:border-indigo-500/60 bg-slate-900/60 hover:bg-slate-900'
                                      }`}
                                    >
                                      <input
                                        id={`exec-file-upload-${key}`}
                                        type="file"
                                        multiple
                                        accept={
                                          (prop.title || key).toLowerCase().includes('image') ||
                                          (prop.format || '').toLowerCase() === 'image'
                                            ? 'image/*'
                                            : 'image/*,.pdf,.doc,.docx,.txt,.csv'
                                        }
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
                                        <span className="text-indigo-400 hover:underline">
                                          Click to upload
                                        </span>{' '}
                                        or drag and drop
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
                                        onClick={() =>
                                          setManualPathModes((prev) => ({ ...prev, [key]: true }))
                                        }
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
                              value={executeValues[key] !== undefined ? executeValues[key] : ''}
                              onChange={(e) =>
                                setExecuteValues((prev) => ({
                                  ...prev,
                                  [key]:
                                    prop.type === 'number'
                                      ? e.target.value === ''
                                        ? ''
                                        : Number(e.target.value)
                                      : e.target.value,
                                }))
                              }
                              onBlur={() =>
                                setTouchedFields((prev) => ({ ...prev, [key]: true }))
                              }
                              placeholder={`Enter ${prop.title || key}...`}
                              required={isRequired}
                              className={`w-full px-3 py-2 rounded-xl text-xs transition-colors focus:outline-none ${
                                isMissing && touchedFields[key]
                                  ? 'bg-rose-950/20 border border-rose-500/80 text-white placeholder:text-rose-300/40 ring-1 ring-rose-500/30 focus:border-rose-500'
                                  : 'bg-slate-900 border border-slate-700/80 text-slate-200 focus:border-indigo-500'
                              }`}
                            />
                          )}

                          {isMissing && touchedFields[key] && (
                            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-rose-400 font-medium">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>This field is required to execute the tool.</span>
                            </div>
                          )}

                          {prop.description && !(isMissing && touchedFields[key]) && (
                            <p className="text-[11px] text-slate-400 mt-1">{prop.description}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Optional Advanced Runtime JSON Payload Trigger */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAdvancedPayload((prev) => !prev)}
                  className="w-full flex items-center justify-between p-3 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <span className="flex items-center gap-1.5 font-medium">
                    <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Raw JSON Execution Payload (Advanced Override)</span>
                  </span>
                  {showAdvancedPayload ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showAdvancedPayload && (
                  <div className="p-3 pt-0 border-t border-slate-800/80 space-y-2">
                    <p className="text-[11px] text-slate-400">
                      Optionally provide extra runtime payload keys. These merge into LangGraph input state alongside the filled inputs.
                    </p>
                    <textarea
                      rows={3}
                      value={runtimePayload}
                      onChange={(e) => setRuntimePayload(e.target.value)}
                      placeholder='{ "custom_key": "custom_value" }'
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>
                )}
              </div>

              {executionError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2 text-rose-300 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{executionError}</span>
                </div>
              )}

              {/* Step 2 Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveDeploymentChanges}
                  disabled={isSavingDeployment || isRunning || !isAuthValid}
                  className="px-4 py-3 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all shrink-0 active:scale-[0.99]"
                >
                  {isSavingDeployment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Deployment Changes</span>
                    </>
                  )}
                </button>

                <button
                  type="submit"
                  disabled={isRunning || isSavingDeployment || !areAllRequiredFieldsFilled || !isAuthValid}
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-[0.99]"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Executing Workflow...</span>
                    </>
                  ) : !isAuthValid ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-amber-300" />
                      <span>Verify Google Permissions or Toggle Off</span>
                    </>
                  ) : !areAllRequiredFieldsFilled ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-amber-300" />
                      <span>
                        Fill Required Inputs to Execute ({missingRequiredKeys.length} Missing)
                      </span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Execute Tool with Instance #{selectedIndex + 1}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* HITL Interrupt Section: Pending Human Approval */}
          {executionResponse?.status === 'pending_human_approval' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-200">
                    Human Authorization Required (HITL)
                  </h3>
                  <p className="text-xs text-amber-300/80">
                    Execution halted before executing external side-effects. Please review and approve.
                  </p>
                </div>
              </div>

              {executionResponse.plans && executionResponse.plans.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                    Planned Execution Actions
                  </span>
                  <pre className="text-slate-300 text-[11px] overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(executionResponse.plans, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleDecision('approve')}
                  disabled={isDeciding}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition-all"
                >
                  {isDeciding ? 'Submitting Approval...' : 'Approve & Resume Flow'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision('reject')}
                  disabled={isDeciding}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600/80 hover:bg-rose-600 disabled:opacity-50 text-white text-xs font-bold transition-all"
                >
                  Reject &amp; Terminate
                </button>
              </div>
            </motion.div>
          )}

          {/* Execution Result Summary View */}
          {executionResponse && executionResponse.status !== 'pending_human_approval' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {executionResponse.status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  <span className="text-xs font-bold text-white capitalize">
                    Execution {executionResponse.status}
                  </span>
                </div>
                {executionResponse.thread_id && (
                  <span className="text-[10px] font-mono text-slate-400">
                    Thread: {executionResponse.thread_id.substring(0, 8)}...
                  </span>
                )}
              </div>

              {executionResponse.result?.summary && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  {executionResponse.result.summary}
                </p>
              )}

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
                  Full Pipeline Result
                </span>
                <pre className="text-slate-300 text-[11px] overflow-x-auto whitespace-pre-wrap max-h-48">
                  {JSON.stringify(executionResponse.result || executionResponse, null, 2)}
                </pre>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setExecutionResponse(null);
                    setExecutionError(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition-colors"
                >
                  Run Again with Different Inputs
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Modal Footer (Step 1 Next Button or Step 2 Close) */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Close
          </button>

          {step === 1 && deployments.length > 0 && (
            <button
              type="button"
              onClick={() => handleProceedToStep2()}
              disabled={!selectedDeployment}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.99]"
            >
              <span>Next: Fill Inputs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useGoogleLogin, useGoogleOAuth } from '@react-oauth/google';
import { apiClient } from '@/lib/api-client';
import { GooglePickerDoc } from '@/lib/types';
import { isProductGranted } from './GoogleOAuthConsentButton';
import { GoogleDrivePicker } from './GoogleDrivePicker';
import { appToast } from '@/lib/toast';
import {
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Check,
  HardDrive,
  FolderOpen,
} from 'lucide-react';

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

interface MissingProductItem {
  id: string;
  name: string;
  scope: string;
}

export type GmailAuthMode = 'company_email' | 'oauth' | 'app_password';

export interface GoogleAuthIntegrationSectionProps {
  userId: string;
  // Dynamic universal products array
  products?: string[];
  // Custom icon URLs override map (productId -> image/svg URL)
  customIconUrls?: Record<string, string>;

  // Gmail delivery state
  emailChoice?: GmailAuthMode;
  setEmailChoice?: (val: GmailAuthMode) => void;
  appEmail?: string;
  setAppEmail?: (val: string) => void;
  appPassword?: string;
  setAppPassword?: (val: string) => void;

  // Drive Picker state
  drivePickerEnabled?: boolean;
  setDrivePickerEnabled?: (val: boolean) => void;
  pickedGoogleFile?: GooglePickerDoc | null;
  setPickedGoogleFile?: (file: GooglePickerDoc | null) => void;
  drivePickerMimeTypes?: string;

  // Generic toggles map for other products: productId -> boolean
  enabledProducts?: Record<string, boolean>;
  setEnabledProducts?: (val: Record<string, boolean> | ((prev: Record<string, boolean>) => Record<string, boolean>)) => void;

  // Visibility flags (if not specifying products array)
  showGmailSection?: boolean;
  showDriveSection?: boolean;

  onAuthValidityChange?: (isValid: boolean) => void;
  preserveInitialChoices?: boolean;
  hasSavedAppPassword?: boolean;
  className?: string;
}

export function GoogleAuthIntegrationSection({
  userId,
  products,
  customIconUrls = {},
  // Gmail states (defaulting to company_email if nothing is selected)
  emailChoice = 'company_email',
  setEmailChoice,
  appEmail = '',
  setAppEmail,
  appPassword = '',
  setAppPassword,
  // Drive Picker states
  drivePickerEnabled = true,
  setDrivePickerEnabled,
  pickedGoogleFile = null,
  setPickedGoogleFile,
  drivePickerMimeTypes = '',
  // Generic products toggle map
  enabledProducts = {},
  setEnabledProducts,
  showGmailSection = true,
  showDriveSection = true,
  onAuthValidityChange,
  preserveInitialChoices = false,
  hasSavedAppPassword = false,
  className = '',
}: GoogleAuthIntegrationSectionProps) {
  const { clientId } = useGoogleOAuth();
  const isClientIdConfigured = Boolean(clientId && clientId !== 'google-oauth-unconfigured');

  const [isChecking, setIsChecking] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [accountEmail, setAccountEmail] = useState<string>('');
  const [grantedScopes, setGrantedScopes] = useState<string[]>([]);
  const [grantedProducts, setGrantedProducts] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Track whether the user has manually interacted with the toggle switches in this session
  const userTouchedEmailToggleRef = React.useRef(false);
  const userTouchedDriveToggleRef = React.useRef(false);

  // Sync user status from backend
  const checkStatus = useCallback(async () => {
    if (!userId || userId === 'guest_user') {
      setIsChecking(false);
      return;
    }
    try {
      const res = await apiClient.getGoogleOAuthStatus(userId);
      setIsConnected(res.connected);
      const scopes = res.granted_scopes || [];
      const productsList = res.granted_products || [];
      setGrantedScopes(scopes);
      setGrantedProducts(productsList);
      if (res.connected && res.email) {
        setAccountEmail(res.email);
      } else {
        setAccountEmail('');
      }

      // Automatically turn ON toggle for permissions that are already verified/granted (if user hasn't manually modified it)
      const isGmailGranted = isProductGranted('gmail', productsList, scopes);
      const isDriveGranted = isProductGranted('drive_picker', productsList, scopes);

      if (isGmailGranted && !userTouchedEmailToggleRef.current && setEmailChoice && !preserveInitialChoices) {
        setEmailChoice('oauth');
      }
      if (isDriveGranted && !userTouchedDriveToggleRef.current && setDrivePickerEnabled && !preserveInitialChoices) {
        setDrivePickerEnabled(true);
      }
    } catch (err: any) {
      console.warn('Could not verify Google OAuth status:', err);
    } finally {
      setIsChecking(false);
    }
  }, [userId, setEmailChoice, setDrivePickerEnabled, preserveInitialChoices]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  // Determine active product permissions:
  // Strictly map all Google Drive products & file types (sheets, docs, drive, slides, forms, etc.) to 'drive_picker'
  // Strictly map Gmail to 'gmail'
  const hasDrivePicker = useMemo(() => {
    if (products && Array.isArray(products) && products.length > 0) {
      return products.some((p) => isDriveFileTypeOrProduct(p));
    }
    return Boolean(showDriveSection);
  }, [products, showDriveSection]);

  const hasGmail = useMemo(() => {
    if (products && Array.isArray(products) && products.length > 0) {
      return products.some((p) => isGmailProduct(p));
    }
    return Boolean(showGmailSection);
  }, [products, showGmailSection]);

  // Check product verification status
  const isProductVerified = useCallback(
    (productKey: string) => {
      return isProductGranted(productKey, grantedProducts, grantedScopes);
    },
    [grantedProducts, grantedScopes]
  );

  const isDriveVerified = isProductVerified('drive_picker');
  const isGmailVerified = isProductVerified('gmail');

  // Determine which permissions currently seek OAuth:
  // - If toggled OFF, it is removed from the button and consent screen.
  // - If already granted, it is not needed and not requested.
  const missingOAuthProducts = useMemo(() => {
    const missing: MissingProductItem[] = [];

    // 1. Google Drive Picker permission
    if (hasDrivePicker && drivePickerEnabled) {
      if (!isProductVerified('drive_picker')) {
        missing.push({
          id: 'drive_picker',
          name: 'Google Drive File Picker',
          scope: 'https://www.googleapis.com/auth/drive.file',
        });
      }
    }

    // 2. Gmail permission (requested only if OAuth mode is active)
    if (hasGmail && emailChoice === 'oauth') {
      if (!isProductVerified('gmail')) {
        missing.push({
          id: 'gmail',
          name: 'Gmail',
          scope: 'https://www.googleapis.com/auth/gmail.send',
        });
      }
    }

    return missing;
  }, [hasDrivePicker, drivePickerEnabled, hasGmail, emailChoice, isProductVerified]);

  // Dynamic scope construction: ONLY request scopes for products not already granted and currently toggled ON
  const dynamicScope = useMemo(() => {
    const scopes = ['https://www.googleapis.com/auth/userinfo.email', 'openid'];
    missingOAuthProducts.forEach((p) => {
      if (p.scope) scopes.push(p.scope);
    });
    return Array.from(new Set(scopes)).join(' ');
  }, [missingOAuthProducts]);

  const needsVerification = missingOAuthProducts.length > 0;

  // Compute overall auth validity
  const isAuthValid = useMemo(() => {
    // 1. Gmail validation:
    if (hasGmail) {
      if (emailChoice === 'oauth' && !isProductVerified('gmail')) return false;
      if (emailChoice === 'app_password' && (!appEmail.trim() || (!hasSavedAppPassword && !appPassword.trim()))) return false;
    }

    // 2. Drive Picker validation:
    if (hasDrivePicker && drivePickerEnabled) {
      if (!isProductVerified('drive_picker')) return false;
    }

    return true;
  }, [
    hasGmail,
    emailChoice,
    isProductVerified,
    appEmail,
    appPassword,
    hasSavedAppPassword,
    hasDrivePicker,
    drivePickerEnabled,
  ]);

  useEffect(() => {
    if (onAuthValidityChange) {
      onAuthValidityChange(isAuthValid);
    }
  }, [isAuthValid, onAuthValidityChange]);

  // Google OAuth Login Trigger
  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    scope: dynamicScope,
    onSuccess: async (codeResponse) => {
      setIsConnecting(true);
      setErrorMessage(null);
      try {
        const exchangeRes = await apiClient.exchangeGoogleAuthCode(userId, codeResponse.code);
        if (exchangeRes.success) {
          setIsConnected(true);
          const email = exchangeRes.email || '';
          setAccountEmail(email);
          setGrantedScopes(exchangeRes.granted_scopes || []);
          setGrantedProducts(exchangeRes.granted_products || []);

          appToast.success('Google Permissions Verified', {
            description: `Successfully authorized permissions for ${email}.`,
          });
        } else {
          const err = exchangeRes.error || 'Failed to complete Google authorization.';
          setErrorMessage(err);
          appToast.error('Verification Failed', { description: err });
        }
      } catch (err: any) {
        const msg = err.message || 'Error exchanging authorization code with backend.';
        setErrorMessage(msg);
        appToast.error('Authorization Error', { description: msg });
      } finally {
        setIsConnecting(false);
      }
    },
    onError: (errorResponse) => {
      setIsConnecting(false);
      if (errorResponse.error && errorResponse.error !== 'access_denied') {
        const msg = errorResponse.error_description || errorResponse.error;
        setErrorMessage(msg);
        appToast.error('Google Sign-In Error', { description: msg });
      }
    },
    onNonOAuthError: (nonOAuthError) => {
      setIsConnecting(false);
      if (nonOAuthError.type === 'popup_failed_to_open') {
        const msg = 'Google consent popup was blocked by browser. Please allow popups and try again.';
        setErrorMessage(msg);
        appToast.warning('Popup Blocked', { description: msg });
      }
    },
  });

  const handleStartVerification = () => {
    setErrorMessage(null);
    setIsConnecting(true);
    try {
      googleLogin();
    } catch (err: any) {
      setIsConnecting(false);
      setErrorMessage(err.message || 'Failed to launch Google consent window.');
    }
  };

  const hasAnyActiveVerified =
    (hasDrivePicker && drivePickerEnabled && isDriveVerified) ||
    (hasGmail && emailChoice === 'oauth' && isGmailVerified);

  // If tool has neither Drive file types nor Gmail, don't show Google permissions section
  if (!hasDrivePicker && !hasGmail) {
    return null;
  }

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Configuration Missing Alert */}
      {!isClientIdConfigured && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <span className="font-semibold text-amber-200 block">Google Client ID Missing</span>
            <p className="text-amber-300/80 leading-relaxed text-[11px]">
              Set <code className="px-1 py-0.5 rounded bg-black/40 font-mono text-amber-300">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in{' '}
              <code className="px-1 py-0.5 rounded bg-black/40 font-mono text-amber-300">frontend/.env.local</code> to enable Google OAuth.
            </p>
          </div>
        </div>
      )}

      {/* 1. GOOGLE DRIVE PICKER PERMISSION CARD (For all Drive file types and Drive product) */}
      {hasDrivePicker && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              <span>Google Drive Picker Permission</span>
            </h4>
            {drivePickerEnabled && isDriveVerified && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-semibold shadow-sm">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Verified Active</span>
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400">
            Safe granular per-file authorization for Google Drive files and spreadsheets you explicitly choose.
          </p>

          <div
            className={`p-3.5 rounded-xl border transition-all ${
              isDriveVerified && drivePickerEnabled
                ? 'bg-emerald-950/20 border-emerald-500 ring-1 ring-emerald-500/50 shadow-md shadow-emerald-950/30'
                : drivePickerEnabled
                ? 'bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/50'
                : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 pr-2">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 shrink-0 mt-0.5">
                  <HardDrive className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-white block">
                      Google Drive Picker (<code className="text-indigo-300 font-mono text-[10px]">drive.file</code>)
                    </span>
                    {isDriveVerified ? (
                      drivePickerEnabled ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Granted</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
                          <Check className="w-3 h-3 text-slate-400" />
                          <span>Granted (Disabled)</span>
                        </span>
                      )
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Grants access only to specific files you select via Google Picker. No broad Drive access requested.
                  </p>
                </div>
              </div>

              {/* Toggle Switch: Priority to user command */}
              <button
                type="button"
                role="switch"
                aria-checked={drivePickerEnabled}
                onClick={() => {
                  userTouchedDriveToggleRef.current = true;
                  if (setDrivePickerEnabled) {
                    setDrivePickerEnabled(!drivePickerEnabled);
                  }
                }}
                className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  drivePickerEnabled
                    ? isDriveVerified
                      ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                      : 'bg-indigo-600'
                    : 'bg-slate-800 border-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    drivePickerEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* If Drive Picker is enabled */}
            {drivePickerEnabled && (
              <div className="mt-3 pt-3 border-t border-slate-800">
                {isDriveVerified ? (
                  <GoogleDrivePicker
                    userId={userId}
                    viewMimeTypes={drivePickerMimeTypes || ''}
                    supportDrives={true}
                    showUploadView={false}
                    buttonLabel="Select File from Google Drive"
                    selectedFile={pickedGoogleFile || null}
                    onFilePicked={(doc) => {
                      if (doc.mimeType === 'application/vnd.google-apps.folder' || (doc as any).type === 'folder') {
                        appToast.error('Invalid Selection', {
                          description: 'Folders cannot be selected. Please choose a file from Google Drive.',
                        });
                        return;
                      }
                      if (setPickedGoogleFile) setPickedGoogleFile(doc);
                      appToast.success('Google Drive File Selected', {
                        description: `Connected "${doc.name}" to this deployment.`,
                      });
                    }}
                    onClearSelection={() => {
                      if (setPickedGoogleFile) setPickedGoogleFile(null);
                    }}
                  />
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Verify Google authorization below to open the Drive Picker file selector.</span>
                  </div>
                )}
              </div>
            )}

            {/* If Drive Picker is toggled OFF by user */}
            {!drivePickerEnabled && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
                <span>
                  {isDriveVerified
                    ? 'Google Drive Picker toggled off by user. Google Drive integration disabled for this deployment (Google OAuth permission will be bypassed).'
                    : 'Google Drive Picker disabled for this deployment.'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. GMAIL PERMISSION CARD (In same UI with toggle button) */}
      {hasGmail && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <img
                src="/google/Gmail_Logo_512px.webp"
                alt="Gmail"
                className="w-4 h-4 object-contain shrink-0"
              />
              <span>Gmail Permission</span>
            </h4>
            {emailChoice === 'oauth' && isGmailVerified && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-semibold shadow-sm">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Verified Active</span>
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400">
            Direct read and send operations on Gmail for automated email notifications and alerts.
          </p>

          <div
            className={`p-3.5 rounded-xl border transition-all ${
              isGmailVerified && emailChoice === 'oauth'
                ? 'bg-emerald-950/20 border-emerald-500 ring-1 ring-emerald-500/50 shadow-md shadow-emerald-950/30'
                : emailChoice === 'oauth'
                ? 'bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/50'
                : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 pr-2">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 shrink-0 mt-0.5">
                  <img
                    src="/google/Gmail_Logo_512px.webp"
                    alt="Gmail"
                    className="w-5 h-5 object-contain shrink-0"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-white block">
                      Gmail (<code className="text-indigo-300 font-mono text-[10px]">gmail.send</code>)
                    </span>
                    {isGmailVerified ? (
                      emailChoice === 'oauth' ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Granted</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
                          <Check className="w-3 h-3 text-slate-400" />
                          <span>Granted (Disabled)</span>
                        </span>
                      )
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Authorize sending emails directly from your verified Gmail account.
                  </p>
                </div>
              </div>

              {/* Toggle Switch: Priority to user command */}
              <button
                type="button"
                role="switch"
                aria-checked={emailChoice === 'oauth'}
                onClick={() => {
                  userTouchedEmailToggleRef.current = true;
                  if (setEmailChoice) {
                    setEmailChoice(emailChoice === 'oauth' ? 'company_email' : 'oauth');
                  }
                }}
                className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  emailChoice === 'oauth'
                    ? isGmailVerified
                      ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                      : 'bg-indigo-600'
                    : 'bg-slate-800 border-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    emailChoice === 'oauth' ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* When toggled ON (oauth) */}
            {emailChoice === 'oauth' && (
              <div className="mt-3 pt-3 border-t border-slate-800">
                {isGmailVerified ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>Personal Gmail sending authorized for {accountEmail || 'your account'}.</span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Verify Google authorization below to grant personal Gmail sending permissions.</span>
                  </div>
                )}
              </div>
            )}

            {/* When toggled OFF: note explaining company email fallback + option for app password */}
            {emailChoice !== 'oauth' && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
                <span>
                  {emailChoice === 'app_password'
                    ? 'Using custom Google App Password (SMTP).'
                    : isGmailVerified
                    ? 'Gmail OAuth toggled off by user. Outbound emails will strictly use Company Email (Google OAuth permission will be bypassed).'
                    : 'Gmail OAuth toggled off. Outbound emails will use Company Email (no Google consent screen required).'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    userTouchedEmailToggleRef.current = true;
                    setEmailChoice && setEmailChoice(emailChoice === 'app_password' ? 'company_email' : 'app_password');
                  }}
                  className="text-indigo-400 hover:text-indigo-300 underline font-medium ml-2 shrink-0"
                >
                  {emailChoice === 'app_password' ? 'Use Company Email' : 'Use App Password instead'}
                </button>
              </div>
            )}

            {emailChoice === 'app_password' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-slate-800">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Google Email *
                  </label>
                  <input
                    type="email"
                    value={appEmail}
                    onChange={(e) => setAppEmail && setAppEmail(e.target.value)}
                    placeholder="user@gmail.com"
                    required
                    className={`w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border text-xs text-white focus:outline-none transition-colors ${
                      !appEmail.trim()
                        ? 'border-rose-500/70 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-indigo-500'
                    }`}
                  />
                  {!appEmail.trim() && (
                    <span className="text-[10px] text-rose-400 mt-1 block">Email required</span>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    {hasSavedAppPassword ? 'Change App Password' : '16-Character App Password *'}
                  </label>
                  <input
                    type="password"
                    value={appPassword}
                    onChange={(e) => setAppPassword && setAppPassword(e.target.value)}
                    placeholder={hasSavedAppPassword ? 'Enter new app password (optional)' : 'xxxx xxxx xxxx xxxx'}
                    required={!hasSavedAppPassword}
                    autoComplete="new-password"
                    className={`w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border text-xs text-white focus:outline-none transition-colors ${
                      !hasSavedAppPassword && !appPassword.trim()
                        ? 'border-rose-500/70 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-indigo-500'
                    }`}
                  />
                  {!hasSavedAppPassword && !appPassword.trim() && (
                    <span className="text-[10px] text-rose-400 mt-1 block">Password required</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. 1-CLICK VERIFICATION BUTTON (Shown ONLY when permissions are toggled ON and not yet granted) */}
      {needsVerification ? (
        <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-indigo-950/60 border border-indigo-500/40 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Google Authorization Needed
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {missingOAuthProducts.map((p) => (
                <span
                  key={p.id}
                  className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1"
                >
                  {p.id === 'gmail' ? (
                    <img
                      src="/google/Gmail_Logo_512px.webp"
                      alt="Gmail"
                      className="w-3 h-3 object-contain shrink-0"
                    />
                  ) : (
                    <HardDrive className="w-3 h-3 text-amber-400 shrink-0" />
                  )}
                  <span>+{p.name}</span>
                </span>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-300 leading-relaxed">
            {missingOAuthProducts.length > 1
              ? `Click below to verify ${missingOAuthProducts.map((p) => p.name).join(' and ')} together in one single Google consent screen.`
              : `Authorize ${missingOAuthProducts[0]?.name} access for your Google account.`}
          </p>

          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center gap-2 text-xs text-rose-300">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleStartVerification}
            disabled={isConnecting || !isClientIdConfigured}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.99]"
          >
            {isConnecting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Waiting for Google Consent Window...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  {missingOAuthProducts.length > 1
                    ? `Verify Both with Google in One Click (${missingOAuthProducts.length} Permissions)`
                    : `Authorize ${missingOAuthProducts[0]?.name} with Google`}
                </span>
                <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
              </>
            )}
          </button>
        </div>
      ) : hasAnyActiveVerified ? (
        /* If we have already permission for all active selections, show this info only */
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-semibold text-emerald-300 block">
                Google Permissions Active &amp; Verified
              </span>
              <span className="text-[11px] text-emerald-400/80 font-mono truncate block">
                {accountEmail || 'Authorized Account'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {hasDrivePicker && drivePickerEnabled && isDriveVerified && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>Drive Picker ✓</span>
              </span>
            )}
            {hasGmail && emailChoice === 'oauth' && isGmailVerified && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <img
                  src="/google/Gmail_Logo_512px.webp"
                  alt="Gmail"
                  className="w-3 h-3 object-contain shrink-0"
                />
                <span>Gmail ✓</span>
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

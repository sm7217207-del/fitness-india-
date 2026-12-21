import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_CMS_CONFIG,
  mergeWithDefaultCmsConfig,
} from '../data/defaultCmsConfig';
import type { SiteCmsConfig } from '../types/cms';

export interface AdminStatusInfo {
  configured: boolean;
  envConfigured: boolean;
  emailConfigured: boolean;
  maskedNotifyEmail: string;
}

export interface PendingOtpChallenge {
  challengeId: string;
  maskedEmail: string;
  userId: string;
}

interface CmsContextValue {
  config: SiteCmsConfig;
  savedConfig: SiteCmsConfig;
  setDraftConfig: React.Dispatch<React.SetStateAction<SiteCmsConfig>>;
  hasUnsavedChanges: boolean;
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: number | null;
  autoSaveError: string | null;
  adminToken: string | null;
  adminUserId: string | null;
  adminStatus: AdminStatusInfo;
  pendingOtpChallenge: PendingOtpChallenge | null;
  refreshAdminStatus: () => Promise<void>;
  setupAdmin: (userId: string, password: string) => Promise<void>;
  loginAdmin: (userId: string, password: string) => Promise<void>;
  requestEmailOtpLogin: (userId: string) => Promise<void>;
  verifyEmailOtp: (otp: string) => Promise<void>;
  resendEmailOtp: () => Promise<void>;
  cancelOtpChallenge: () => void;
  sendTestSecurityEmail: () => Promise<string>;
  logoutAdmin: () => Promise<void>;
  changeCredentials: (
    currentPassword: string,
    newUserId: string,
    newPassword: string
  ) => Promise<void>;
  saveConfig: (nextConfig?: SiteCmsConfig) => Promise<void>;
  resetToDefault: () => Promise<void>;
  discardDraftChanges: () => void;
  uploadMediaFile: (file: File) => Promise<string>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function applyThemeCssVariables(theme: SiteCmsConfig['theme']) {
  const root = document.documentElement;
  root.style.setProperty('--rf-bg', theme.background);
  root.style.setProperty('--rf-surface', theme.surface);
  root.style.setProperty('--rf-surface-alt', theme.surfaceAlt);
  root.style.setProperty('--rf-crimson', theme.crimson);
  root.style.setProperty('--rf-gold', theme.gold);
  root.style.setProperty('--rf-text', theme.textPrimary);
  root.style.setProperty('--rf-muted', theme.textMuted);
}

const EXTENSION_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm',
  mov: 'video/quicktime',
  ogv: 'video/ogg',
};

function inferUploadMimeType(file: File): string {
  if (file.type && file.type.trim().length > 0) {
    return file.type;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_TO_MIME[ext] || 'application/octet-stream';
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [savedConfig, setSavedConfig] = useState<SiteCmsConfig>(() =>
    structuredClone(DEFAULT_CMS_CONFIG)
  );
  const [config, setConfig] = useState<SiteCmsConfig>(() =>
    structuredClone(DEFAULT_CMS_CONFIG)
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [autoSaveError, setAutoSaveError] = useState<string | null>(null);

  // Kept strictly in React memory — never persisted to localStorage/sessionStorage
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);
  const [pendingOtpChallenge, setPendingOtpChallenge] =
    useState<PendingOtpChallenge | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatusInfo>({
    configured: true,
    envConfigured: false,
    emailConfigured: false,
    maskedNotifyEmail: 'sm7***07@gmail.com',
  });

  const latestConfigRef = useRef<SiteCmsConfig>(config);
  latestConfigRef.current = config;

  const refreshAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminStatusInfo;
        setAdminStatus(data);
      }
    } catch {
      // ignore transient network failures
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [cmsRes, statusRes] = await Promise.all([
          fetch('/api/cms'),
          fetch('/api/admin/status'),
        ]);
        if (!active) return;

        if (cmsRes.ok) {
          const data = (await cmsRes.json()) as {
            config: Partial<SiteCmsConfig> | null;
          };
          const merged = mergeWithDefaultCmsConfig(data.config);
          setSavedConfig(merged);
          setConfig(structuredClone(merged));
        }
        if (statusRes.ok) {
          const statusData = (await statusRes.json()) as AdminStatusInfo;
          setAdminStatus(statusData);
        }
      } catch {
        // fallback cleanly to default config
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    applyThemeCssVariables(config.theme);
  }, [config.theme]);

  const setupAdmin = useCallback(async (userId: string, password: string) => {
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password }),
    });
    const data = (await res.json()) as {
      token?: string;
      userId?: string;
      requiresEmailOtp?: boolean;
      challengeId?: string;
      maskedEmail?: string;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create admin credentials.');
    }
    setAdminStatus((prev) => ({ ...prev, configured: true, envConfigured: false }));
    if (data.requiresEmailOtp && data.challengeId) {
      setPendingOtpChallenge({
        challengeId: data.challengeId,
        maskedEmail: data.maskedEmail || 'your registered email',
        userId: data.userId || userId,
      });
      return;
    }
    if (!data.token) {
      throw new Error('Authentication token missing.');
    }
    setPendingOtpChallenge(null);
    setAdminToken(data.token);
    setAdminUserId(data.userId || userId);
  }, []);

  const loginAdmin = useCallback(async (userId: string, password: string) => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password }),
    });
    const data = (await res.json()) as {
      token?: string;
      userId?: string;
      requiresEmailOtp?: boolean;
      challengeId?: string;
      maskedEmail?: string;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Invalid User ID or Password.');
    }
    if (data.requiresEmailOtp && data.challengeId) {
      setPendingOtpChallenge({
        challengeId: data.challengeId,
        maskedEmail: data.maskedEmail || 'your registered email',
        userId: data.userId || userId,
      });
      return;
    }
    if (!data.token) {
      throw new Error('Authentication token missing.');
    }
    setPendingOtpChallenge(null);
    setAdminToken(data.token);
    setAdminUserId(data.userId || userId);
  }, []);

  const requestEmailOtpLogin = useCallback(async (userId: string) => {
    const res = await fetch('/api/admin/request-email-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    const data = (await res.json()) as {
      challengeId?: string;
      maskedEmail?: string;
      userId?: string;
      error?: string;
    };
    if (!res.ok || !data.challengeId) {
      throw new Error(data.error || 'Failed to send verification code.');
    }
    setPendingOtpChallenge({
      challengeId: data.challengeId,
      maskedEmail: data.maskedEmail || 'your registered email',
      userId: data.userId || userId,
    });
  }, []);

  const verifyEmailOtp = useCallback(
    async (otp: string) => {
      if (!pendingOtpChallenge) {
        throw new Error('No pending email verification request.');
      }
      const res = await fetch('/api/admin/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: pendingOtpChallenge.challengeId,
          otp,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        userId?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Invalid verification code.');
      }
      setAdminToken(data.token);
      setAdminUserId(data.userId || pendingOtpChallenge.userId);
      setPendingOtpChallenge(null);
    },
    [pendingOtpChallenge]
  );

  const resendEmailOtp = useCallback(async () => {
    if (!pendingOtpChallenge) {
      throw new Error('No active verification challenge.');
    }
    const res = await fetch('/api/admin/resend-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: pendingOtpChallenge.challengeId }),
    });
    const data = (await res.json()) as {
      challengeId?: string;
      maskedEmail?: string;
      error?: string;
    };
    if (!res.ok || !data.challengeId) {
      throw new Error(data.error || 'Failed to resend code.');
    }
    setPendingOtpChallenge((prev) =>
      prev
        ? {
            ...prev,
            challengeId: data.challengeId!,
            maskedEmail: data.maskedEmail || prev.maskedEmail,
          }
        : null
    );
  }, [pendingOtpChallenge]);

  const cancelOtpChallenge = useCallback(() => {
    setPendingOtpChallenge(null);
  }, []);

  const sendTestSecurityEmail = useCallback(async (): Promise<string> => {
    if (!adminToken) {
      throw new Error('Please log in first.');
    }
    const res = await fetch('/api/admin/test-email', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { maskedEmail?: string; error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Failed to send test email.');
    }
    return data.maskedEmail || adminStatus.maskedNotifyEmail;
  }, [adminToken, adminStatus.maskedNotifyEmail]);

  const logoutAdmin = useCallback(async () => {
    const token = adminToken;
    setAdminToken(null);
    setAdminUserId(null);
    setPendingOtpChallenge(null);
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
  }, [adminToken]);

  const changeCredentials = useCallback(
    async (currentPassword: string, newUserId: string, newPassword: string) => {
      if (!adminToken) {
        throw new Error('You must be signed in as admin.');
      }
      const res = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword, newUserId, newPassword }),
      });
      const data = (await res.json()) as {
        token?: string;
        userId?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Could not update credentials.');
      }
      setAdminToken(data.token);
      setAdminUserId(data.userId || newUserId);
    },
    [adminToken]
  );

  const saveConfig = useCallback(
    async (nextConfig?: SiteCmsConfig) => {
      if (!adminToken) {
        throw new Error('Please log in to save website changes.');
      }
      const target = nextConfig ?? latestConfigRef.current;
      setIsSaving(true);
      setAutoSaveError(null);
      try {
        const res = await fetch('/api/cms', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ config: target }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          config?: SiteCmsConfig;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || 'Failed to save website changes.');
        }
        const merged = mergeWithDefaultCmsConfig(data.config ?? target);
        setSavedConfig(merged);
        setLastSavedAt(Date.now());
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Failed to save website changes.';
        setAutoSaveError(msg);
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [adminToken]
  );

  const resetToDefault = useCallback(async () => {
    if (!adminToken) {
      throw new Error('Please log in to reset website content.');
    }
    setIsSaving(true);
    setAutoSaveError(null);
    try {
      const res = await fetch('/api/cms', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Failed to reset to default.');
      }
      const defaults = structuredClone(DEFAULT_CMS_CONFIG);
      setSavedConfig(defaults);
      setConfig(structuredClone(defaults));
      setLastSavedAt(Date.now());
    } finally {
      setIsSaving(false);
    }
  }, [adminToken]);

  const discardDraftChanges = useCallback(() => {
    setAutoSaveError(null);
    setConfig(structuredClone(savedConfig));
  }, [savedConfig]);

  const uploadMediaFile = useCallback(
    async (file: File): Promise<string> => {
      if (!adminToken) {
        throw new Error('Please log in before uploading files.');
      }
      const mimeType = inferUploadMimeType(file);
      const buffer = await file.arrayBuffer();
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': mimeType,
          Authorization: `Bearer ${adminToken}`,
        },
        body: buffer,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'File upload failed.');
      }
      return data.url;
    },
    [adminToken]
  );

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(config) !== JSON.stringify(savedConfig),
    [config, savedConfig]
  );

  useEffect(() => {
    if (!adminToken || !hasUnsavedChanges) {
      return;
    }
    const timer = window.setTimeout(() => {
      void saveConfig(latestConfigRef.current).catch(() => {
        // Error surfaced cleanly via autoSaveError state
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [adminToken, config, hasUnsavedChanges, saveConfig]);

  return (
    <CmsContext.Provider
      value={{
        config,
        savedConfig,
        setDraftConfig: setConfig,
        hasUnsavedChanges,
        isLoading,
        isSaving,
        lastSavedAt,
        autoSaveError,
        adminToken,
        adminUserId,
        adminStatus,
        pendingOtpChallenge,
        refreshAdminStatus,
        setupAdmin,
        loginAdmin,
        requestEmailOtpLogin,
        verifyEmailOtp,
        resendEmailOtp,
        cancelOtpChallenge,
        sendTestSecurityEmail,
        logoutAdmin,
        changeCredentials,
        saveConfig,
        resetToDefault,
        discardDraftChanges,
        uploadMediaFile,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside a CmsProvider');
  }
  return ctx;
}

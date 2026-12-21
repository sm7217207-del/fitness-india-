import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CreditCard,
  Dumbbell,
  Eye,
  Film,
  Home,
  Info,
  KeyRound,
  LogOut,
  Mail,
  MessageSquareQuote,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { DEFAULT_CMS_CONFIG } from '../../data/defaultCmsConfig';
import type { GalleryFilterCategory } from '../../data/gymData';
import type { ThemeColorsConfig } from '../../types/cms';
import { RoyalLogo } from '../RoyalLogo';
import { AdminAuthScreen } from './AdminAuthScreen';
import { MediaInputField } from './MediaInputField';

interface AdminPanelProps {
  onPreviewWebsite: () => void;
}

const STEPS = [
  { id: 'brand', step: '01', title: 'Logo & Brand', icon: Award },
  { id: 'theme', step: '02', title: 'Color Design', icon: Palette },
  { id: 'hero', step: '03', title: 'Home & Hero', icon: Home },
  { id: 'about', step: '04', title: 'About Us', icon: Info },
  { id: 'services', step: '05', title: 'Services & Why Us', icon: Dumbbell },
  { id: 'membership', step: '06', title: 'Membership', icon: CreditCard },
  { id: 'media', step: '07', title: 'Gallery & Video', icon: Film },
  { id: 'cta', step: '08', title: 'Testimonials & CTA', icon: MessageSquareQuote },
  { id: 'contact', step: '09', title: 'Contact & Security', icon: Phone },
] as const;

type StepId = (typeof STEPS)[number]['id'];

const COLOR_PRESETS: Array<{ name: string; colors: ThemeColorsConfig }> = [
  {
    name: 'Royal Signature',
    colors: DEFAULT_CMS_CONFIG.theme,
  },
  {
    name: 'Obsidian Emerald',
    colors: {
      background: '#070B09',
      surface: '#111A16',
      surfaceAlt: '#0B120F',
      crimson: '#059669',
      gold: '#34D399',
      textPrimary: '#FFFFFF',
      textMuted: '#CBD5E1',
    },
  },
  {
    name: 'Cobalt Steel',
    colors: {
      background: '#070A12',
      surface: '#111827',
      surfaceAlt: '#0B101C',
      crimson: '#2563EB',
      gold: '#F59E0B',
      textPrimary: '#FFFFFF',
      textMuted: '#CBD5E1',
    },
  },
  {
    name: 'Bronze Charcoal',
    colors: {
      background: '#0C0A09',
      surface: '#1C1917',
      surfaceAlt: '#141110',
      crimson: '#B45309',
      gold: '#FBBF24',
      textPrimary: '#FAFAF9',
      textMuted: '#D6D3D1',
    },
  },
  {
    name: 'Crimson Midnight',
    colors: {
      background: '#050507',
      surface: '#16161D',
      surfaceAlt: '#0E0E13',
      crimson: '#E11D48',
      gold: '#FDE047',
      textPrimary: '#FFFFFF',
      textMuted: '#D4D4D8',
    },
  },
];

const GALLERY_CATEGORIES: Array<Exclude<GalleryFilterCategory, 'ALL PHOTOS'>> = [
  'GYM INTERIOR',
  'STRENGTH TRAINING',
  'CARDIO WORKOUT',
  'WEIGHT TRAINING',
  'FITNESS LIFESTYLE',
];

const ASPECT_OPTIONS = [
  { label: 'Landscape (4:3)', value: 'aspect-[4/3]' },
  { label: 'Portrait (4:5)', value: 'aspect-[4/5]' },
  { label: 'Wide (16:10)', value: 'aspect-[16/10]' },
  { label: 'Square (1:1)', value: 'aspect-square' },
];

const INPUT_CLASS =
  'w-full bg-[#0b0b0b] border border-white/15 focus:border-[#FFC928] rounded-sm px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:outline-none';
const LABEL_CLASS =
  'block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5';
const CARD_CLASS = 'bg-[#141414] border border-white/10 rounded-sm p-5 sm:p-6 space-y-5';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onPreviewWebsite }) => {
  const {
    config,
    setDraftConfig,
    hasUnsavedChanges,
    isSaving,
    lastSavedAt,
    autoSaveError,
    adminToken,
    adminUserId,
    adminStatus,
    saveConfig,
    resetToDefault,
    discardDraftChanges,
    logoutAdmin,
    changeCredentials,
    sendTestSecurityEmail,
  } = useCms();

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Credential & Email Security local state (Step 9)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUserId, setNewUserId] = useState(adminUserId || '');
  const [newPassword, setNewPassword] = useState('');
  const [credMessage, setCredMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [testEmailMessage, setTestEmailMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  if (!adminToken) {
    return <AdminAuthScreen onBackToWebsite={onPreviewWebsite} />;
  }

  const activeStep = STEPS[activeStepIndex];
  const activeStepId: StepId = activeStep.id;

  const handleSave = async () => {
    setStatusMessage(null);
    try {
      await saveConfig();
      setStatusMessage({
        type: 'success',
        text: 'All website changes have been saved live.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save changes.',
      });
    }
  };

  const handlePreviewWebsite = async () => {
    if (hasUnsavedChanges && !isSaving) {
      try {
        await saveConfig();
      } catch {
        // Still allow previewing draft even if network/URL validation failed
      }
    }
    onPreviewWebsite();
  };

  const handleResetConfirm = async () => {
    setStatusMessage(null);
    try {
      await resetToDefault();
      setConfirmReset(false);
      setStatusMessage({
        type: 'success',
        text: 'Website content and colors restored to original Royal Fitness defaults.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Reset failed.',
      });
    }
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredMessage(null);
    try {
      await changeCredentials(currentPassword, newUserId, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setCredMessage({
        type: 'success',
        text: 'Admin User ID and Password updated successfully.',
      });
    } catch (err) {
      setCredMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update credentials.',
      });
    }
  };

  const handleSendTestEmail = async () => {
    setTestEmailMessage(null);
    setIsSendingTestEmail(true);
    try {
      const msg = await sendTestSecurityEmail();
      setTestEmailMessage({
        type: 'success',
        text: msg,
      });
    } catch (err) {
      setTestEmailMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to send test security email.',
      });
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  const renderColorControl = (
    key: keyof ThemeColorsConfig,
    label: string,
    hint: string
  ) => {
    const value = config.theme[key];
    return (
      <div className="bg-[#0b0b0b] border border-white/10 rounded-sm p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              {label}
            </p>
            <p className="text-[11px] text-neutral-400">{hint}</p>
          </div>
          <input
            type="color"
            aria-label={label}
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#080808'}
            onChange={(e) =>
              setDraftConfig((prev) => ({
                ...prev,
                theme: { ...prev.theme, [key]: e.target.value.toUpperCase() },
              }))
            }
            className="w-10 h-9 rounded-sm border border-white/20 bg-transparent cursor-pointer shrink-0"
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) =>
            setDraftConfig((prev) => ({
              ...prev,
              theme: { ...prev.theme, [key]: e.target.value },
            }))
          }
          placeholder="#080808"
          className="w-full bg-[#141414] border border-white/10 focus:border-[#FFC928] rounded-sm px-3 py-1.5 text-xs font-mono text-white focus:outline-none"
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col lg:flex-row">
      {/* Left Step-by-Step Navigation Sidebar */}
      <aside className="w-full lg:w-72 bg-[#101010] border-b lg:border-b-0 lg:border-r border-white/10 shrink-0 flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <RoyalLogo className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#FFC928] uppercase">
                ADMIN WORKSPACE
              </p>
              <p className="font-display text-lg font-bold tracking-wide uppercase truncate">
                {config.brand.nameFirst} {config.brand.nameAccent}
              </p>
            </div>
          </div>
        </div>

        <nav
          aria-label="Step-by-step editor steps"
          className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible"
        >
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeStepIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveStepIndex(idx);
                  setStatusMessage(null);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FFC928] text-[#080808] font-semibold'
                    : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`font-display text-xs font-bold tabular-nums ${
                    active ? 'text-[#080808]/75' : 'text-[#FFC928]'
                  }`}
                >
                  {item.step}
                </span>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm">{item.title}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden lg:block p-4 border-t border-white/10 text-xs text-neutral-400 space-y-2">
          <p>
            Signed in as <span className="text-white font-semibold">{adminUserId}</span>
          </p>
          <button
            type="button"
            onClick={() => void logoutAdmin()}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#181818] hover:bg-[#D62828] text-neutral-200 hover:text-white border border-white/10 rounded-sm py-2 px-3 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Action Bar */}
        <header className="sticky top-0 z-30 bg-[#0d0d0d]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#FFC928] uppercase">
              STEP {activeStep.step} OF {STEPS.length < 10 ? `0${STEPS.length}` : STEPS.length}
            </p>
            <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              {activeStep.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isSaving ? (
              <span className="text-xs text-[#FFC928] font-medium px-2">
                Saving...
              </span>
            ) : autoSaveError ? (
              <span className="text-xs text-[#ff6b6b] font-medium px-2">
                {autoSaveError}
              </span>
            ) : lastSavedAt && !hasUnsavedChanges ? (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium px-2">
                <Check className="w-3.5 h-3.5" />
                <span>All changes saved</span>
              </span>
            ) : null}

            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={discardDraftChanges}
                className="text-xs font-semibold text-neutral-300 hover:text-white px-3 py-2 border border-white/15 rounded-sm cursor-pointer"
              >
                Discard Draft
              </button>
            )}

            <button
              type="button"
              onClick={() => void handlePreviewWebsite()}
              className="inline-flex items-center gap-2 bg-[#191919] hover:bg-[#242424] text-white border border-white/15 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#FFC928]" />
              <span>Preview Live Site</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset((prev) => !prev)}
              className="inline-flex items-center gap-1.5 bg-[#191919] hover:bg-[#D62828]/20 text-neutral-300 hover:text-white border border-white/15 rounded-sm px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-2 bg-[#FFC928] hover:brightness-110 text-[#080808] font-display font-bold tracking-wider uppercase text-xs sm:text-sm px-5 py-2 rounded-sm transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>

            <button
              type="button"
              onClick={() => void logoutAdmin()}
              aria-label="Sign out"
              className="lg:hidden inline-flex items-center gap-1.5 bg-[#191919] hover:bg-[#D62828] text-white border border-white/15 rounded-sm px-3 py-2 text-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Alerts & Reset Confirmation */}
        <div className="px-4 sm:px-8 pt-5 space-y-3">
          {confirmReset && (
            <div className="p-4 bg-[#D62828]/15 border border-[#D62828] rounded-sm flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-white">
                Restore all text, images, video, and colors back to the original
                Royal Fitness defaults?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-1.5 text-xs bg-[#141414] border border-white/20 rounded-sm text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleResetConfirm()}
                  className="px-3.5 py-1.5 text-xs bg-[#D62828] text-white font-semibold rounded-sm cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className={`p-3.5 rounded-sm border text-sm flex items-center gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                  : 'bg-[#D62828]/15 border-[#D62828] text-red-200'
              }`}
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
          )}
        </div>

        {/* Step Editor Body */}
        <main className="p-4 sm:p-8 max-w-5xl w-full space-y-6 flex-1">
          {/* STEP 1: LOGO & BRAND */}
          {activeStepId === 'brand' && (
            <div className={CARD_CLASS}>
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                Brand Identity, Logo & Announcement Bar
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Brand Name (Part 1)</label>
                  <input
                    type="text"
                    value={config.brand.nameFirst}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, nameFirst: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Brand Name (Highlighted Accent)</label>
                  <input
                    type="text"
                    value={config.brand.nameAccent}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, nameAccent: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Tagline (Under Brand Name)</label>
                <input
                  type="text"
                  value={config.brand.tagline}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, tagline: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Use Custom Uploaded Logo
                    </p>
                    <p className="text-xs text-neutral-400">
                      Turn ON to display your uploaded PNG/JPG/WEBP logo instead of
                      the built-in Royal Fitness shield crest.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.brand.useCustomLogo}
                    onClick={() =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          useCustomLogo: !prev.brand.useCustomLogo,
                        },
                      }))
                    }
                    className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                      config.brand.useCustomLogo ? 'bg-[#FFC928]' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-[#080808] transition-transform ${
                        config.brand.useCustomLogo ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <MediaInputField
                  label="Custom Logo Image"
                  value={config.brand.logoUrl}
                  onChange={(nextUrl) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      brand: {
                        ...prev.brand,
                        logoUrl: nextUrl,
                        useCustomLogo: nextUrl ? true : prev.brand.useCustomLogo,
                      },
                    }))
                  }
                  helperText="Recommended: square transparent PNG or clean dark-background logo."
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Top Announcement Bar Text</label>
                <input
                  type="text"
                  value={config.brand.announcementText}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, announcementText: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Footer Brand Summary</label>
                <textarea
                  rows={2}
                  value={config.brand.footerSummary}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, footerSummary: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Footer Copyright Text</label>
                <input
                  type="text"
                  value={config.brand.copyrightText}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, copyrightText: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          )}

          {/* STEP 2: COLOR DESIGN CUSTOMIZER */}
          {activeStepId === 'theme' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <div className="flex items-center gap-2 text-[#FFC928]">
                  <Sparkles className="w-5 h-5" />
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide">
                    Quick Color Theme Presets
                  </h2>
                </div>
                <p className="text-xs text-neutral-400">
                  Apply a preset or fine-tune any background, card, accent, or
                  text color below. Changes preview immediately across the site.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          theme: { ...preset.colors },
                        }))
                      }
                      className="p-3 bg-[#0b0b0b] hover:border-[#FFC928] border border-white/15 rounded-sm text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        <span
                          className="w-4 h-4 rounded-sm border border-white/20"
                          style={{ backgroundColor: preset.colors.background }}
                        />
                        <span
                          className="w-4 h-4 rounded-sm border border-white/20"
                          style={{ backgroundColor: preset.colors.crimson }}
                        />
                        <span
                          className="w-4 h-4 rounded-sm border border-white/20"
                          style={{ backgroundColor: preset.colors.gold }}
                        />
                      </div>
                      <p className="text-xs font-semibold text-white">
                        {preset.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Custom Section & Brand Colors
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {renderColorControl(
                    'background',
                    'Primary Background',
                    'Main website & header backdrop'
                  )}
                  {renderColorControl(
                    'surface',
                    'Card & Modal Surface',
                    'Service cards, forms & panels'
                  )}
                  {renderColorControl(
                    'surfaceAlt',
                    'Secondary Section Band',
                    'Alternating dark bands & footer'
                  )}
                  {renderColorControl(
                    'crimson',
                    'Primary Brand Color',
                    'Announcement bar, highlights & borders'
                  )}
                  {renderColorControl(
                    'gold',
                    'Accent / CTA Color',
                    'Buttons, icons, active nav & prices'
                  )}
                  {renderColorControl(
                    'textPrimary',
                    'Heading & Primary Text',
                    'Main display & title typography'
                  )}
                  {renderColorControl(
                    'textMuted',
                    'Body & Secondary Text',
                    'Paragraphs, captions & nav links'
                  )}
                </div>

                {/* Live Theme Preview Box */}
                <div
                  className="mt-4 p-6 rounded-sm border"
                  style={{
                    backgroundColor: config.theme.background,
                    borderColor: config.theme.crimson,
                  }}
                >
                  <p
                    className="text-xs font-semibold uppercase tracking-widest mb-2"
                    style={{ color: config.theme.gold }}
                  >
                    LIVE COLOR PREVIEW
                  </p>
                  <div
                    className="p-5 rounded-sm border"
                    style={{
                      backgroundColor: config.theme.surface,
                      borderColor: 'rgba(255,255,255,0.12)',
                    }}
                  >
                    <h3
                      className="font-display text-2xl font-bold uppercase mb-2"
                      style={{ color: config.theme.textPrimary }}
                    >
                      {config.brand.nameFirst}{' '}
                      <span style={{ color: config.theme.gold }}>
                        {config.brand.nameAccent}
                      </span>
                    </h3>
                    <p
                      className="text-sm mb-4"
                      style={{ color: config.theme.textMuted }}
                    >
                      Preview of your live headings, body text, cards, and action
                      buttons.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <span
                        className="px-4 py-2 text-xs font-bold uppercase rounded-sm"
                        style={{
                          backgroundColor: config.theme.gold,
                          color: config.theme.background,
                        }}
                      >
                        Primary CTA
                      </span>
                      <span
                        className="px-4 py-2 text-xs font-bold uppercase rounded-sm"
                        style={{
                          backgroundColor: config.theme.crimson,
                          color: config.theme.textPrimary,
                        }}
                      >
                        Brand Accent
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: HOME & HERO */}
          {activeStepId === 'hero' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Hero Section Text, Buttons & Image
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Top Kicker</label>
                    <input
                      type="text"
                      value={config.hero.kicker}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, kicker: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Heading Line 1</label>
                    <input
                      type="text"
                      value={config.hero.headingLine1}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, headingLine1: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Heading Highlight</label>
                    <input
                      type="text"
                      value={config.hero.headingHighlight}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, headingHighlight: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Hero Description</label>
                  <textarea
                    rows={3}
                    value={config.hero.description}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, description: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Primary Button Text</label>
                    <input
                      type="text"
                      value={config.hero.primaryCtaLabel}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, primaryCtaLabel: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Secondary Button Text</label>
                    <input
                      type="text"
                      value={config.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, secondaryCtaLabel: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <MediaInputField
                  label="Hero Right-Side Gym Image"
                  value={config.hero.image}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, image: url },
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Image Frame Title</label>
                    <input
                      type="text"
                      value={config.hero.frameCaption}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, frameCaption: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Image Frame Subtitle</label>
                    <input
                      type="text"
                      value={config.hero.frameSubcaption}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, frameSubcaption: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  4 Timings & Location Highlight Cards
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {config.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3"
                    >
                      <p className="text-xs font-bold text-[#FFC928] uppercase">
                        Card 0{idx + 1}
                      </p>
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) =>
                          setDraftConfig((prev) => {
                            const next = [...prev.highlights];
                            next[idx] = { ...next[idx], value: e.target.value };
                            return { ...prev, highlights: next };
                          })
                        }
                        placeholder="Value (e.g. 5:00 AM)"
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          setDraftConfig((prev) => {
                            const next = [...prev.highlights];
                            next[idx] = { ...next[idx], label: e.target.value };
                            return { ...prev, highlights: next };
                          })
                        }
                        placeholder="Label"
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: ABOUT US */}
          {activeStepId === 'about' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  About Story & Gym Interior Image
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Section Kicker</label>
                    <input
                      type="text"
                      value={config.about.kicker}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, kicker: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Heading Main</label>
                    <input
                      type="text"
                      value={config.about.headingMain}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, headingMain: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Heading Highlight</label>
                    <input
                      type="text"
                      value={config.about.headingHighlight}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, headingHighlight: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Story Paragraph 1</label>
                  <textarea
                    rows={3}
                    value={config.about.storyParagraph1}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, storyParagraph1: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Story Paragraph 2</label>
                  <textarea
                    rows={2}
                    value={config.about.storyParagraph2}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, storyParagraph2: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <MediaInputField
                  label="About Section Gym Photo"
                  value={config.about.image}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      about: { ...prev.about, image: url },
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Photo Caption Title</label>
                    <input
                      type="text"
                      value={config.about.imageCaptionTitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, imageCaptionTitle: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Photo Caption Subtitle</label>
                    <input
                      type="text"
                      value={config.about.imageCaptionSubtitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, imageCaptionSubtitle: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>About CTA Button Text</label>
                  <input
                    type="text"
                    value={config.about.ctaLabel}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, ctaLabel: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <p className={LABEL_CLASS}>4 About Highlight Cards</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {config.about.highlights.map((hl, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-2"
                      >
                        <input
                          type="text"
                          value={hl.title}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const highlights = [...prev.about.highlights];
                              highlights[idx] = { ...highlights[idx], title: e.target.value };
                              return { ...prev, about: { ...prev.about, highlights } };
                            })
                          }
                          placeholder="Highlight title"
                          className={INPUT_CLASS}
                        />
                        <input
                          type="text"
                          value={hl.detail}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const highlights = [...prev.about.highlights];
                              highlights[idx] = { ...highlights[idx], detail: e.target.value };
                              return { ...prev, about: { ...prev.about, highlights } };
                            })
                          }
                          placeholder="Highlight detail"
                          className={INPUT_CLASS}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Mission, Vision & Philosophy
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3">
                    <label className={LABEL_CLASS}>Mission Title</label>
                    <input
                      type="text"
                      value={config.about.missionTitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, missionTitle: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <label className={LABEL_CLASS}>Mission Description</label>
                    <textarea
                      rows={3}
                      value={config.about.missionText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, missionText: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3">
                    <label className={LABEL_CLASS}>Vision Title</label>
                    <input
                      type="text"
                      value={config.about.visionTitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, visionTitle: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <label className={LABEL_CLASS}>Vision Description</label>
                    <textarea
                      rows={3}
                      value={config.about.visionText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, visionText: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Philosophy Heading</label>
                    <input
                      type="text"
                      value={config.about.philosophyHeading}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, philosophyHeading: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Philosophy Highlight</label>
                    <input
                      type="text"
                      value={config.about.philosophyHighlight}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, philosophyHighlight: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Philosophy Description</label>
                  <textarea
                    rows={2}
                    value={config.about.philosophyDescription}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        about: {
                          ...prev.about,
                          philosophyDescription: e.target.value,
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <MediaInputField
                  label="Philosophy Background Image"
                  value={config.about.philosophyImage}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      about: { ...prev.about, philosophyImage: url },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* STEP 5: SERVICES & WHY CHOOSE US */}
          {activeStepId === 'services' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                    Fitness Services ({config.services.items.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftConfig((prev) => {
                        const nextNum = String(prev.services.items.length + 1).padStart(
                          2,
                          '0'
                        );
                        return {
                          ...prev,
                          services: {
                            ...prev.services,
                            items: [
                              ...prev.services.items,
                              {
                                id: `service-${Date.now()}`,
                                indexLabel: nextNum,
                                title: 'New Fitness Service',
                                shortDescription: 'Describe this training service...',
                                focusSummary: 'Detailed overview shown in the popup modal.',
                                highlights: ['Daily access 5:00 AM – 10:00 PM'],
                                image: prev.hero.image,
                                imageAlt: 'Royal Fitness training service',
                              },
                            ],
                          },
                        };
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-[#FFC928] text-[#080808] font-display font-bold uppercase text-xs px-4 py-2 rounded-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Service</span>
                  </button>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Services Section Intro</label>
                  <textarea
                    rows={2}
                    value={config.services.subtitle}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        services: { ...prev.services, subtitle: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="space-y-4">
                  {config.services.items.map((service, idx) => (
                    <div
                      key={service.id}
                      className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-sm font-bold text-[#FFC928] uppercase">
                          {service.indexLabel}. {service.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              services: {
                                ...prev.services,
                                items: prev.services.items.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="text-xs text-neutral-400 hover:text-[#ff6b6b] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className={LABEL_CLASS}>Number</label>
                          <input
                            type="text"
                            value={service.indexLabel}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const items = [...prev.services.items];
                                items[idx] = { ...items[idx], indexLabel: e.target.value };
                                return { ...prev, services: { ...prev.services, items } };
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className={LABEL_CLASS}>Service Title</label>
                          <input
                            type="text"
                            value={service.title}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const items = [...prev.services.items];
                                items[idx] = { ...items[idx], title: e.target.value };
                                return { ...prev, services: { ...prev.services, items } };
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Card Short Description</label>
                        <textarea
                          rows={2}
                          value={service.shortDescription}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const items = [...prev.services.items];
                              items[idx] = {
                                ...items[idx],
                                shortDescription: e.target.value,
                              };
                              return { ...prev, services: { ...prev.services, items } };
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Modal Full Description</label>
                        <textarea
                          rows={2}
                          value={service.focusSummary}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const items = [...prev.services.items];
                              items[idx] = {
                                ...items[idx],
                                focusSummary: e.target.value,
                              };
                              return { ...prev, services: { ...prev.services, items } };
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>
                          Bullet Highlights (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={service.highlights.join('\n')}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const items = [...prev.services.items];
                              items[idx] = {
                                ...items[idx],
                                highlights: e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              };
                              return { ...prev, services: { ...prev.services, items } };
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <MediaInputField
                        label="Service Image"
                        value={service.image}
                        onChange={(url) =>
                          setDraftConfig((prev) => {
                            const items = [...prev.services.items];
                            items[idx] = { ...items[idx], image: url };
                            return { ...prev, services: { ...prev.services, items } };
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Why Choose Royal Fitness (4 Cards)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {config.whyChoose.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3"
                    >
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setDraftConfig((prev) => {
                            const items = [...prev.whyChoose.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            return { ...prev, whyChoose: { ...prev.whyChoose, items } };
                          })
                        }
                        className={INPUT_CLASS}
                      />
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) =>
                          setDraftConfig((prev) => {
                            const items = [...prev.whyChoose.items];
                            items[idx] = { ...items[idx], description: e.target.value };
                            return { ...prev, whyChoose: { ...prev.whyChoose, items } };
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: MEMBERSHIP */}
          {activeStepId === 'membership' && (
            <div className={CARD_CLASS}>
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                Membership Plan & Pricing Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={config.membership.headingMain}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: { ...prev.membership, headingMain: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Heading Highlight</label>
                  <input
                    type="text"
                    value={config.membership.headingHighlight}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: {
                          ...prev.membership,
                          headingHighlight: e.target.value,
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Location Badge</label>
                  <input
                    type="text"
                    value={config.membership.locationBadge}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: {
                          ...prev.membership,
                          locationBadge: e.target.value,
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>CTA Button Text</label>
                  <input
                    type="text"
                    value={config.membership.ctaLabel}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: { ...prev.membership, ctaLabel: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Plan Title</label>
                  <input
                    type="text"
                    value={config.membership.planName}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: { ...prev.membership, planName: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Price Label</label>
                  <input
                    type="text"
                    value={config.membership.price}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: { ...prev.membership, price: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Price Suffix</label>
                  <input
                    type="text"
                    value={config.membership.priceSuffix}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        membership: { ...prev.membership, priceSuffix: e.target.value },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Plan Description</label>
                <textarea
                  rows={2}
                  value={config.membership.description}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      membership: { ...prev.membership, description: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Membership Feature Bullet Points (one per line)
                </label>
                <textarea
                  rows={5}
                  value={config.membership.features.join('\n')}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      membership: {
                        ...prev.membership,
                        features: e.target.value
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          )}

          {/* STEP 7: GALLERY & VIDEO */}
          {activeStepId === 'media' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Video Showcase (Upload MP4/WebM or Paste YouTube/Vimeo Link)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Video Title</label>
                    <input
                      type="text"
                      value={config.videoShowcase.title}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          videoShowcase: {
                            ...prev.videoShowcase,
                            title: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Video Subtitle</label>
                    <input
                      type="text"
                      value={config.videoShowcase.subtitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          videoShowcase: {
                            ...prev.videoShowcase,
                            subtitle: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <MediaInputField
                  label="Video File or YouTube / Vimeo URL"
                  accept="video"
                  value={config.videoShowcase.videoUrl}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      videoShowcase: { ...prev.videoShowcase, videoUrl: url },
                    }))
                  }
                  helperText="Upload an MP4/WebM video (up to 30MB) OR paste a YouTube/Vimeo video URL."
                />

                <MediaInputField
                  label="Video Cover Thumbnail Image"
                  accept="image"
                  value={config.videoShowcase.thumbnailUrl}
                  onChange={(url) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      videoShowcase: { ...prev.videoShowcase, thumbnailUrl: url },
                    }))
                  }
                />
              </div>

              <div className={CARD_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                    Photo Gallery ({config.gallery.items.length} Photos)
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        gallery: {
                          ...prev.gallery,
                          items: [
                            {
                              id: `gallery-${Date.now()}`,
                              title: 'New Gym Photo',
                              filterCategory: 'GYM INTERIOR',
                              caption: 'Royal Fitness City Centre, Dhanbad',
                              image: prev.hero.image,
                              imageAlt: 'Royal Fitness gym photo',
                              aspectClass: 'aspect-[4/3]',
                              objectPositionClass: 'object-center',
                            },
                            ...prev.gallery.items,
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 bg-[#FFC928] text-[#080808] font-display font-bold uppercase text-xs px-4 py-2 rounded-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Photo</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {config.gallery.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-sm font-bold text-[#FFC928] uppercase">
                          Photo {idx + 1}: {item.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              gallery: {
                                ...prev.gallery,
                                items: prev.gallery.items.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="text-xs text-neutral-400 hover:text-[#ff6b6b] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className={LABEL_CLASS}>Photo Title</label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const items = [...prev.gallery.items];
                                items[idx] = { ...items[idx], title: e.target.value };
                                return { ...prev, gallery: { ...prev.gallery, items } };
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Category</label>
                          <select
                            value={item.filterCategory}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const items = [...prev.gallery.items];
                                items[idx] = {
                                  ...items[idx],
                                  filterCategory: e.target.value as Exclude<
                                    GalleryFilterCategory,
                                    'ALL PHOTOS'
                                  >,
                                };
                                return { ...prev, gallery: { ...prev.gallery, items } };
                              })
                            }
                            className={INPUT_CLASS}
                          >
                            {GALLERY_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat} className="bg-[#141414]">
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Frame Shape</label>
                          <select
                            value={item.aspectClass}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const items = [...prev.gallery.items];
                                items[idx] = {
                                  ...items[idx],
                                  aspectClass: e.target.value,
                                };
                                return { ...prev, gallery: { ...prev.gallery, items } };
                              })
                            }
                            className={INPUT_CLASS}
                          >
                            {ASPECT_OPTIONS.map((opt) => (
                              <option
                                key={opt.value}
                                value={opt.value}
                                className="bg-[#141414]"
                              >
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Caption</label>
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const items = [...prev.gallery.items];
                              items[idx] = { ...items[idx], caption: e.target.value };
                              return { ...prev, gallery: { ...prev.gallery, items } };
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <MediaInputField
                        label="Gallery Image"
                        value={item.image}
                        onChange={(url) =>
                          setDraftConfig((prev) => {
                            const items = [...prev.gallery.items];
                            items[idx] = { ...items[idx], image: url };
                            return { ...prev, gallery: { ...prev.gallery, items } };
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Featured Moments (3 Vertical Spotlight Cards)
                </h2>
                <div className="space-y-4">
                  {config.gallery.featuredMoments.map((moment, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={LABEL_CLASS}>Moment Title</label>
                          <input
                            type="text"
                            value={moment.title}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const featuredMoments = [
                                  ...prev.gallery.featuredMoments,
                                ];
                                featuredMoments[idx] = {
                                  ...featuredMoments[idx],
                                  title: e.target.value,
                                };
                                return {
                                  ...prev,
                                  gallery: { ...prev.gallery, featuredMoments },
                                };
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Moment Subtitle</label>
                          <input
                            type="text"
                            value={moment.subtitle}
                            onChange={(e) =>
                              setDraftConfig((prev) => {
                                const featuredMoments = [
                                  ...prev.gallery.featuredMoments,
                                ];
                                featuredMoments[idx] = {
                                  ...featuredMoments[idx],
                                  subtitle: e.target.value,
                                };
                                return {
                                  ...prev,
                                  gallery: { ...prev.gallery, featuredMoments },
                                };
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                      <MediaInputField
                        label={`Featured Moment ${idx + 1} Image`}
                        value={moment.image}
                        onChange={(url) =>
                          setDraftConfig((prev) => {
                            const featuredMoments = [
                              ...prev.gallery.featuredMoments,
                            ];
                            featuredMoments[idx] = {
                              ...featuredMoments[idx],
                              image: url,
                            };
                            return {
                              ...prev,
                              gallery: { ...prev.gallery, featuredMoments },
                            };
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: TESTIMONIALS & CTA */}
          {activeStepId === 'cta' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                    Testimonials / Member Stories ({config.testimonials.items.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        testimonials: {
                          ...prev.testimonials,
                          items: [
                            ...prev.testimonials.items,
                            {
                              id: `story-${Date.now()}`,
                              label: `Member Story 0${prev.testimonials.items.length + 1}`,
                              quote: 'Write verified member feedback here...',
                              attribution: 'Member Name',
                              context: 'Royal Fitness · City Centre, Dhanbad',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 bg-[#FFC928] text-[#080808] font-display font-bold uppercase text-xs px-4 py-2 rounded-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Story</span>
                  </button>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Disclaimer / Note</label>
                  <input
                    type="text"
                    value={config.testimonials.disclaimer}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        testimonials: {
                          ...prev.testimonials,
                          disclaimer: e.target.value,
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-4">
                  {config.testimonials.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-4 bg-[#0b0b0b] border border-white/10 rounded-sm space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-[#FFC928] uppercase">
                          Entry {idx + 1}
                        </span>
                        {config.testimonials.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftConfig((prev) => ({
                                ...prev,
                                testimonials: {
                                  ...prev.testimonials,
                                  items: prev.testimonials.items.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              }))
                            }
                            className="text-xs text-neutral-400 hover:text-[#ff6b6b] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={item.attribution}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const items = [...prev.testimonials.items];
                              items[idx] = {
                                ...items[idx],
                                attribution: e.target.value,
                              };
                              return {
                                ...prev,
                                testimonials: { ...prev.testimonials, items },
                              };
                            })
                          }
                          placeholder="Member Name / Batch"
                          className={INPUT_CLASS}
                        />
                        <input
                          type="text"
                          value={item.context}
                          onChange={(e) =>
                            setDraftConfig((prev) => {
                              const items = [...prev.testimonials.items];
                              items[idx] = { ...items[idx], context: e.target.value };
                              return {
                                ...prev,
                                testimonials: { ...prev.testimonials, items },
                              };
                            })
                          }
                          placeholder="Context / Role"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={item.quote}
                        onChange={(e) =>
                          setDraftConfig((prev) => {
                            const items = [...prev.testimonials.items];
                            items[idx] = { ...items[idx], quote: e.target.value };
                            return {
                              ...prev,
                              testimonials: { ...prev.testimonials, items },
                            };
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Final Call-to-Action Banner
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Heading Main</label>
                    <input
                      type="text"
                      value={config.ctaBanner.headingMain}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          ctaBanner: {
                            ...prev.ctaBanner,
                            headingMain: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Heading Highlight</label>
                    <input
                      type="text"
                      value={config.ctaBanner.headingHighlight}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          ctaBanner: {
                            ...prev.ctaBanner,
                            headingHighlight: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Description</label>
                  <input
                    type="text"
                    value={config.ctaBanner.description}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        ctaBanner: {
                          ...prev.ctaBanner,
                          description: e.target.value,
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Primary Button Label</label>
                    <input
                      type="text"
                      value={config.ctaBanner.primaryBtnLabel}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          ctaBanner: {
                            ...prev.ctaBanner,
                            primaryBtnLabel: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Secondary Button Label</label>
                    <input
                      type="text"
                      value={config.ctaBanner.secondaryBtnLabel}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          ctaBanner: {
                            ...prev.ctaBanner,
                            secondaryBtnLabel: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: CONTACT & ADMIN CREDENTIALS */}
          {activeStepId === 'contact' && (
            <div className="space-y-6">
              <div className={CARD_CLASS}>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFC928]">
                  Contact Number, WhatsApp, Address & Opening Hours
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Phone Display Number</label>
                    <input
                      type="text"
                      value={config.contact.phoneDisplay}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            phoneDisplay: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>
                      WhatsApp Number (Country code + digits)
                    </label>
                    <input
                      type="text"
                      value={config.contact.whatsappNumber}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            whatsappNumber: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Full Gym Address</label>
                    <input
                      type="text"
                      value={config.contact.address}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, address: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Short Location Label</label>
                    <input
                      type="text"
                      value={config.contact.locationShort}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            locationShort: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Opening Time</label>
                    <input
                      type="text"
                      value={config.contact.openingTime}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            openingTime: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Closing Time</label>
                    <input
                      type="text"
                      value={config.contact.closingTime}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            closingTime: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Days Open</label>
                    <input
                      type="text"
                      value={config.contact.availability}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            availability: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Google Maps Embed URL</label>
                    <input
                      type="text"
                      value={config.contact.mapEmbedUrl}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, mapEmbedUrl: e.target.value },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>
                      Google Maps Directions Link
                    </label>
                    <input
                      type="text"
                      value={config.contact.mapExternalUrl}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            mapExternalUrl: e.target.value,
                          },
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className={CARD_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#FFC928]">
                    <Mail className="w-5 h-5" />
                    <h2 className="font-display text-xl font-bold uppercase tracking-wide">
                      Email OTP &amp; Edit Alert Security
                    </h2>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm border ${
                      adminStatus.emailConfigured
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                        : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {adminStatus.emailConfigured ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Email OTP Lock Active
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        SMTP Secret Required
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  Protected Owner Email:{' '}
                  <strong className="text-white">
                    {adminStatus.maskedNotifyEmail}
                  </strong>{' '}
                  (default: <span className="text-[#FFC928]">sm7217207@gmail.com</span>
                  ). Whenever email delivery is configured, every admin login
                  requires a fresh 6-digit one-time passcode emailed directly to
                  this inbox before any website text, photo, video, or color can
                  be modified, and edit alerts are sent automatically.
                </p>

                {!adminStatus.emailConfigured && (
                  <div className="bg-[#0b0b0b] border border-amber-500/30 rounded-sm p-4 space-y-2 text-xs text-amber-100/90 leading-relaxed">
                    <p className="font-semibold text-[#FFC928] uppercase tracking-wider">
                      How to Activate Real Email Delivery:
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-neutral-300">
                      <li>
                        Open Google Account for{' '}
                        <strong className="text-white">sm7217207@gmail.com</strong>{' '}
                        &rarr; Security &rarr; Enable{' '}
                        <strong className="text-white">2-Step Verification</strong>.
                      </li>
                      <li>
                        Go to <strong className="text-white">App Passwords</strong>,
                        create a 16-character password for &ldquo;Royal Fitness
                        Admin&rdquo;.
                      </li>
                      <li>
                        Open the AI Studio <strong className="text-white">Secrets</strong>{' '}
                        panel and add <code className="text-[#FFC928]">SMTP_PASS</code>{' '}
                        (plus optionally{' '}
                        <code className="text-[#FFC928]">SMTP_USER=&quot;sm7217207@gmail.com&quot;</code>
                        ), or set <code className="text-[#FFC928]">RESEND_API_KEY</code>.
                      </li>
                    </ol>
                  </div>
                )}

                {testEmailMessage && (
                  <p
                    className={`text-xs rounded-sm px-3.5 py-2.5 border ${
                      testEmailMessage.type === 'success'
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#D62828]/10 border-[#D62828]/40 text-[#ff8b8b]'
                    }`}
                  >
                    {testEmailMessage.text}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isSendingTestEmail}
                    onClick={() => void handleSendTestEmail()}
                    className="inline-flex items-center gap-2 bg-[#222222] hover:bg-[#FFC928] text-white hover:text-[#080808] border border-white/15 font-display font-bold tracking-wider uppercase text-xs px-5 py-2.5 rounded-sm transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-4 h-4" />
                    <span>
                      {isSendingTestEmail
                        ? 'Sending Test Email...'
                        : 'Send Test Security Email'}
                    </span>
                  </button>
                </div>
              </div>

              <div className={CARD_CLASS}>
                <div className="flex items-center gap-2 text-[#FFC928]">
                  <KeyRound className="w-5 h-5" />
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide">
                    Admin Login Credentials
                  </h2>
                </div>

                {adminStatus.envConfigured ? (
                  <p className="text-xs text-neutral-400">
                    Admin credentials are configured via server environment
                    secrets (ADMIN_USER_ID / ADMIN_PASSWORD).
                  </p>
                ) : (
                  <form onSubmit={handleChangeCredentials} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className={LABEL_CLASS}>Current Password</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>New User ID</label>
                        <input
                          type="text"
                          value={newUserId}
                          onChange={(e) => setNewUserId(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>
                          New Password (8+ chars)
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {credMessage && (
                      <p
                        className={`text-xs ${
                          credMessage.type === 'success'
                            ? 'text-emerald-400'
                            : 'text-[#ff6b6b]'
                        }`}
                      >
                        {credMessage.text}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="bg-[#222222] hover:bg-[#FFC928] text-white hover:text-[#080808] border border-white/15 font-display font-bold tracking-wider uppercase text-xs px-5 py-2.5 rounded-sm transition-colors cursor-pointer"
                    >
                      Update User ID &amp; Password
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* Step-by-step Previous / Next Navigation Bar */}
          <div className="pt-4 pb-8 flex items-center justify-between gap-4 border-t border-white/10">
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={() => setActiveStepIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-2 bg-[#141414] hover:bg-[#1f1f1f] disabled:opacity-35 text-white border border-white/15 rounded-sm px-5 py-2.5 text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </button>

            <div className="flex items-center gap-3">
              {activeStepIndex < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveStepIndex((prev) =>
                      Math.min(STEPS.length - 1, prev + 1)
                    )
                  }
                  className="inline-flex items-center gap-2 bg-[#D62828] hover:brightness-110 text-white font-display font-bold tracking-wider uppercase text-xs px-6 py-2.5 rounded-sm cursor-pointer"
                >
                  <span>Next Step: {STEPS[activeStepIndex + 1].title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-2 bg-[#FFC928] hover:brightness-110 text-[#080808] font-display font-bold tracking-wider uppercase text-xs px-6 py-2.5 rounded-sm cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Finish & Save Website'}</span>
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

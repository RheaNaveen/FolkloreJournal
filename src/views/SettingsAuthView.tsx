import React, { useState } from 'react';
import { ForkloreMark } from '../components/ForkloreLogo';
import { SafeImage } from '../components/SafeImage';
import { useJournal } from '../store/JournalContext';

export function SettingsAuthView() {
  const {
    state,
    updateProfile,
    updatePrivacy,
    signIn,
    exportArchive,
    resetDemoData,
    showToast,
  } = useJournal();

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.profile.name);
  const [emailDraft, setEmailDraft] = useState(state.profile.email);
  const [cityDraft, setCityDraft] = useState(state.profile.city);

  const [authMode, setAuthMode] = useState<'signin' | 'register' | 'reset'>('signin');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('••••••••••');
  const [registerName, setRegisterName] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: nameDraft.trim() || state.profile.name,
      email: emailDraft.trim() || state.profile.email,
      city: cityDraft.trim() || state.profile.city,
    });
    setEditingProfile(false);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'reset') {
      showToast('If an account exists, a password reset email has been queued.', 'teal');
      setAuthMode('signin');
      return;
    }
    signIn(loginEmail || state.profile.email, authMode === 'register' ? registerName : undefined);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
      {/* Left: Profile, Privacy, Preferences, Data Export */}
      <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
        {/* Profile Card */}
        <div className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg">
          {!editingProfile ? (
            <div className="flex items-center gap-gutter-md lg:gap-gutter-lg">
              <SafeImage
                src={state.profile.avatarUrl}
                alt={state.profile.name}
                fallbackIcon="person"
                className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-cover border border-surface-border shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h1 className="font-headline text-headline-md text-deep-ink truncate">
                  {state.profile.name}
                </h1>
                <p className="font-body text-body-sm lg:text-body-md text-ink-muted truncate">
                  {state.profile.email} · {state.profile.city}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(state.profile.name);
                    setEmailDraft(state.profile.email);
                    setCityDraft(state.profile.city);
                    setEditingProfile(true);
                  }}
                  className="mt-2 px-3 py-1 rounded-full bg-surface-warm font-label text-label-sm text-deep-ink hover:bg-coral-tint hover:text-coral-deep transition-colors cursor-pointer"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-deep-ink">Edit Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-ink-muted">Full Name</span>
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-ink-muted">City</span>
                  <input
                    type="text"
                    value={cityDraft}
                    onChange={(e) => setCityDraft(e.target.value)}
                    className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-label-sm text-ink-muted">Email</span>
                  <input
                    type="email"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-gutter-md py-1.5 rounded-full bg-surface border border-surface-border font-label text-label-sm text-deep-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-1.5 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-sm cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Privacy & Sharing Settings */}
        <div className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-deep-ink">Privacy &amp; Sharing</h2>
          <div className="flex items-center justify-between py-2 border-b border-surface-border gap-4">
            <div>
              <p className="font-label text-label-md text-deep-ink">Default journal visibility</p>
              <p className="font-body text-body-sm text-ink-muted">
                All new food and stay logs are private to you.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-teal-tint text-teal-deep font-label text-label-sm shrink-0">
              Private
            </span>
          </div>
          <label className="flex items-center justify-between py-2 border-b border-surface-border gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-md text-deep-ink">Allow single-review sharing</p>
              <p className="font-body text-body-sm text-ink-muted">
                Generate a card for one dish without exposing your journal.
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.privacy.allowSingleReviewShare}
              onChange={(e) => updatePrivacy({ allowSingleReviewShare: e.target.checked })}
              aria-label="Allow single-review sharing"
              className="w-5 h-5 rounded accent-coral-deep cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between py-2 gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-md text-deep-ink">Monthly memory digest</p>
              <p className="font-body text-body-sm text-ink-muted">
                A quiet summary of what you savoured each month.
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.privacy.monthlyMemoryDigest}
              onChange={(e) => updatePrivacy({ monthlyMemoryDigest: e.target.checked })}
              aria-label="Monthly memory digest"
              className="w-5 h-5 rounded accent-coral-deep cursor-pointer"
            />
          </label>
        </div>

        {/* Data Export */}
        <div className="bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-deep-ink">Your Journal Archive</h2>
            <p className="font-body text-body-sm text-ink-muted">
              Download your personal notes, dish ratings, and photos anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetDemoData}
              className="px-gutter-md py-2 rounded-full bg-surface border border-surface-border font-label text-label-sm text-ink-muted hover:text-deep-ink cursor-pointer"
            >
              Reset Sample
            </button>
            <button
              type="button"
              onClick={exportArchive}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-teal-deep text-on-teal-deep font-label text-label-md hover:opacity-90 cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                download
              </span>
              Export Archive
            </button>
          </div>
        </div>
      </section>

      {/* Right: Branded Login / Sign-In Card Preview */}
      <aside className="lg:col-span-5 bg-surface rounded-md border border-surface-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center text-center gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <ForkloreMark className="w-7 h-7 text-juicy-coral" />
            <span className="font-display text-headline-md text-deep-ink">Forklore</span>
          </div>
          <p className="font-body text-body-sm text-ink-muted">Every bite has a story.</p>
        </div>

        <form onSubmit={handleAuthSubmit} className="flex flex-col gap-gutter-md">
          {authMode === 'register' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-deep-ink">Full name</span>
              <input
                type="text"
                value={registerName}
                onChange={(e) => setRegisterName(e.target.value)}
                placeholder="Your name"
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
              />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-deep-ink">Email address</span>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="you@example.com"
              className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
            />
          </label>
          {authMode !== 'reset' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-deep-ink">Password</span>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
              />
            </label>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'reset' ? 'signin' : 'reset')}
              className="font-label text-label-sm text-coral-deep hover:underline cursor-pointer"
            >
              {authMode === 'reset' ? 'Back to sign in' : 'Forgot password?'}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'register' ? 'signin' : 'register')}
              className="font-label text-label-sm text-teal-deep hover:underline cursor-pointer"
            >
              {authMode === 'register' ? 'Already have an account?' : 'Create account'}
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-lg hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer"
          >
            {authMode === 'register'
              ? 'Create Private Journal'
              : authMode === 'reset'
                ? 'Send Reset Link'
                : 'Sign In to My Journal'}
          </button>
        </form>
      </aside>
    </div>
  );
}

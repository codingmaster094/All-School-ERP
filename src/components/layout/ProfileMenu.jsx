'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ChevronDown, LogOut, User } from 'lucide-react';

export function ProfileMenu({ role = 'admin' }) {
  const [open, setOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const menuRef = useRef(null);
  const router = useRouter();
  const tCommon = useTranslations('common');
  const tRoles = useTranslations('roles');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.avatarUrl) setAvatarUrl(data.avatarUrl);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
    }
  };

  const roleLabel = tRoles(role);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted cursor-pointer"
      >
        <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <User className="h-4 w-4" />
          )}
        </span>
        <span className="hidden sm:inline max-w-[120px] truncate">{roleLabel}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-surface p-1.5 shadow-lg z-40">
          <div className="border-b border-border px-3 py-2">
            <p className="text-xs text-muted-foreground">{tCommon('profile')}</p>
            <p className="truncate text-sm font-semibold text-foreground">{roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger-soft transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{tCommon('logout')}</span>
          </button>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Bell,
  GraduationCap,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { ROLE_NAVIGATION, STAFF_MODULE_NAV } from '@/config/navigation';
import { useStaffType } from '@/components/staff/StaffTypeContext';
import { Drawer } from '@/components/ui/Drawer';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProfileMenu } from './ProfileMenu';
import { ThemeToggle } from './ThemeToggle';

export function AppShell({ role = 'admin', children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const pathname = usePathname();
  const tApp = useTranslations('app');
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const tRoles = useTranslations('roles');

  const { staffType } = useStaffType();
  const baseItems = ROLE_NAVIGATION[role] || ROLE_NAVIGATION.admin;
  const navItems =
    role === 'staff' && STAFF_MODULE_NAV[staffType]
      ? [baseItems[0], STAFF_MODULE_NAV[staffType], ...baseItems.slice(1)]
      : baseItems;
  const mobilePrimaryItems = navItems.slice(0, 4);
  const mobileOverflowItems = navItems.slice(4);

  const isActive = (href) => {
    if (href === `/${role}`) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex min-h-screen md:h-screen md:overflow-hidden bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex md:h-full flex-col border-r border-border bg-surface transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link
            href={`/${role}`}
            className="flex min-h-[44px] min-w-[44px] items-center gap-2.5 overflow-hidden rounded-lg"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </span>
            {!collapsed && (
              <span className="truncate text-base font-bold tracking-tight">
                {tApp('name')}
              </span>
            )}
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                title={collapsed ? tNav(item.key) : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="truncate">{tNav(item.key)}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? tCommon('expandSidebar') : tCommon('collapseSidebar')}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <>
                <PanelLeftClose className="h-5 w-5" />
                <span>{tCommon('collapseSidebar')}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col md:h-full md:overflow-hidden">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-xs md:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={`/${role}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground md:hidden"
            >
              <GraduationCap className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {tRoles(role)}
              </p>
              <p className="hidden sm:block truncate text-xs text-muted-foreground">
                {tApp('tagline')}
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 rounded-xl border border-border bg-surface-muted/60 px-3 py-1.5 w-64">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              type="search"
              placeholder={tCommon('search')}
              aria-label={tCommon('search')}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/${role}/notices`}
              aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent" />
            </Link>
            <ThemeToggle />
            <LanguageSwitcher />
            <ProfileMenu role={role} />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 md:overflow-y-auto p-4 pb-24 md:p-6 md:pb-6">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-border bg-surface px-1 md:hidden">
        {mobilePrimaryItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="max-w-[64px] truncate">{tNav(item.key)}</span>
            </Link>
          );
        })}

        {mobileOverflowItems.length > 0 && (
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground cursor-pointer"
          >
            <MoreHorizontal className="h-5 w-5" />
            <span>{tCommon('more')}</span>
          </button>
        )}
      </nav>

      {/* Mobile Overflow Drawer */}
      <Drawer
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={tCommon('menu')}
        position="bottom"
      >
        <div className="grid grid-cols-2 gap-2">
          {mobileOverflowItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                  active
                    ? 'border-primary/30 bg-primary-soft text-primary'
                    : 'border-border bg-surface text-foreground'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{tNav(item.key)}</span>
              </Link>
            );
          })}
        </div>
      </Drawer>
    </div>
  );
}

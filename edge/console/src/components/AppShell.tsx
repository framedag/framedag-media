// Copyright (C) <2026> FrameDAG
//
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react'
import {
  Activity,
  ChevronRight,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings2,
  Sun,
  Video,
  X,
} from 'lucide-react'

import { BrandMark } from '@/components/BrandMark'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useConsole } from '@/context/ConsoleContext'
import { useI18n } from '@/i18n/I18nContext'
import { cn } from '@/lib/utils'

export type NavPage = 'overview' | 'sessions' | 'apikeys' | 'metrics'

interface AppShellProps {
  activePage: NavPage
  onNavigate: (page: NavPage) => void
  breadcrumb?: string
  pageTitle: string
  children: React.ReactNode
}

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Cluster Overview', icon: LayoutDashboard },
  { id: 'sessions', label: 'MediaSession Management', icon: Video },
  { id: 'apikeys', label: 'API Keys', icon: KeyRound },
  { id: 'metrics', label: 'Metrics', icon: Activity },
]

export function AppShell({ activePage, onNavigate, breadcrumb, pageTitle, children }: AppShellProps) {
  const { t } = useI18n()
  const {
    config,
    user,
    status,
    latencyMs,
    theme,
    toggleTheme,
    setConnectionDialogOpen,
    triggerRefresh,
    logout,
  } = useConsole()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('framedag_media_sidebar_collapsed') === '1'
    } catch {
      return false
    }
  })

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('framedag_media_sidebar_collapsed', next ? '1' : '0')
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  const statusBadge = (() => {
    switch (status) {
      case 'connected':
        return (
          <Badge variant="success" className="gap-1.5 cursor-pointer">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {t('Connected')}{latencyMs !== null ? ` · ${latencyMs}ms` : ''}
          </Badge>
        )
      case 'demo':
        return (
          <Badge variant="info" className="gap-1.5 cursor-pointer">
            <span className="size-1.5 rounded-full bg-sky-500" />
            {t('Demo Mode')}
          </Badge>
        )
      case 'checking':
        return (
          <Badge variant="secondary" className="gap-1.5 cursor-pointer">
            <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse" />
            {t('Checking connection')}
          </Badge>
        )
      default:
        return (
          <Badge variant="destructive" className="gap-1.5 cursor-pointer">
            <span className="size-1.5 rounded-full bg-destructive" />
            {t('Disconnected')}
          </Badge>
        )
    }
  })()

  const renderSidebarContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand */}
      <div
        className={cn(
          'flex h-14 items-center border-b border-sidebar-border shrink-0',
          isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-4',
        )}
      >
        <BrandMark className="size-7 shrink-0" />
        {!isCollapsed && (
          <div className="flex flex-col leading-none min-w-0">
            <span className="text-sm font-semibold tracking-tight text-foreground truncate">
              FrameDAG Media Console
            </span>
            <span className="text-[11px] text-muted-foreground mt-0.5 truncate">
              C++20 · WebRTC M161
            </span>
          </div>
        )}
        <button
          type="button"
          className="ml-auto lg:hidden text-muted-foreground hover:text-foreground cursor-pointer"
          onClick={() => setMobileOpen(false)}
          aria-label={t('Close menu')}
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2.5" aria-label={t('Main navigation')}>
        {!isCollapsed && (
          <div className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {t('Control Plane')}
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              type="button"
              id={`nav-${item.id}`}
              title={isCollapsed ? t(item.label) : undefined}
              onClick={() => {
                onNavigate(item.id)
                setMobileOpen(false)
              }}
              className={cn(
                'flex w-full items-center rounded-md text-sm font-medium transition-colors cursor-pointer',
                isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-2.5 py-2',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-foreground',
              )}
            >
              <Icon
                className={cn(
                  'size-4 shrink-0',
                  active ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-85',
                )}
              />
              {!isCollapsed && <span className="truncate">{t(item.label)}</span>}
            </button>
          )
        })}
      </nav>

      {/* Active identity & endpoint footer */}
      <div className="p-2.5 border-t border-sidebar-border shrink-0 space-y-2">
        {!isCollapsed && (
          <div className="rounded-lg border border-sidebar-border bg-muted/40 p-2.5 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-foreground truncate">{user?.name ?? '—'}</span>
              <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                {user?.kind === 'oidc_user'
                  ? 'OIDC'
                  : user?.kind === 'api_key'
                    ? 'API Key'
                    : 'Admin'}
              </Badge>
            </div>
            <div className="font-mono text-[11px] text-muted-foreground truncate" title={config.apiBaseUrl}>
              {config.demoMode ? 'local://mock-cluster' : config.apiBaseUrl}
            </div>
          </div>
        )}
        <div className={cn('flex gap-1.5', isCollapsed && 'flex-col items-center')}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(isCollapsed ? 'size-8 p-0 justify-center' : 'flex-1 justify-start')}
            id="btn-open-connection"
            onClick={() => {
              setConnectionDialogOpen(true)
              setMobileOpen(false)
            }}
            title={t('Endpoint')}
          >
            <Settings2 className="size-3.5" />
            {!isCollapsed && t('Endpoint')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(isCollapsed && 'size-8 p-0 justify-center')}
            id="btn-logout"
            onClick={() => void logout()}
            title={t('Sign out')}
          >
            <LogOut className="size-3.5" />
            {!isCollapsed && t('Sign out')}
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn('hidden lg:flex w-full text-muted-foreground', isCollapsed ? 'justify-center px-0' : 'justify-start')}
          onClick={toggleCollapsed}
          title={isCollapsed ? t('Expand sidebar') : t('Collapse sidebar')}
        >
          {isCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!isCollapsed && <span>{t('Collapse sidebar')}</span>}
        </Button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:flex-col border-r border-sidebar-border z-20 transition-[width] duration-200',
          collapsed ? 'lg:w-16' : 'lg:w-60',
        )}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] border-r border-sidebar-border shadow-xl">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      <div
        className={cn(
          'flex flex-1 flex-col min-w-0 transition-[padding] duration-200',
          collapsed ? 'lg:pl-16' : 'lg:pl-60',
        )}
      >
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-4 lg:px-6 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label={t('Open menu')}
          >
            <Menu className="size-4" />
          </Button>

          <div className="flex items-center gap-1.5 min-w-0 text-sm">
            {breadcrumb && (
              <>
                <span className="text-muted-foreground hidden sm:inline truncate">{breadcrumb}</span>
                <ChevronRight className="size-3.5 text-muted-foreground hidden sm:inline shrink-0" />
              </>
            )}
            <span className="font-medium text-foreground truncate">{pageTitle}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConnectionDialogOpen(true)}
              id="btn-status-pill"
              className="outline-none"
            >
              {statusBadge}
            </button>
            <Separator orientation="vertical" className="h-5 mx-0.5 hidden sm:block" />
            <LanguageSwitcher />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={triggerRefresh}
              title={t('Refresh data')}
              id="btn-global-refresh"
            >
              <RefreshCw className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={toggleTheme}
              title={theme === 'dark' ? t('Switch to light mode') : t('Switch to dark mode')}
              id="btn-theme-toggle"
            >
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}

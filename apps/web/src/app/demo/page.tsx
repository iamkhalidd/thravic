'use client';

// The public demo. The shell mirrors app/dashboard/layout.tsx and uses the same
// dash-* classes, so it collapses to an off-canvas sidebar on small screens.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogoMark, ThemedLogo } from '@/components/ThemedLogo';
import {
    LayoutDashboard, Globe, Target, MousePointer2, Video, Sparkles, FileBarChart,
    Settings, ChevronDown, ArrowRight, Megaphone, FileText, Route, MonitorSmartphone,
    MousePointerClick, FileInput, AlertTriangle, TrendingUp, Calendar, PanelLeftClose,
    Gauge, UsersRound, Menu, RefreshCw, Download, Smartphone, Check, FlaskConical,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
    OverviewView, TrafficSourcesView, CampaignsView, TrendsView,
    BehaviorPagesView, FunnelsView, HeatmapsView, SessionsView,
    InsightsView, ReportsView, BehaviorPathsView, BehaviorDevicesView,
    ErrorsView, PerformanceView, FormsView, RageClicksView, TeamView, SettingsView,
    VersionsView, ExperimentsView, DemoAppContext,
} from './DemoViews';
import { app as sampleApp } from './demoData';

type DemoView = 'overview' | 'traffic-sources' | 'traffic-campaigns' | 'traffic-trends'
    | 'behavior-pages' | 'behavior-paths' | 'behavior-devices' | 'behavior-versions' | 'funnels' | 'experiments' | 'heatmaps' | 'sessions' | 'insights' | 'reports'
    | 'monitoring-errors' | 'monitoring-performance' | 'monitoring-forms' | 'monitoring-rage-clicks' | 'team' | 'settings';

interface NavLeaf { id: DemoView; label: string; icon: React.ElementType; appLabel?: string }
/** A sidebar section; the first one has no heading. */
interface NavEntry { label: string; children: NavLeaf[] }

const navStructure: NavEntry[] = [
    {
        label: '', children: [
            { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
            { id: 'insights', icon: Sparkles, label: 'AI insights' },
            { id: 'reports', icon: FileBarChart, label: 'Reports' },
        ],
    },
    {
        label: 'Traffic', children: [
            { id: 'traffic-sources', icon: Globe, label: 'Sources' },
            { id: 'traffic-campaigns', icon: Megaphone, label: 'Campaigns' },
            { id: 'traffic-trends', icon: TrendingUp, label: 'Trends' },
        ],
    },
    {
        label: 'Activity', children: [
            { id: 'behavior-pages', icon: FileText, label: 'Pages', appLabel: 'Screens' },
            { id: 'behavior-paths', icon: Route, label: 'Page flow', appLabel: 'Screen flow' },
            { id: 'funnels', icon: Target, label: 'Funnels' },
            { id: 'experiments', icon: FlaskConical, label: 'Experiments' },
            { id: 'behavior-devices', icon: MonitorSmartphone, label: 'Devices' },
            { id: 'behavior-versions', icon: Smartphone, label: 'App versions' },
        ],
    },
    {
        label: 'Recordings', children: [
            { id: 'sessions', icon: Video, label: 'Session recordings' },
            { id: 'heatmaps', icon: MousePointer2, label: 'Heatmaps' },
            { id: 'monitoring-rage-clicks', icon: MousePointerClick, label: 'Rage clicks' },
            { id: 'monitoring-forms', icon: FileInput, label: 'Forms' },
        ],
    },
    {
        label: 'Problems', children: [
            { id: 'monitoring-errors', icon: AlertTriangle, label: 'Errors' },
            { id: 'monitoring-performance', icon: Gauge, label: 'Page speed' },
        ],
    },
];

// The same split as lib/platform.ts: pages that only make sense for one kind of property.
const WEB_ONLY: DemoView[] = [
    'traffic-sources', 'traffic-campaigns', 'monitoring-errors', 'monitoring-performance',
    'monitoring-forms', 'monitoring-rage-clicks', 'heatmaps', 'sessions',
];
const APP_ONLY: DemoView[] = ['behavior-versions'];

const fits = (view: DemoView, app: boolean) => !(app ? WEB_ONLY : APP_ONLY).includes(view);

/** The sidebar for a website or the app: drops what doesn't fit (and any section left empty), uses app wording. */
function navFor(app: boolean): NavEntry[] {
    return navStructure.flatMap(section => {
        const children = section.children
            .filter(c => fits(c.id, app))
            .map(c => ({ ...c, label: app && c.appLabel ? c.appLabel : c.label }));
        return children.length ? [{ ...section, children }] : [];
    });
}

const PROPERTIES = [
    { app: false, name: 'demo-site.com', icon: Globe },
    { app: true, name: sampleApp.name, icon: Smartphone },
] as const;

const viewComponents: Record<DemoView, React.ComponentType> = {
    'overview': OverviewView,
    'traffic-sources': TrafficSourcesView,
    'traffic-campaigns': CampaignsView,
    'traffic-trends': TrendsView,
    'behavior-pages': BehaviorPagesView,
    'behavior-paths': BehaviorPathsView,
    'behavior-devices': BehaviorDevicesView,
    'behavior-versions': VersionsView,
    'monitoring-errors': ErrorsView,
    'monitoring-performance': PerformanceView,
    'monitoring-forms': FormsView,
    'monitoring-rage-clicks': RageClicksView,
    'funnels': FunnelsView,
    'experiments': ExperimentsView,
    'heatmaps': HeatmapsView,
    'sessions': SessionsView,
    'insights': InsightsView,
    'reports': ReportsView,
    'team': TeamView,
    'settings': SettingsView,
};

const datePresets = [
    { value: '7d', label: 'Last 7 days' },
    { value: '14d', label: 'Last 14 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
];

export default function DemoPage() {
    const [activeView, setActiveView] = useState<DemoView>('overview');
    const [dateRange, setDateRange] = useState('14d');
    const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [comparisonEnabled, setComparisonEnabled] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    // The demo has two properties, like an account with a website and an app.
    const [appSelected, setAppSelected] = useState(false);
    const [switcherOpen, setSwitcherOpen] = useState(false);

    // Landing page links open a specific view, e.g. /demo?view=sessions or /demo?property=app
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const app = params.get('property') === 'app';
        const view = params.get('view');
        setAppSelected(app);
        if (view && view in viewComponents && fits(view as DemoView, app)) setActiveView(view as DemoView);
    }, []);

    const selectProperty = (app: boolean) => {
        setSwitcherOpen(false);
        if (app === appSelected) return;
        setAppSelected(app);
        // A page the other kind of property doesn't have falls back to the overview.
        if (!fits(activeView, app)) setActiveView('overview');
    };
    const nav = navFor(appSelected);
    const current = PROPERTIES[appSelected ? 1 : 0];

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth <= 1024);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    // On mobile the sidebar is a 240px overlay and the collapse state is ignored.
    const collapsed = sidebarCollapsed && !isMobile;
    const sidebarWidth = isMobile ? 240 : (sidebarCollapsed ? 56 : 240);
    const mainMarginLeft = isMobile ? 0 : sidebarWidth;

    const toggleSidebar = () => {
        if (isMobile) setMobileSidebarOpen(open => !open);
        else setSidebarCollapsed(c => !c);
    };

    const go = (view: DemoView) => {
        setActiveView(view);
        setMobileSidebarOpen(false);
        window.scrollTo({ top: 0 });
    };

    const ActiveComponent = viewComponents[activeView];
    const currentDatePreset = datePresets.find(p => p.value === dateRange);

    const navItemStyle: React.CSSProperties = {
        width: '100%', display: 'flex', alignItems: 'center',
        gap: '12px',
        padding: collapsed ? '8px 0' : '6px 12px',
        justifyContent: collapsed ? 'center' : 'flex-start',
        border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '0.875rem', lineHeight: '20px',
        textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden',
    };
    const iconButton: React.CSSProperties = {
        width: 40, height: 40, padding: 0, border: 'none', borderRadius: '8px', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    };
    const navClass = (active: boolean) => `dash-nav-item${active ? ' is-active' : ''}`;

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* ── Sidebar ── */}
            <aside className={`dash-sidebar${mobileSidebarOpen ? ' mobile-open' : ''}`} style={{ width: `${sidebarWidth}px` }}>
                <div style={{
                    display: 'flex', alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'space-between',
                    padding: collapsed ? '0' : '0 12px 0 24px', height: '64px', flexShrink: 0,
                }}>
                    {collapsed ? (
                        // The mark stands in for the wordmark and opens the sidebar again.
                        <button type="button" onClick={toggleSidebar} title="Expand sidebar" aria-label="Expand sidebar"
                            className="dash-nav-item" style={iconButton}>
                            <LogoMark size={28} />
                        </button>
                    ) : (
                        <>
                            <Link href="/" aria-label="Thravic home" style={{ display: 'flex', alignItems: 'center' }}>
                                <ThemedLogo height={28} onBlue />
                            </Link>
                            <button type="button" onClick={toggleSidebar} className="dash-nav-item" style={iconButton}
                                title={isMobile ? 'Close menu' : 'Collapse sidebar'}
                                aria-label={isMobile ? 'Close menu' : 'Collapse sidebar'}>
                                <PanelLeftClose size={16} aria-hidden="true" />
                            </button>
                        </>
                    )}
                </div>

                {!collapsed && (
                    <div style={{ padding: '8px 12px', flexShrink: 0, position: 'relative' }}>
                        <button type="button" className="dash-site-picker" onClick={() => setSwitcherOpen(o => !o)} aria-expanded={switcherOpen} aria-haspopup="listbox"
                            style={{
                                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                height: '40px', padding: '0 12px', cursor: 'pointer', background: 'var(--color-bg-primary)',
                                border: '1px solid var(--color-border)', borderRadius: '8px',
                                fontSize: '0.875rem', color: 'var(--color-text-primary)',
                            }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <current.icon size={14} />
                                {current.name}
                            </span>
                            <ChevronDown size={14} />
                        </button>
                        {switcherOpen && (
                            <div role="listbox" aria-label="Property" className="pop" style={{
                                position: 'absolute', left: 12, right: 12, top: 'calc(100% - 4px)', zIndex: 60, padding: 4,
                            }}>
                                {(['Websites', 'Apps'] as const).map((heading, i) => {
                                    const p = PROPERTIES[i];
                                    const selected = p.app === appSelected;
                                    return (
                                        <div key={heading}>
                                            <div style={{
                                                padding: '8px 8px 4px', fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-text-muted)',
                                            }}>{heading}</div>
                                            <button type="button" role="option" aria-selected={selected} onClick={() => selectProperty(p.app)}
                                                style={{
                                                    width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 8,
                                                    background: selected ? 'var(--color-bg-hover)' : 'transparent', border: 'none',
                                                    cursor: 'pointer', fontSize: '0.875rem', fontWeight: selected ? 600 : 400, color: 'var(--color-text-primary)', textAlign: 'left',
                                                }}>
                                                <p.icon size={14} />
                                                <span style={{ flex: 1 }}>{p.name}</span>
                                                {selected && <Check size={14} />}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                <nav aria-label="Demo dashboard" className="no-scrollbar" style={{
                    flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: collapsed ? '8px' : '8px 12px 16px',
                }}>
                    {nav.map(section => (
                        <div key={section.label || 'main'} role="group" aria-label={section.label || undefined}
                            style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: section.label ? 16 : 0 }}>
                            {section.label && (collapsed ? (
                                <div aria-hidden="true" style={{ height: 1, margin: '0 8px 8px', background: 'var(--color-sidebar-border)' }} />
                            ) : (
                                <div style={{
                                    padding: '0 12px 4px', fontSize: '0.875rem', lineHeight: '20px', fontWeight: 500, color: 'var(--color-text-muted)',
                                }}>{section.label}</div>
                            ))}
                            {section.children.map(item => {
                                const Icon = item.icon;
                                const active = item.id === activeView;
                                return (
                                    <button key={item.id} type="button" onClick={() => go(item.id)} aria-current={active ? 'page' : undefined}
                                        className={navClass(active)} style={navItemStyle} title={collapsed ? item.label : undefined}>
                                        <Icon size={16} style={{ flexShrink: 0 }} />
                                        {!collapsed && <span>{item.label}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                <div style={{ borderTop: '1px solid var(--color-sidebar-border)', padding: collapsed ? '8px' : '8px 12px', flexShrink: 0 }}>
                    <button type="button" onClick={() => go('settings')} className={navClass(activeView === 'settings')} style={navItemStyle} title={collapsed ? 'Site settings' : undefined}>
                        <Settings size={16} style={{ flexShrink: 0 }} />
                        {!collapsed && <span>Site settings</span>}
                    </button>
                    <button type="button" onClick={() => go('team')} className={navClass(activeView === 'team')} style={navItemStyle} title={collapsed ? 'Team' : undefined}>
                        <UsersRound size={16} style={{ flexShrink: 0 }} />
                        {!collapsed && <span>Team</span>}
                    </button>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: collapsed ? '0' : '8px',
                        padding: collapsed ? '8px 0' : '8px 12px', marginTop: '4px',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                    }}>
                        <div aria-hidden="true" style={{
                            width: '32px', height: '32px', borderRadius: '50%', background: 'var(--on-brand)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)',
                            fontWeight: 600, fontSize: '0.75rem', flexShrink: 0,
                        }}>D</div>
                        {!collapsed && (
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Demo User</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>demo@example.com</div>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* ── Main ── */}
            <main className="dash-main" style={{ marginLeft: `${mainMarginLeft}px` }}>
                {/* Sits where the real dashboard shows its announcement banners. */}
                <div className="demo-banner">
                    <span>This is a demo with sample data.</span>
                    <Link href="/register" className="demo-banner-link">
                        {appSelected ? 'Track your own app' : 'Track your own site'} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                </div>

                <header className="dash-topbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                        <button type="button" className="dash-hamburger" onClick={() => setMobileSidebarOpen(o => !o)}
                            title="Open menu" aria-label="Open menu" aria-expanded={mobileSidebarOpen}>
                            <Menu size={18} />
                        </button>

                        <div style={{ position: 'relative' }}>
                            <button type="button" className="dash-control" onClick={() => setDateDropdownOpen(o => !o)} aria-expanded={dateDropdownOpen}>
                                <Calendar size={14} />
                                <span>{currentDatePreset?.label || 'Date range'}</span>
                                <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
                            </button>
                            {dateDropdownOpen && (
                                <div className="pop" style={{
                                    position: 'absolute', top: '100%', left: 0, marginTop: '4px', padding: '4px', zIndex: 100, minWidth: '176px',
                                }}>
                                    {datePresets.map(preset => (
                                        <button key={preset.value} type="button"
                                            onClick={() => { setDateRange(preset.value); setDateDropdownOpen(false); }}
                                            className={`menu-item${dateRange === preset.value ? ' is-active' : ''}`}>{preset.label}</button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button type="button" className="dash-control desktop-only" onClick={() => setComparisonEnabled(c => !c)} aria-pressed={comparisonEnabled}>
                            <TrendingUp size={14} />
                            <span>Compare</span>
                        </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <ThemeToggle />
                        <button type="button" className="dash-control desktop-only" title="Live updates are off in the demo" disabled>
                            <RefreshCw size={14} />
                            <span>Live</span>
                        </button>
                        <button type="button" className="dash-control desktop-only" onClick={() => go('reports')}>
                            <Download size={14} />
                            <span>Export</span>
                        </button>
                    </div>
                </header>

                <div className="dash-content">
                    <DemoAppContext.Provider value={appSelected}>
                        {/* Keyed so per-view state (selected tab, open insight) resets on a switch */}
                        <ActiveComponent key={appSelected ? 'app' : 'web'} />
                    </DemoAppContext.Provider>
                </div>
            </main>

            <div className={`dash-sidebar-overlay${mobileSidebarOpen ? ' active' : ''}`} onClick={() => setMobileSidebarOpen(false)} />
        </div>
    );
}

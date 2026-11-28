import { useState, useEffect } from "react";
import { NavLink, useNavigate, Outlet, Link } from "react-router-dom";
import { UserButton, OrganizationSwitcher, Show } from "@clerk/react";
import {
  LayoutDashboard,
  Megaphone,
  CalendarDays,
  Image,
  Award,
  Building2,
  Activity,
  Mail,
  Settings,
  FileText,
  LogOut,
  ExternalLink,
  Images,
  Users,
  ScrollText,
  Trash2,
  ChevronDown,
  Menu,
  X,
  Inbox,
  Share2,
  MessageCircle,
  ShieldCheck,
  KeyRound,
} from "lucide-react";
import { clearSession, getUser, hasPermission, refreshSession } from "./api";
import { PERMISSIONS } from "./permissions";

const HAS_CLERK = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

const groups = [
  {
    label: null,
    links: [
      {
        to: "/admin",
        label: "Dashboard",
        icon: LayoutDashboard,
        end: true,
        permission: PERMISSIONS.DASHBOARD_VIEW,
      },
    ],
  },
  {
    label: "Website & Institutional",
    links: [
      { to: "/admin/pages", label: "Page Content", icon: FileText, permission: PERMISSIONS.PAGES_VIEW },
      { to: "/admin/leadership", label: "Leadership Messages", icon: Users, permission: PERMISSIONS.SETTINGS_VIEW },
      { to: "/admin/site-settings", label: "Site Settings", icon: Settings, permission: PERMISSIONS.SETTINGS_VIEW },
    ],
  },
  {
    label: "Academic & Content",
    links: [
      { to: "/admin/inbox", label: "Content Inbox", icon: Inbox, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/notices", label: "Notices & Circulars", icon: Megaphone, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/events", label: "Events & Calendar", icon: CalendarDays, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/activities", label: "Activities & Clubs", icon: Activity, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/achievements", label: "Hall of Fame", icon: Award, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/facilities", label: "Facilities & Labs", icon: Building2, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/gallery", label: "Photo Gallery", icon: Image, permission: PERMISSIONS.CONTENT_VIEW },
      { to: "/admin/review", label: "Review Queue", icon: Inbox, permission: PERMISSIONS.CONTENT_REVIEW },
    ],
  },
  {
    label: "Communications & Desk",
    links: [
      { to: "/admin/inquiries", label: "WhatsApp Inquiries", icon: MessageCircle, permission: PERMISSIONS.MESSAGES_VIEW },
      { to: "/admin/messages", label: "Contact Inquiries", icon: Mail, permission: PERMISSIONS.MESSAGES_VIEW },
    ],
  },
  {
    label: "Integrations & Media",
    links: [
      { to: "/admin/integrations/facebook", label: "Facebook Sync", icon: Share2, permission: PERMISSIONS.SOCIAL_VIEW },
      { to: "/admin/media", label: "Media Library", icon: Images, permission: PERMISSIONS.MEDIA_VIEW },
    ],
  },
  {
    label: "System Administration",
    links: [
      { to: "/admin/users", label: "Staff & Users", icon: Users, permission: PERMISSIONS.USERS_VIEW },
      { to: "/admin/trash", label: "Trash & Archive", icon: Trash2, permission: PERMISSIONS.TRASH_VIEW },
      { to: "/admin/activity-logs", label: "Audit Logs", icon: ScrollText, permission: PERMISSIONS.ACTIVITY_LOGS_VIEW },
    ],
  },
];

const canView = (link) => !link.permission || hasPermission(link.permission);

function NavGroup({ group, onNavigate }) {
  const [open, setOpen] = useState(true);
  const links = group.links.filter(canView);
  if (!links.length) return null;

  if (!group.label) {
    return (
      <div className="space-y-1">
        {links.map((link) => (
          <NavItem key={link.to} link={link} onNavigate={onNavigate} />
        ))}
      </div>
    );
  }

  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 cursor-pointer"
      >
        <span>{group.label}</span>
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && (
        <div className="mt-1 space-y-0.5">
          {links.map((link) => (
            <NavItem key={link.to} link={link} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

function NavItem({ link, onNavigate }) {
  return (
    <NavLink
      to={link.to}
      end={link.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
          isActive
            ? "bg-navy text-white shadow-2xs font-bold"
            : "text-slate-600 hover:bg-slate-100 hover:text-navy"
        }`
      }
    >
      <link.icon size={16} className="shrink-0" />
      <span>{link.label}</span>
    </NavLink>
  );
}

function SidebarContent({ onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
          <Link to="/admin" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy font-display text-base font-bold text-gold ring-2 ring-gold/40 shadow-2xs transition group-hover:scale-105">
              K
            </div>
            <div>
              <span className="font-display text-base font-bold text-navy block leading-tight">
                KMES Portal
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                School CMS v2.0
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4 max-h-[calc(100vh-140px)]" aria-label="Admin Navigation">
          {groups.map((group, i) => (
            <NavGroup key={group.label || i} group={group} onNavigate={onNavigate} />
          ))}
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-slate-200/80 p-3 space-y-1 bg-slate-50/50">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white hover:text-navy hover:shadow-2xs transition"
        >
          <span className="flex items-center gap-2">
            <ExternalLink size={14} className="text-gold" />
            <span>View Public Site</span>
          </span>
          <span className="text-[10px] text-slate-400">New tab</span>
        </a>

        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const user = getUser();

  useEffect(() => {
    refreshSession();
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-slate-50/70 font-sans">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex sticky top-0 h-screen z-30">
        <SidebarContent onLogout={handleLogout} />
      </aside>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X size={18} />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header Bar */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="flex items-center gap-2 rounded-xl border border-slate-200 p-2 text-navy hover:bg-slate-50 cursor-pointer"
          >
            <Menu size={18} />
            <span className="font-display text-sm font-bold">KMES Admin</span>
          </button>
          <button onClick={handleLogout} className="text-xs font-bold text-red-600 hover:underline">
            Sign Out
          </button>
        </header>

        {/* Desktop Top Sub-Bar with System Health & User Info */}
        <div className="flex items-center justify-between border-b border-slate-200/90 bg-white px-6 py-2.5 text-xs text-slate-500 sticky top-0 z-20 shadow-2xs">
          {/* Left: System Status Indicator */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-emerald-700 font-semibold text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>System Online</span>
            </div>

            <span className="hidden sm:inline text-slate-300">•</span>

            <span className="hidden sm:inline text-slate-500">
              Kaseni Model Secondary English School CMS
            </span>
          </div>

          {/* Right: Authenticated User Pill */}
          <div className="flex items-center gap-3">
            {HAS_CLERK && (
              <Show when="signed-in">
                <OrganizationSwitcher
                  hidePersonal={false}
                  afterCreateOrganizationUrl="/admin"
                  afterLeaveOrganizationUrl="/admin"
                  afterSelectOrganizationUrl="/admin"
                />
                <UserButton />
              </Show>
            )}

            <div className="flex items-center gap-2">
              <span className="text-slate-500 hidden sm:inline">Signed in as</span>
              <span className="font-bold text-navy truncate max-w-[140px] sm:max-w-xs">
                {user?.name || user?.email}
              </span>
            </div>

            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                user?.role === "admin"
                  ? "bg-gold/20 text-[#8F7015] border border-gold/40"
                  : "bg-navy/10 text-navy border border-navy/20"
              }`}
            >
              <ShieldCheck size={11} className="inline mr-1" />
              {user?.role === "admin" ? "Admin" : "Editor"}
            </span>

            <Link
              to="/admin/users?changePassword=self"
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-navy hover:bg-slate-100 hover:border-navy transition"
              title="Change your password with email OTP verification"
            >
              <KeyRound size={12} className="text-gold" />
              <span className="hidden sm:inline">Password</span>
            </Link>
          </div>
        </div>

        {/* Routed Sub-pages */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

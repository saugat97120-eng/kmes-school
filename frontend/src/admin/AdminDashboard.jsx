import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  CalendarDays,
  Image,
  Award,
  Building2,
  Activity as ActivityIcon,
  Mail,
  Plus,
  Upload,
  FileText,
  Clock,
  Users,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { api } from "./api";

const contentCards = [
  { key: "notices", label: "Notices & Circulars", to: "/admin/notices", icon: Megaphone, color: "text-blue-600 bg-blue-50 border-blue-200" },
  { key: "events", label: "Events & Calendar", to: "/admin/events", icon: CalendarDays, color: "text-purple-600 bg-purple-50 border-purple-200" },
  { key: "activities", label: "Activities & Clubs", to: "/admin/activities", icon: ActivityIcon, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  { key: "achievements", label: "Hall of Fame", to: "/admin/achievements", icon: Award, color: "text-amber-600 bg-amber-50 border-amber-200" },
  { key: "facilities", label: "Facilities & Labs", to: "/admin/facilities", icon: Building2, color: "text-teal-600 bg-teal-50 border-teal-200" },
  { key: "gallery", label: "Photo Gallery", to: "/admin/gallery", icon: Image, color: "text-rose-600 bg-rose-50 border-rose-200" },
];

const quickActions = [
  { label: "New Notice", to: "/admin/notices", icon: Plus, variant: "gold" },
  { label: "New Event", to: "/admin/events", icon: Plus, variant: "default" },
  { label: "WhatsApp Inquiries", to: "/admin/inquiries", icon: MessageCircle, variant: "whatsapp" },
  { label: "Upload Photos", to: "/admin/media", icon: Upload, variant: "default" },
  { label: "Leadership Messages", to: "/admin/leadership", icon: Users, variant: "default" },
  { label: "Edit Pages", to: "/admin/pages", icon: FileText, variant: "default" },
];

function timeAgo(dateStr) {
  if (!dateStr) return "recently";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [inquiryStats, setInquiryStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([api.getDashboardStats(), api.getInquiryStats().catch(() => ({ data: null }))])
      .then(([statsRes, inqRes]) => {
        if (!ignore) {
          setStats(statsRes.data);
          if (inqRes?.data) setInquiryStats(inqRes.data);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            School Administration Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Real-time management for notices, academic events, admissions inquiries, and website media.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-navy shadow-2xs hover:bg-slate-50 transition"
          >
            <span>Live Site</span>
            <ExternalLink size={13} className="text-gold" />
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          ✕ {error}
        </div>
      )}

      {/* Quick Action Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {quickActions.map((qa) => {
          const isGold = qa.variant === "gold";
          const isWhatsapp = qa.variant === "whatsapp";
          return (
            <Link
              key={qa.label}
              to={qa.to}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition shadow-2xs ${
                isGold
                  ? "bg-gold text-navy hover:bg-gold-light"
                  : isWhatsapp
                  ? "bg-[#25D366] text-white hover:bg-[#20BA5A]"
                  : "bg-white text-navy border border-slate-200 hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              <qa.icon size={14} />
              <span>{qa.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Primary KPI Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* WhatsApp & Admissions Inquiries KPI */}
        <Link
          to="/admin/inquiries"
          className="deck-card p-5 group flex flex-col justify-between hover:border-[#25D366]/60 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              WhatsApp Inquiries
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 group-hover:bg-[#25D366] group-hover:text-white transition">
              <MessageCircle size={18} />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display text-3xl font-extrabold text-navy">
              {inquiryStats ? inquiryStats.total : "..."}
            </p>
            <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5 font-medium">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{inquiryStats ? `${inquiryStats.newCount || 0} pending review` : "Active desk"}</span>
            </p>
          </div>
        </Link>

        {/* Notices KPI */}
        <Link
          to="/admin/notices"
          className="deck-card p-5 group flex flex-col justify-between hover:border-gold transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Notices Published
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200 group-hover:bg-navy group-hover:text-white transition">
              <Megaphone size={18} />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display text-3xl font-extrabold text-navy">
              {stats?.content?.notices ? stats.content.notices.total : "..."}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats?.content?.notices
                ? `${stats.content.notices.published} live · ${stats.content.notices.draft} drafts`
                : "Live circulars"}
            </p>
          </div>
        </Link>

        {/* Events KPI */}
        <Link
          to="/admin/events"
          className="deck-card p-5 group flex flex-col justify-between hover:border-gold transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Calendar Events
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 border border-purple-200 group-hover:bg-navy group-hover:text-white transition">
              <CalendarDays size={18} />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display text-3xl font-extrabold text-navy">
              {stats?.content?.events ? stats.content.events.total : "..."}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats?.content?.events
                ? `${stats.content.events.published} scheduled`
                : "Academic schedule"}
            </p>
          </div>
        </Link>

        {/* Contact Messages KPI */}
        <Link
          to="/admin/messages"
          className="deck-card p-5 group flex flex-col justify-between hover:border-gold transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Contact Messages
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200 group-hover:bg-navy group-hover:text-white transition">
              <Mail size={18} />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display text-3xl font-extrabold text-navy">
              {stats?.messages ? stats.messages.total : "..."}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats?.messages ? `${stats.messages.unread || 0} unread` : "General inbox"}
            </p>
          </div>
        </Link>
      </div>

      {/* Secondary Resource Grid */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          School Content Modules
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {contentCards.map((c) => {
            const s = stats?.content?.[c.key];
            return (
              <Link
                key={c.key}
                to={c.to}
                className="deck-card p-5 group flex items-center justify-between hover:border-gold/40 transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${c.color}`}>
                    <c.icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-navy group-hover:text-gold transition">
                      {c.label}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {s ? `${s.published} published · ${s.draft} drafts` : "Loading..."}
                    </p>
                  </div>
                </div>
                <span className="font-display text-xl font-bold text-navy">
                  {s ? s.total : "..."}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Activity Logs & System Status */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Recent Activity Feed (8 cols) */}
        <div className="deck-card p-6 lg:col-span-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gold" />
              <h2 className="font-display text-base font-bold text-navy">
                Recent Audit Activity
              </h2>
            </div>
            <Link
              to="/admin/activity-logs"
              className="text-xs font-bold text-gold hover:text-navy transition"
            >
              All Logs →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {!stats ? (
              <p className="py-4 text-xs text-slate-400">Loading audit history...</p>
            ) : !stats.recentActivity?.length ? (
              <p className="py-6 text-center text-xs text-slate-400">No recent activity recorded.</p>
            ) : (
              stats.recentActivity.slice(0, 6).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 font-bold text-[11px]">
                      {(item.userName || "U").slice(0, 1)}
                    </span>
                    <div>
                      <span className="font-bold text-navy">{item.userName || "Admin User"}</span>{" "}
                      <span className="text-slate-500">{item.action || "modified"}</span>{" "}
                      <span className="font-medium text-slate-700">{item.resource || item.entity}</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    {timeAgo(item.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Quick System Accreditations & Integrity (4 cols) */}
        <div className="deck-card p-6 lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <ShieldCheck size={16} className="text-emerald-600" />
            <h2 className="font-display text-base font-bold text-navy">
              System Environment
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-600">Database Engine</span>
              <span className="font-bold text-navy flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-500" />
                MongoDB Atlas 24/7
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-600">API Health</span>
              <span className="font-bold text-navy flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-500" />
                Express 5.0 (Live)
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-600">Cloud Storage</span>
              <span className="font-bold text-navy flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-500" />
                Cloudflare R2 / S3
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-600">Public CDN</span>
              <span className="font-bold text-navy flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-500" />
                Vercel Edge SPA
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

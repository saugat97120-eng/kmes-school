import { useEffect, useState } from "react";
import {
  MessageCircle,
  Search,
  RefreshCw,
  Send,
  Eye,
  Trash2,
  Copy,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { api, canManageMessages } from "./api";
import {
  cleanPhoneNumber,
  buildWhatsAppUrl,
  INQUIRY_TYPES,
} from "../utils/whatsapp";

const STATUS_OPTIONS = ["New", "Contacted", "In Progress", "Resolved", "Archived"];

const STATUS_STYLES = {
  New: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Contacted: "bg-sky-50 text-sky-700 border-sky-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-gray-100 text-gray-700 border-gray-200",
  Archived: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function InquiryManager() {
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    newCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
    archivedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [customReply, setCustomReply] = useState("");

  const canManage = canManageMessages();

  useEffect(() => {
    let ignore = false;
    const params = {};
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (statusFilter) params.status = statusFilter;
    if (typeFilter) params.inquiryType = typeFilter;

    Promise.all([api.getInquiries(params), api.getInquiryStats()])
      .then(([inquiriesRes, statsRes]) => {
        if (!ignore) {
          setInquiries(inquiriesRes?.data || []);
          if (statsRes?.data) setStats(statsRes.data);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message || "Failed to load inquiries.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [searchQuery, statusFilter, typeFilter]);

  const handleRefresh = () => {
    setLoading(true);
    const params = {};
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (statusFilter) params.status = statusFilter;
    if (typeFilter) params.inquiryType = typeFilter;

    Promise.all([api.getInquiries(params), api.getInquiryStats()])
      .then(([inquiriesRes, statsRes]) => {
        setInquiries(inquiriesRes?.data || []);
        if (statsRes?.data) setStats(statsRes.data);
        setError("");
      })
      .catch((err) => {
        setError(err.message || "Failed to load inquiries.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      await api.updateInquiry(inquiryId, { status: newStatus });
      setInquiries((prev) =>
        prev.map((item) => (item._id === inquiryId ? { ...item, status: newStatus } : item))
      );
      if (selectedInquiry && selectedInquiry._id === inquiryId) {
        setSelectedInquiry((prev) => ({ ...prev, status: newStatus }));
      }
      // Refresh stats in background
      api.getInquiryStats().then((res) => {
        if (res?.data) setStats(res.data);
      });
    } catch (err) {
      alert("Failed to update status: " + err.message);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedInquiry) return;
    setSavingNote(true);
    try {
      const res = await api.updateInquiry(selectedInquiry._id, { note: newNote.trim() });
      const updated = res?.data;
      if (updated) {
        setSelectedInquiry(updated);
        setInquiries((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
      }
      setNewNote("");
    } catch (err) {
      alert("Failed to add note: " + err.message);
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async (inquiry) => {
    if (!confirm(`Are you sure you want to remove inquiry ${inquiry.inquiryId} from ${inquiry.fullName}?`)) {
      return;
    }
    try {
      await api.deleteInquiry(inquiry._id);
      setInquiries((prev) => prev.filter((item) => item._id !== inquiry._id));
      if (selectedInquiry?._id === inquiry._id) setSelectedInquiry(null);
      api.getInquiryStats().then((res) => {
        if (res?.data) setStats(res.data);
      });
    } catch (err) {
      alert("Failed to delete inquiry: " + err.message);
    }
  };

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const openWhatsAppChat = (inquiry) => {
    const parentPhone = cleanPhoneNumber(inquiry.phone);
    const replyText =
      customReply.trim() ||
      `Namaste ${inquiry.fullName}, this is the Admissions Desk at Kaseni Model Secondary English School regarding your inquiry (${inquiry.inquiryId}) for ${inquiry.grade || "our academic program"}. How can we assist you today?`;

    const url = buildWhatsAppUrl(parentPhone, replyText);
    window.open(url, "_blank", "noopener,noreferrer");

    // Automatically transition 'New' to 'Contacted'
    if (inquiry.status === "New" && canManage) {
      handleStatusChange(inquiry._id, "Contacted");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl font-bold text-navy">
              WhatsApp & Admission Inquiries
            </h1>
            <span className="rounded-full bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 font-semibold">
              Live Click-to-Chat
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Track, manage, and respond to parent inquiries and admission leads from the KMES website.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Total Inquiries
          </div>
          <div className="mt-1 text-2xl font-bold text-navy">{stats.total}</div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            New / Unread
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-800">{stats.newCount}</div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            In Progress
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-800">{stats.inProgressCount}</div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-600">
            Resolved
          </div>
          <div className="mt-1 text-2xl font-bold text-gray-800">{stats.resolvedCount}</div>
        </div>

        <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-purple-700">
            Archived
          </div>
          <div className="mt-1 text-2xl font-bold text-purple-800">{stats.archivedCount}</div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="relative md:col-span-5">
            <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, ticket ID, or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-navy/20"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="md:col-span-4">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-navy/20"
            >
              <option value="">All Inquiry Types</option>
              {INQUIRY_TYPES.map((tp) => (
                <option key={tp} value={tp}>
                  {tp}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            <RefreshCw size={24} className="mx-auto animate-spin text-gray-400 mb-2" />
            <p className="text-sm">Loading inquiries...</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="py-16 text-center text-gray-500 space-y-2">
            <MessageCircle size={36} className="mx-auto text-gray-300" />
            <p className="text-base font-semibold text-gray-700">No inquiries found</p>
            <p className="text-xs text-gray-500">
              {searchQuery || statusFilter || typeFilter
                ? "Try clearing filters to see all inquiry records."
                : "New inquiries submitted through the website or WhatsApp will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50/80 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Applicant / Student</th>
                  <th className="py-3 px-4">Category & Class</th>
                  <th className="py-3 px-4">Contact Phone</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {inquiries.map((inq) => {
                  const statusStyle = STATUS_STYLES[inq.status] || "bg-gray-50 text-gray-700 border-gray-200";
                  const formattedDate = inq.createdAt
                    ? new Date(inq.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "—";

                  return (
                    <tr
                      key={inq._id}
                      className="hover:bg-gray-50/60 transition cursor-pointer"
                      onClick={() => setSelectedInquiry(inq)}
                    >
                      {/* Ticket ID */}
                      <td className="py-3.5 px-4 font-mono font-bold text-navy text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{inq.inquiryId}</span>
                          {inq.whatsappHandoffAt && (
                            <span
                              title="Parent initiated WhatsApp handoff"
                              className="inline-block h-2 w-2 rounded-full bg-emerald-500"
                            />
                          )}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4 font-medium text-gray-900">
                        <div>{inq.fullName}</div>
                        {inq.guardianName && (
                          <div className="text-xs text-gray-400">G: {inq.guardianName}</div>
                        )}
                      </td>

                      {/* Category & Grade */}
                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-medium text-gray-800">{inq.inquiryType}</span>
                        {inq.grade && (
                          <div className="text-gray-500 mt-0.5">{inq.grade}</div>
                        )}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 text-xs font-mono text-gray-700 whitespace-nowrap">
                        {inq.phone}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        {canManage ? (
                          <select
                            value={inq.status}
                            onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none ${statusStyle}`}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle}`}
                          >
                            {inq.status}
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                        {formattedDate}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openWhatsAppChat(inq)}
                            title="Reply on WhatsApp"
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 transition"
                          >
                            <Send size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedInquiry(inq)}
                            title="View full inquiry details"
                            className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 transition"
                          >
                            <Eye size={15} />
                          </button>

                          {canManage && (
                            <button
                              type="button"
                              onClick={() => handleDelete(inq)}
                              title="Delete inquiry"
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 transition"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Detail Drawer / Modal */}
      {selectedInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-navy text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <MessageCircle size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-lg font-bold text-white">
                      {selectedInquiry.inquiryId}
                    </h3>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${
                        STATUS_STYLES[selectedInquiry.status] || "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {selectedInquiry.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300">
                    Submitted on{" "}
                    {new Date(selectedInquiry.createdAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedInquiry(null);
                  setCustomReply("");
                }}
                className="rounded-full p-2 text-gray-300 hover:bg-white/10 hover:text-white transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm text-gray-800">
              {/* Applicant & Guardian Info */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 border border-gray-200">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Student Name
                  </span>
                  <p className="font-bold text-gray-900 text-base">{selectedInquiry.fullName}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Parent / Guardian
                  </span>
                  <p className="font-bold text-gray-900 text-base">
                    {selectedInquiry.guardianName || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Contact Phone
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="font-mono font-semibold text-gray-900">{selectedInquiry.phone}</p>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selectedInquiry.phone, "phone")}
                      className="text-gray-400 hover:text-navy"
                      title="Copy phone"
                    >
                      {copiedField === "phone" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Email Address
                  </span>
                  <p className="text-gray-800 truncate">
                    {selectedInquiry.email || "—"}
                  </p>
                </div>
              </div>

              {/* Inquiry Meta: Type & Grade */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Inquiry Category
                  </span>
                  <p className="font-semibold text-navy mt-0.5">{selectedInquiry.inquiryType}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Target Class / Grade
                  </span>
                  <p className="font-semibold text-gray-900 mt-0.5">{selectedInquiry.grade || "Not specified"}</p>
                </div>
              </div>

              {/* Subject & Message Content */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Subject
                </span>
                <p className="font-medium text-gray-900 mt-0.5">
                  {selectedInquiry.subject || "Website Inquiry"}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Parent Message
                </span>
                <p className="mt-2 text-sm text-gray-800 whitespace-pre-line leading-relaxed">
                  {selectedInquiry.message}
                </p>
              </div>

              {/* WhatsApp Handoff Audit Badge */}
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-xs text-gray-600 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-gray-800">WhatsApp Handoff Status: </span>
                  {selectedInquiry.whatsappHandoffAt ? (
                    <span className="text-emerald-700 font-medium">
                      User launched WhatsApp chat at{" "}
                      {new Date(selectedInquiry.whatsappHandoffAt).toLocaleTimeString()}
                    </span>
                  ) : (
                    <span className="text-gray-500">Stored via website form only</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(selectedInquiry.inquiryId, "id")}
                  className="inline-flex items-center gap-1 text-navy hover:underline font-mono"
                >
                  {copiedField === "id" ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                  <span>{selectedInquiry.inquiryId}</span>
                </button>
              </div>

              {/* One-Click WhatsApp Staff Reply */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Official WhatsApp Response
                  </span>
                  <span className="text-xs text-emerald-600 font-mono">
                    Recipient: {cleanPhoneNumber(selectedInquiry.phone)}
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={customReply}
                  onChange={(e) => setCustomReply(e.target.value)}
                  placeholder={`Namaste ${selectedInquiry.fullName}, this is KMES Admissions regarding inquiry ${selectedInquiry.inquiryId}...`}
                  className="w-full rounded-xl border border-emerald-200 bg-white p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => openWhatsAppChat(selectedInquiry)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2.5 px-4 shadow-sm transition"
                >
                  <Send size={14} />
                  <span>Send Message via WhatsApp</span>
                </button>
              </div>

              {/* Staff Notes History */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Staff Internal Notes ({selectedInquiry.notes?.length || 0})
                </span>

                {selectedInquiry.notes && selectedInquiry.notes.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedInquiry.notes.map((n, i) => (
                      <div key={i} className="rounded-lg bg-gray-50 border border-gray-100 p-2.5 text-xs">
                        <div className="flex items-center justify-between text-gray-500 mb-1">
                          <span className="font-semibold text-gray-700">{n.addedByName || "Staff"}</span>
                          <span>{new Date(n.addedAt).toLocaleString()}</span>
                        </div>
                        <p className="text-gray-800">{n.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No internal notes added yet.</p>
                )}

                {canManage && (
                  <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Add an internal follow-up note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="flex-1 rounded-xl border border-gray-200 px-3 py-1.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-navy"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !newNote.trim()}
                      className="rounded-xl bg-navy text-white text-xs font-semibold px-3 py-1.5 hover:bg-navy-light disabled:opacity-50"
                    >
                      {savingNote ? "Saving..." : "Add Note"}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-3.5 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Change Status:</span>
                <select
                  value={selectedInquiry.status}
                  onChange={(e) => handleStatusChange(selectedInquiry._id, e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-semibold text-gray-800"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedInquiry(null);
                  setCustomReply("");
                }}
                className="rounded-xl border border-gray-300 bg-white px-4 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

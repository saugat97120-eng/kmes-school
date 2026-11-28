import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Container from "../components/common/Container";
import EmptyState from "../components/common/EmptyState";
import { ArrowLeft, CalendarDays, Download, Bell, FileText } from "lucide-react";
import { fetchNotice } from "../utils/apiHelpers";
import { formatDate } from "../utils/format";

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
}

function getFileIcon(format) {
  const icons = {
    pdf: "📄",
    doc: "📝",
    docx: "📝",
    xls: "📊",
    xlsx: "📊",
    ppt: "🎯",
    pptx: "🎯",
    image: "🖼️",
    jpg: "🖼️",
    png: "🖼️",
    webp: "🖼️",
    gif: "🖼️",
  };
  return icons[format?.toLowerCase()] || "📎";
}

export default function NoticeDetails() {
  const { id } = useParams();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadNotice() {
      try {
        setLoading(true);
        setError(null);
        const found = await fetchNotice(id);
        if (!ignore) {
          if (!found) {
            setError("Notice not found");
            setNotice(null);
          } else {
            setNotice(found);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setNotice(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadNotice();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="py-24 bg-white min-h-[50vh] flex items-center">
        <Container className="max-w-2xl text-center">
          <div className="flex justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-navy"></div>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-500">Loading notice details...</p>
        </Container>
      </section>
    );
  }

  if (error || !notice) {
    return (
      <section className="py-24 bg-white min-h-[50vh] flex items-center">
        <Container className="max-w-2xl text-center">
          <EmptyState
            icon={Bell}
            title="Notice not found"
            description="The requested announcement may have been removed or relocated."
            actionLabel="Return to Notice Board"
            actionTo="/notices"
          />
        </Container>
      </section>
    );
  }

  const allAttachments = [
    ...(notice.attachments || []),
    ...(notice.attachmentUrl
      ? [{ url: notice.attachmentUrl, name: "Download Attachment", format: "pdf" }]
      : []),
  ];

  return (
    <article className="py-16 sm:py-20 bg-white">
      <Container className="max-w-3xl">
        <Link
          to="/notices"
          className="inline-flex items-center gap-2 text-xs font-bold text-navy hover:text-gold transition-colors"
        >
          <ArrowLeft size={15} /> Back to All Notices
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 font-medium">
            <CalendarDays size={14} className="text-gold" />
            <span>Published: {formatDate(notice.date) || notice.date}</span>
          </span>

          {notice.category && (
            <>
              <span>•</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-700">
                <FileText size={12} className="text-slate-400" />
                {notice.category}
              </span>
            </>
          )}

          {notice.pinned && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-300">
              📌 Pinned
            </span>
          )}
        </div>

        <h1 className="mt-4 font-display text-2xl font-extrabold text-navy sm:text-3xl lg:text-4xl leading-tight">
          {notice.title}
        </h1>

        <div className="mt-6 border-t border-slate-100 pt-6 prose prose-slate max-w-none text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
          {notice.content || notice.description}
        </div>

        {/* Attachments Section */}
        {allAttachments.length > 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy">
              <span>📎</span> Official Attachments & Circular Files ({allAttachments.length})
            </h2>
            <div className="mt-4 space-y-2.5">
              {allAttachments.map((att, idx) => (
                <a
                  key={idx}
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-gold hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getFileIcon(att.format)}</span>
                    <div>
                      <p className="text-sm font-bold text-navy">{att.name}</p>
                      {att.size && (
                        <p className="text-xs text-slate-500">{formatFileSize(att.size)}</p>
                      )}
                    </div>
                  </div>
                  <Download size={18} className="text-slate-400 hover:text-navy transition" />
                </a>
              ))}
            </div>
          </div>
        )}
      </Container>
    </article>
  );
}

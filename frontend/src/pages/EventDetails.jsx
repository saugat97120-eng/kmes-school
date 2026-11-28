import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Container from "../components/common/Container";
import EmptyState from "../components/common/EmptyState";
import { ArrowLeft, CalendarDays, Download, MapPin, Calendar } from "lucide-react";
import { fetchEvent } from "../utils/apiHelpers";
import { formatDate } from "../utils/format";

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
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

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadEvent() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchEvent(id);
        if (!ignore) {
          setEvent(data || null);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setEvent(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    if (id) loadEvent();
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
          <p className="mt-4 text-xs font-semibold text-slate-500">Loading event details...</p>
        </Container>
      </section>
    );
  }

  if (error || !event) {
    return (
      <section className="py-24 bg-white min-h-[50vh] flex items-center">
        <Container className="max-w-2xl text-center">
          <EmptyState
            icon={Calendar}
            title="Event not found"
            description="The requested school calendar event may have ended or been moved."
            actionLabel="Return to Events Calendar"
            actionTo="/events"
          />
        </Container>
      </section>
    );
  }

  const attachments = Array.isArray(event.attachments) ? event.attachments : [];

  return (
    <article className="py-16 sm:py-20 bg-white">
      <Container className="max-w-3xl">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-bold text-navy hover:text-gold transition-colors"
        >
          <ArrowLeft size={15} /> Back to All Events
        </Link>

        <h1 className="mt-5 font-display text-2xl font-extrabold text-navy sm:text-3xl lg:text-4xl leading-tight">
          {event.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 font-semibold">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={15} className="text-gold" />
            <span>Date: {formatDate(event.date) || event.date}</span>
          </span>

          {event.location && (
            <span className="flex items-center gap-1.5">
              <MapPin size={15} className="text-gold" />
              <span>Venue: {event.location}</span>
            </span>
          )}
        </div>

        {event.image && (
          <div className="mt-8 aspect-video overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
            <img src={event.image} alt={event.title} className="h-full w-full object-cover" />
          </div>
        )}

        <div className="mt-8 border-t border-slate-100 pt-6 prose prose-slate max-w-none text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
          {event.description}
        </div>

        {attachments.length > 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy">
              <span>📎</span> Event Attachments & Handouts ({attachments.length})
            </h2>
            <div className="mt-4 space-y-2.5">
              {attachments.map((att, idx) => (
                <a
                  key={att._id || idx}
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-gold hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getFileIcon(att.format)}</span>
                    <div>
                      <p className="text-sm font-bold text-navy">{att.name}</p>
                      {att.size && <p className="text-xs text-slate-500">{formatFileSize(att.size)}</p>}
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

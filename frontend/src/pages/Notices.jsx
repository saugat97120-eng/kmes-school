import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import NoticeCard from "../components/cards/NoticeCard";
import EmptyState from "../components/common/EmptyState";
import CardSkeleton from "../components/common/CardSkeleton";
import { Search, Bell, Pin } from "lucide-react";
import { fetchNotices, handleFetchError } from "../utils/apiHelpers";

const CATEGORIES = ["All", "Examination", "Admissions", "Holiday", "General"];

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    let ignore = false;
    async function loadNotices() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchNotices();
        if (!ignore) {
          setNotices(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setNotices(handleFetchError(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadNotices();
    return () => {
      ignore = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return notices
      .filter((n) => {
        const matchesQuery =
          n.title?.toLowerCase().includes(query.toLowerCase()) ||
          n.description?.toLowerCase().includes(query.toLowerCase());
        const matchesCategory =
          activeCategory === "All" ||
          n.category?.toLowerCase() === activeCategory.toLowerCase();
        return matchesQuery && matchesCategory;
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [query, activeCategory, notices]);

  const pinnedCount = useMemo(
    () => notices.filter((n) => n.pinned).length,
    [notices]
  );

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Notice Board"
        title="Official School Notices"
        nepaliTitle="सूचना तथा परिपत्रहरू"
        description="Official administrative announcements, academic calendars, examination routines, and holiday schedules."
      />

      <section className="py-12 sm:py-16">
        <Container>
          {/* Search Bar & Category Filters */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Search size={18} />
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notices by keyword..."
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy focus:border-navy"
                disabled={loading}
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    activeCategory === cat
                      ? "bg-navy text-white shadow-2xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-navy"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Notice Banner if pinned notices exist */}
          {pinnedCount > 0 && activeCategory === "All" && !query && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-xs font-semibold text-navy">
              <Pin size={14} className="text-[#8F7015] shrink-0" />
              <span>
                <strong>{pinnedCount}</strong> important announcement{pinnedCount > 1 ? "s" : ""} pinned by administration.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-700 border border-red-200">
              Failed to load notices: {error}. Please try again later.
            </div>
          )}

          {loading ? (
            <CardSkeleton count={6} type="notice" />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notices found"
              description={
                query || activeCategory !== "All"
                  ? "No notices matched your search criteria. Try a different term or clear filters."
                  : "Official school announcements will appear here as soon as they are published."
              }
              actionLabel={query || activeCategory !== "All" ? "Clear Filters" : undefined}
              onAction={() => {
                setQuery("");
                setActiveCategory("All");
              }}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((n) => (
                <NoticeCard key={n._id || n.id} notice={n} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}

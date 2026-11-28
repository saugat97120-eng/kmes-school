import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import EventCard from "../components/cards/EventCard";
import EmptyState from "../components/common/EmptyState";
import CardSkeleton from "../components/common/CardSkeleton";
import { Calendar, Search } from "lucide-react";
import { fetchEvents, handleFetchError } from "../utils/apiHelpers";

const DAY = 24 * 60 * 60 * 1000;

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all"); // all | upcoming | past
  const [cutoff] = useState(() => Date.now() - DAY);

  useEffect(() => {
    let ignore = false;
    async function loadEvents() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchEvents();
        if (!ignore) {
          setEvents(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setEvents(handleFetchError(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadEvents();
    return () => {
      ignore = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return events
      .filter((e) => {
        const matchesQuery =
          e.title?.toLowerCase().includes(query.toLowerCase()) ||
          e.description?.toLowerCase().includes(query.toLowerCase()) ||
          e.location?.toLowerCase().includes(query.toLowerCase());

        const eventTime = new Date(e.date).getTime();
        const matchesTiming =
          filter === "all"
            ? true
            : filter === "upcoming"
            ? eventTime >= cutoff
            : eventTime < cutoff;

        return matchesQuery && matchesTiming;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [query, filter, events, cutoff]);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="School Calendar"
        title="Upcoming & Past Events"
        nepaliTitle="विद्यालयका कार्यक्रमहरू"
        description="Track sports meets, academic competitions, cultural exhibitions, and parent-teacher gatherings."
      />

      <section className="py-12 sm:py-16">
        <Container>
          {/* Controls: Search & Timing Filter */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Search size={18} />
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events by title or venue..."
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy focus:border-navy"
                disabled={loading}
              />
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { id: "all", label: "All Events" },
                { id: "upcoming", label: "Upcoming" },
                { id: "past", label: "Past Events" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    filter === tab.id
                      ? "bg-navy text-white shadow-2xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-navy"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-700 border border-red-200">
              Failed to load events: {error}.
            </div>
          )}

          {loading ? (
            <CardSkeleton count={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No events found"
              description={
                query || filter !== "all"
                  ? "No events matched your search filter. Try clearing filters."
                  : "Scheduled events will appear here once published by the administration."
              }
              actionLabel={query || filter !== "all" ? "Clear Filter" : undefined}
              onAction={() => {
                setQuery("");
                setFilter("all");
              }}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((e) => (
                <EventCard key={e._id || e.id} event={e} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}

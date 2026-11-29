import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import NoticeCard from "../cards/NoticeCard";
import EventCard from "../cards/EventCard";
import EmptyState from "../common/EmptyState";
import CardSkeleton from "../common/CardSkeleton";
import useApiList from "../../hooks/useApiList";
import { fetchNotices, fetchEvents } from "../../utils/apiHelpers";
import { Bell, Calendar } from "lucide-react";

const loadNotices = () => fetchNotices();
const loadEvents = () => fetchEvents();
const DAY = 24 * 60 * 60 * 1000;

export default function CampusPulse() {
  const { items: noticeItems, loading: noticesLoading, error: noticesError } = useApiList(loadNotices);
  const { items: eventItems, loading: eventsLoading } = useApiList(loadEvents);
  const [cutoff] = useState(() => Date.now() - DAY);

  // Sort notices: pinned first, then newest first
  const notices = [...noticeItems]
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
    .slice(0, 2);

  // Filter events: upcoming first
  const upcomingEvents = eventItems
    .filter((e) => new Date(e.date).getTime() >= cutoff)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const displayEvents = (upcomingEvents.length ? upcomingEvents : eventItems).slice(0, 2);

  return (
    <section className="bg-slate-50/70 py-16 sm:py-20 border-b border-slate-200/80">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <SectionHeading
            eyebrow="School Updates"
            title="Live School Pulse"
            nepaliTitle="सूचना तथा आगामी कार्यक्रमहरू"
            description="Stay informed with real-time administrative notices, examination routines, and upcoming school calendar events."
          />
          <div className="flex items-center gap-2.5 shrink-0">
            <Button to="/notices" variant="outline" size="sm">
              All Notices
            </Button>
            <Button to="/events" variant="outline" size="sm">
              All Events
            </Button>
          </div>
        </div>

        {/* Asymmetric 2-Column Grid: Notices (Left) & Events (Right) */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Column: Official Notices (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-5 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy/10 text-navy">
                    <Bell size={15} />
                  </span>
                  <h3 className="font-display text-base font-bold text-navy">
                    Official Notice Circulars
                  </h3>
                </div>
                <Link
                  to="/notices"
                  className="text-xs font-bold text-gold hover:text-navy transition-colors"
                >
                  View Archive →
                </Link>
              </div>

              {noticesLoading ? (
                <CardSkeleton count={2} type="notice" />
              ) : notices.length === 0 ? (
                <EmptyState
                  title={noticesError ? "Could not load notices" : "No active notices"}
                  description="Official announcements from the administration will appear here."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {notices.map((notice) => (
                    <NoticeCard key={notice._id || notice.id} notice={notice} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Upcoming Events (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-5 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold/20 text-[#8F7015]">
                    <Calendar size={15} />
                  </span>
                  <h3 className="font-display text-base font-bold text-navy">
                    Upcoming Events
                  </h3>
                </div>
                <Link
                  to="/events"
                  className="text-xs font-bold text-gold hover:text-navy transition-colors"
                >
                  Full Calendar →
                </Link>
              </div>

              {eventsLoading ? (
                <CardSkeleton count={2} />
              ) : displayEvents.length === 0 ? (
                <EmptyState
                  title="No upcoming events"
                  description="Scheduled calendar items and sports meets will be displayed here."
                />
              ) : (
                <div className="grid gap-4">
                  {displayEvents.map((event) => (
                    <EventCard key={event._id || event.id} event={event} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

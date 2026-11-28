import { useEffect, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import EmptyState from "../components/common/EmptyState";
import CardSkeleton from "../components/common/CardSkeleton";
import { fetchActivities, handleFetchError } from "../utils/apiHelpers";
import { Sparkles, Trophy } from "lucide-react";

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadActivities() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchActivities();
        if (!ignore) {
          setActivities(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setActivities(handleFetchError(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadActivities();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Co-Curricular Life"
        title="Student Activities & Sports Clubs"
        nepaliTitle="अतिरिक्त क्रियाकलाप तथा खेलकुद"
        description="Fostering leadership, creative confidence, sportsmanship, and teamwork beyond classroom walls."
      />

      <section className="py-16 sm:py-20">
        <Container>
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-700 border border-red-200">
              Failed to load activities: {error}
            </div>
          )}

          {loading ? (
            <CardSkeleton count={6} />
          ) : activities.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No activities listed yet"
              description="Student club activities, sports schedules, and cultural events will appear here."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {activities.map((a) => (
                <div
                  key={a._id || a.id}
                  className="deck-card flex flex-col justify-between p-7 transition-all duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/15 text-[#8F7015] border border-gold/30">
                        <Trophy size={20} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        ECA / CCA
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-lg font-bold text-navy">
                      {a.title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {a.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span>Active Student Wing</span>
                    <span className="text-navy font-bold">KMES Belbari</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}

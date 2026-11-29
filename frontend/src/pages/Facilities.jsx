import { useEffect, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import FacilityCard from "../components/cards/FacilityCard";
import CardSkeleton from "../components/common/CardSkeleton";
import EmptyState from "../components/common/EmptyState";
import { fetchFacilities, handleFetchError } from "../utils/apiHelpers";
import { Microscope } from "lucide-react";

export default function Facilities() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadFacilities() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchFacilities();
        if (!ignore) {
          setFacilities(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setFacilities(handleFetchError(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadFacilities();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="School Infrastructure"
        title="School Facilities & Learning Spaces"
        nepaliTitle="भौतिक पूर्वाधार तथा सुविधाहरू"
        description="Designed to support interactive scientific experimentation, multimedia computer literacy, quiet reading, and healthy outdoor recreation."
      />

      <section className="py-16 sm:py-20">
        <Container>
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-700 border border-red-200">
              Failed to load facilities: {error}
            </div>
          )}

          {loading ? (
            <CardSkeleton count={6} />
          ) : facilities.length === 0 ? (
            <EmptyState
              icon={Microscope}
              title="No facilities listed yet"
              description="Details of school laboratories and sports facilities will appear here once published."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {facilities.map((f) => (
                <FacilityCard key={f._id || f.id} facility={f} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}

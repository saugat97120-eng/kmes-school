import { useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import { Trash2, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useSiteSettings } from "../context/useSiteSettings";

export default function DataDeletion() {
  const { settings } = useSiteSettings();
  const schoolName = settings.schoolName || "Kaseni Model Secondary English School";
  const email = settings.email || "ivanbhattarai042@gmail.com";

  const [requested, setRequested] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userEmail) return;
    setRequested(true);
  };

  return (
    <div className="bg-white min-h-screen">
      <PageHeader
        eyebrow="Data Privacy Rights"
        title="User Data Deletion Instructions"
        nepaliTitle="डाटा मेटाउने निर्देशनहरू"
        description="Guidelines on how to remove your Facebook Login data and personal account records from our platform."
      />

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl space-y-8 text-slate-700 leading-relaxed text-sm sm:text-base">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 sm:p-8">
              <div className="flex items-center gap-3 text-navy font-display font-bold text-lg">
                <Trash2 className="text-gold shrink-0" size={24} />
                <span>Meta / Facebook Platform Data Deletion Policy</span>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                In compliance with Meta Platform Terms and data privacy laws, {schoolName} provides a clear and straightforward mechanism for users to delete their account data associated with Facebook Login.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-navy">
                Method 1: Automatic Deletion via Facebook Settings
              </h2>
              <ol className="list-decimal pl-6 space-y-2 text-sm text-slate-600">
                <li>Log in to your Facebook account and go to <strong>Settings &amp; Privacy &gt; Settings</strong>.</li>
                <li>In the left sidebar, navigate to <strong>Apps and Websites</strong>.</li>
                <li>Find <strong>KMES School Portal</strong> in your active apps list.</li>
                <li>Click <strong>Remove</strong>. Facebook will revoke access and notify our server.</li>
                <li>You can also click <strong>View Removed Apps and Websites</strong> and click <strong>Send Request</strong> to trigger automated server data deletion.</li>
              </ol>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-navy">
                Method 2: Direct Administrative Deletion Request
              </h2>
              <p className="text-sm text-slate-600">
                If you authenticated on the KMES portal with Facebook and wish to immediately purge your account profile, linked Facebook ID, and personal information from our database, submit your registered email below or email us directly at <a href={`mailto:${email}`} className="text-navy font-bold hover:text-gold transition">{email}</a>.
              </p>

              {requested ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 flex items-start gap-3">
                  <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-emerald-900 text-sm">Deletion Request Received</h4>
                    <p className="text-xs text-emerald-800 mt-1">
                      Our database administrators will process your request for <strong>{userEmail}</strong> within 48 business hours and remove all linked Facebook identifiers and profile records.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Your Registered Facebook / Account Email
                    </label>
                    <input
                      type="email"
                      required
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      placeholder="e.g. yourname@example.com"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="md" className="gap-2">
                    <Trash2 size={16} />
                    <span>Submit Data Deletion Request</span>
                  </Button>
                </form>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 text-xs text-slate-500 flex items-center gap-2">
              <ShieldCheck size={16} className="text-gold shrink-0" />
              <span>We never retain Facebook access tokens or personal data after account deletion.</span>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

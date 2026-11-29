import { useEffect, useState } from "react";
import { api } from "./api";
import {
  Building2,
  Calendar,
  Phone,
  Layout,
  Users,
  Save,
  CheckCircle2,
  AlertCircle,
  Upload,
  RotateCcw,
} from "lucide-react";

const defaultValues = {
  schoolName: "Kaseni Model Secondary English School",
  shortName: "KMES",
  logoUrl: "",
  heroImage: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=80",
  heroEyebrow: "Est. 2059 B.S.",
  heroTitle: "Kaseni Model Secondary English School",
  heroDescription:
    "Nurturing academic excellence, character, and confidence from Nursery to Grade 10 in a modern, English-medium learning environment.",
  footerDescription:
    "An academic institution committed to quality English-medium education from Nursery to Grade 10 in Belbari-05, Kaseni, Morang.",
  address: "Belbari-05, Kaseni, Morang, Nepal",
  phone: "+977 9842089044",
  email: "ivanbhattarai042@gmail.com",
  facebookUrl: "https://www.facebook.com/61554117025008",
  tiktokUrl: "https://www.tiktok.com/@kaseni.model.engl",
  principalName: "Ivan Bhattarai",
  principalTitle: "Principal",
  principalPhoto: "",
  principalMessage:
    "Our school is committed to building confident learners, responsible citizens, and compassionate leaders through quality education and character development.",
  directorName: "Director",
  directorTitle: "School Management Committee",
  directorPhoto: "",
  directorMessage:
    "We believe meaningful education blends academic excellence with discipline, creativity, and community spirit to prepare students for the future.",
  establishedYear: "2059 B.S.",
  workingHours: "Sunday – Friday: 9:00 AM – 4:00 PM",
  academicSession: "2081/2082",
  admissionsStatus: "Open for Nursery to Grade 10",
};

const TABS = [
  { id: "general", label: "General & Identity", icon: Building2 },
  { id: "academics", label: "Session & Admissions", icon: Calendar },
  { id: "contact", label: "Contact & Hours", icon: Phone },
  { id: "hero", label: "Hero Banner", icon: Layout },
  { id: "leadership", label: "Leadership Desk", icon: Users },
];

export default function SiteSettingsManager() {
  const [settings, setSettings] = useState(defaultValues);
  const [activeTab, setActiveTab] = useState("general");
  const [id, setId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const load = () => {
    api
      .getAll("site-settings")
      .then((data) => {
        const items = data.data || [];
        if (!items.length) {
          setId(null);
          setSettings(defaultValues);
          return;
        }
        const item = items[0];
        setId(item._id);
        setSettings({ ...defaultValues, ...item });
      })
      .catch((err) => {
        setError(err.message || "Unable to load site settings.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setSuccess(false);
  };

  const handleImageUpload = async (fieldName, file) => {
    if (!file) return;
    try {
      setError("");
      const uploaded = await api.uploadImage(file);
      handleChange(fieldName, uploaded.url);
    } catch (err) {
      setError(err.message || "Image upload failed.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      if (!id) {
        const created = await api.create("site-settings", settings);
        setId(created.data?._id || null);
      } else {
        await api.update("site-settings", id, settings);
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
      await load();
    } catch (err) {
      setError(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!id) return;
    const ok = window.confirm("Reset all settings to default institutional values?");
    if (!ok) return;

    try {
      await api.remove("site-settings", id);
      setId(null);
      setSettings(defaultValues);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || "Failed to reset settings.");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-navy"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500">Loading site settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">
            Site Configuration & Institutional Settings
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Control global branding, academic terms, contact hotline, leadership bios, and hero highlights.
          </p>
        </div>

        {id && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset Defaults</span>
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
          <span>Site settings successfully synchronized and saved!</span>
        </div>
      )}

      {/* Tabs Bar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                isActive
                  ? "bg-navy text-white shadow-2xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <tab.icon size={14} className={isActive ? "text-gold" : "text-slate-400"} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="deck-card p-6 sm:p-8 space-y-6 bg-white">
          {/* TAB 1: General & Identity */}
          {activeTab === "general" && (
            <div className="space-y-5">
              <h3 className="font-display text-base font-bold text-navy border-b border-slate-100 pb-2.5">
                School Name & Institutional Identity
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Official School Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.schoolName || ""}
                    onChange={(e) => handleChange("schoolName", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Short Brand Name (e.g. KMES) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.shortName || ""}
                    onChange={(e) => handleChange("shortName", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Established Year / Date
                  </label>
                  <input
                    type="text"
                    value={settings.establishedYear || ""}
                    onChange={(e) => handleChange("establishedYear", e.target.value)}
                    placeholder="e.g. 2059 B.S."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Header Logo Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.logoUrl || ""}
                      onChange={(e) => handleChange("logoUrl", e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                    />
                    <label className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      <Upload size={14} />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload("logoUrl", e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Footer Institutional Description
                </label>
                <textarea
                  rows={3}
                  value={settings.footerDescription || ""}
                  onChange={(e) => handleChange("footerDescription", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                />
              </div>
            </div>
          )}

          {/* TAB 2: Academic Session & Admissions */}
          {activeTab === "academics" && (
            <div className="space-y-5">
              <h3 className="font-display text-base font-bold text-navy border-b border-slate-100 pb-2.5">
                Current Term & Admission Status
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Active Academic Session (B.S.)
                  </label>
                  <input
                    type="text"
                    value={settings.academicSession || ""}
                    onChange={(e) => handleChange("academicSession", e.target.value)}
                    placeholder="e.g. 2081/2082"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Displayed in TopBar (सत्र: 2081/2082), Homepage, and Admissions Deck.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Admissions Status Text
                  </label>
                  <input
                    type="text"
                    value={settings.admissionsStatus || ""}
                    onChange={(e) => handleChange("admissionsStatus", e.target.value)}
                    placeholder="e.g. Open for Nursery to Grade 10"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Controls the status badge on the homepage admissions banner.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Contact & Hours */}
          {activeTab === "contact" && (
            <div className="space-y-5">
              <h3 className="font-display text-base font-bold text-navy border-b border-slate-100 pb-2.5">
                School Communication Lines & Address
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Hotline / Principal Phone
                  </label>
                  <input
                    type="text"
                    value={settings.phone || ""}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="e.g. +977 9842089044"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Official Inquiries Email
                  </label>
                  <input
                    type="email"
                    value={settings.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="e.g. info@kmes.edu.np"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    School Physical Address
                  </label>
                  <input
                    type="text"
                    value={settings.address || ""}
                    onChange={(e) => handleChange("address", e.target.value)}
                    placeholder="e.g. Belbari-05, Kaseni, Morang, Nepal"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    School & Administration Hours
                  </label>
                  <input
                    type="text"
                    value={settings.workingHours || ""}
                    onChange={(e) => handleChange("workingHours", e.target.value)}
                    placeholder="e.g. Sunday – Friday: 9:00 AM – 4:00 PM"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Official Facebook Page URL
                  </label>
                  <input
                    type="text"
                    value={settings.facebookUrl || ""}
                    onChange={(e) => handleChange("facebookUrl", e.target.value)}
                    placeholder="https://www.facebook.com/..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Official TikTok URL
                  </label>
                  <input
                    type="text"
                    value={settings.tiktokUrl || ""}
                    onChange={(e) => handleChange("tiktokUrl", e.target.value)}
                    placeholder="https://www.tiktok.com/@..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Hero Banner */}
          {activeTab === "hero" && (
            <div className="space-y-5">
              <h3 className="font-display text-base font-bold text-navy border-b border-slate-100 pb-2.5">
                Homepage Hero Composition
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Hero Eyebrow Tag
                  </label>
                  <input
                    type="text"
                    value={settings.heroEyebrow || ""}
                    onChange={(e) => handleChange("heroEyebrow", e.target.value)}
                    placeholder="e.g. Est. 2059 B.S."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Hero Background Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.heroImage || ""}
                      onChange={(e) => handleChange("heroImage", e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                    />
                    <label className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      <Upload size={14} />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload("heroImage", e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Hero Main Heading
                </label>
                <input
                  type="text"
                  value={settings.heroTitle || ""}
                  onChange={(e) => handleChange("heroTitle", e.target.value)}
                  placeholder="e.g. Nurturing Academic Excellence, Inspiring Tomorrow"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Hero Subtitle Copy
                </label>
                <textarea
                  rows={3}
                  value={settings.heroDescription || ""}
                  onChange={(e) => handleChange("heroDescription", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy"
                />
              </div>
            </div>
          )}

          {/* TAB 5: Leadership Desk */}
          {activeTab === "leadership" && (
            <div className="space-y-6">
              <h3 className="font-display text-base font-bold text-navy border-b border-slate-100 pb-2.5">
                Principal & Management Committee Profiles
              </h3>

              {/* Principal Section */}
              <div className="rounded-xl border border-slate-200 p-5 bg-slate-50/50 space-y-4">
                <span className="font-bold text-xs uppercase tracking-wider text-navy block">
                  Principal's Profile & Message
                </span>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={settings.principalName || ""}
                      onChange={(e) => handleChange("principalName", e.target.value)}
                      placeholder="e.g. Ivan Bhattarai"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={settings.principalTitle || ""}
                      onChange={(e) => handleChange("principalTitle", e.target.value)}
                      placeholder="e.g. Principal"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Principal Photo URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.principalPhoto || ""}
                      onChange={(e) => handleChange("principalPhoto", e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                    <label className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      <Upload size={13} /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload("principalPhoto", e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Principal's Message</label>
                  <textarea
                    rows={3}
                    value={settings.principalMessage || ""}
                    onChange={(e) => handleChange("principalMessage", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900"
                  />
                </div>
              </div>

              {/* Director Section */}
              <div className="rounded-xl border border-slate-200 p-5 bg-slate-50/50 space-y-4">
                <span className="font-bold text-xs uppercase tracking-wider text-navy block">
                  Director / Management Committee Profile
                </span>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={settings.directorName || ""}
                      onChange={(e) => handleChange("directorName", e.target.value)}
                      placeholder="e.g. Director"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={settings.directorTitle || ""}
                      onChange={(e) => handleChange("directorTitle", e.target.value)}
                      placeholder="e.g. School Management Committee"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Director Photo URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.directorPhoto || ""}
                      onChange={(e) => handleChange("directorPhoto", e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                    <label className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                      <Upload size={13} /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload("directorPhoto", e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Director's Message</label>
                  <textarea
                    rows={3}
                    value={settings.directorMessage || ""}
                    onChange={(e) => handleChange("directorMessage", e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Save Bar */}
        <div className="sticky bottom-4 z-20 flex items-center justify-between rounded-2xl bg-navy p-4 text-white shadow-xl">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <span>Any changes made will immediately reflect on the public website.</span>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gold px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-navy shadow-md hover:bg-gold-light transition cursor-pointer disabled:opacity-60"
          >
            <Save size={16} />
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

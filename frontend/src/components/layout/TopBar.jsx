import { Phone, Mail, Share2, Calendar, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "../../context/useSiteSettings";
import { isPlaceholder } from "../../utils/format";

export default function TopBar() {
  const { settings } = useSiteSettings();

  const phone = !isPlaceholder(settings.phone) ? settings.phone : "+977 9842089044";
  const email = !isPlaceholder(settings.email) ? settings.email : "ivanbhattarai042@gmail.com";
  const session = settings.academicSession || "2081/2082 B.S.";
  const established = settings.establishedYear || "Est. 2059 B.S.";
  const rawPhone = phone.split(/[,/]/)[0].trim().replace(/[^0-9+]/g, "");

  return (
    <div className="hidden bg-navy-2 py-2 text-xs text-white sm:block border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <a
            href={`tel:${rawPhone}`}
            className="flex items-center gap-1.5 font-medium text-slate-100 hover:text-white transition"
          >
            <Phone size={13} className="text-gold" /> {phone}
          </a>

          <a
            href={`mailto:${email}`}
            className="flex items-center gap-1.5 font-medium text-slate-100 hover:text-white transition"
          >
            <Mail size={13} className="text-gold" /> {email}
          </a>

          <span className="flex items-center gap-1.5 font-medium text-slate-200">
            <Calendar size={13} className="text-gold" /> {established} • सत्र: {session}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={settings.facebookUrl || "https://www.facebook.com/61554117025008"}
            className="flex items-center gap-1.5 text-gold hover:text-white transition font-semibold"
            target="_blank"
            rel="noreferrer"
          >
            <Share2 size={13} /> Follow on Facebook
          </a>
          <span className="text-white/20">•</span>
          <Link
            to="/admin/login"
            className="flex items-center gap-1.5 text-slate-300 hover:text-gold transition font-medium"
          >
            <ShieldCheck size={13} className="text-gold" /> Staff Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

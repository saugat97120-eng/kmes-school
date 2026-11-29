import { Phone, Mail, Share2, Calendar, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "../../context/useSiteSettings";
import { isPlaceholder } from "../../utils/format";
import TikTokIcon from "../common/TikTokIcon";

export default function TopBar() {
  const { settings } = useSiteSettings();

  const phone = !isPlaceholder(settings.phone) ? settings.phone : "+977 9842089044";
  const email = !isPlaceholder(settings.email) ? settings.email : "ivanbhattarai042@gmail.com";
  const session = settings.academicSession || "2081/2082";
  const established = settings.establishedYear || "2059 B.S.";
  const rawPhone = phone.split(/[,/]/)[0].trim().replace(/[^0-9+]/g, "");

  return (
    <div className="hidden bg-navy-2 py-2 text-xs text-white sm:block border-b border-white/10 select-none">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Contact & Academic Session */}
        <div className="flex items-center gap-5">
          <a
            href={`tel:${rawPhone}`}
            className="flex items-center gap-1.5 font-medium text-slate-200 hover:text-gold transition-colors"
          >
            <Phone size={13} className="text-gold" />
            <span>{phone}</span>
          </a>

          <a
            href={`mailto:${email}`}
            className="flex items-center gap-1.5 font-medium text-slate-200 hover:text-gold transition-colors"
          >
            <Mail size={13} className="text-gold" />
            <span>{email}</span>
          </a>

          <span className="flex items-center gap-1.5 font-medium text-slate-300">
            <Calendar size={13} className="text-gold" />
            <span>Est. {established}</span>
            <span className="text-white/30">•</span>
            <span className="font-devanagari font-semibold text-gold/90">सत्र: {session}</span>
          </span>
        </div>

        {/* Right: Social & Staff Portal */}
        <div className="flex items-center gap-3.5">
          <a
            href={settings.facebookUrl || "https://www.facebook.com/61554117025008"}
            className="flex items-center gap-1.5 text-gold hover:text-white transition-colors font-semibold"
            target="_blank"
            rel="noreferrer"
            aria-label="KMES Facebook Page"
          >
            <Share2 size={13} />
            <span>Facebook</span>
          </a>

          <span className="text-white/20">•</span>

          <a
            href={settings.tiktokUrl || "https://www.tiktok.com/@kaseni.model.engl"}
            className="flex items-center gap-1.5 text-gold hover:text-white transition-colors font-semibold"
            target="_blank"
            rel="noreferrer"
            aria-label="KMES TikTok"
          >
            <TikTokIcon size={12} />
            <span>TikTok</span>
          </a>

          <span className="text-white/20">•</span>

          <Link
            to="/admin/login"
            className="flex items-center gap-1.5 text-slate-300 hover:text-gold transition-colors font-medium"
          >
            <ShieldCheck size={13} className="text-gold" />
            <span>Staff Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

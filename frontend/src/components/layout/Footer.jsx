import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Share2, Clock, GraduationCap, ShieldCheck } from "lucide-react";
import { useSiteSettings } from "../../context/useSiteSettings";
import { useIStudent } from "../../context/useIStudent";
import { isPlaceholder } from "../../utils/format";
import TikTokIcon from "../common/TikTokIcon";

export default function Footer() {
  const { settings } = useSiteSettings();
  const { openPortal } = useIStudent();

  const phone = !isPlaceholder(settings.phone) ? settings.phone : "+977 9842089044, 9817361024";
  const email = !isPlaceholder(settings.email) ? settings.email : "ivanbhattarai042@gmail.com";
  const rawPhone = phone.split(/[,/]/)[0].trim().replace(/[^0-9+]/g, "");

  return (
    <footer className="bg-navy border-t border-white/10 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: School Identity & Accreditations */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/25 text-gold border border-gold/40 font-display font-bold text-xl">
                {(settings.shortName || "K").slice(0, 1)}
              </div>
              <div>
                <span className="text-base font-extrabold text-white block">
                  {settings.shortName || "KMES"} School
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  {settings.establishedYear || "Est. 2059 B.S."} • Belbari-05
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-300 font-normal">
              {settings.footerDescription ||
                "A recognized academic institution dedicated to quality English-medium education from Nursery to Grade 10 SEE in Belbari-05, Kaseni, Morang, Nepal."}
            </p>

            <div className="mt-5">
              <button
                type="button"
                onClick={openPortal}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-gold hover:text-navy transition border border-white/20 cursor-pointer shadow-xs"
              >
                <GraduationCap size={15} className="text-gold" />
                <span>Launch iStudent Hub</span>
              </button>
            </div>
          </div>

          {/* Col 2: Academic Wings */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Academic Wings</h4>
            <div className="mt-4 flex flex-col gap-2.5 text-xs">
              <Link to="/about" className="text-slate-300 hover:text-gold transition font-medium">About Institution</Link>
              <Link to="/academics" className="text-slate-300 hover:text-gold transition font-medium">Curriculum & Syllabi</Link>
              <Link to="/admissions" className="text-gold hover:text-white transition font-bold">Admissions 2083</Link>
              <Link to="/notices" className="text-slate-300 hover:text-gold transition font-medium">Official Notice Circulars</Link>
              <Link to="/events" className="text-slate-300 hover:text-gold transition font-medium">School Calendar & Terms</Link>
            </div>
          </div>

          {/* Col 3: Student Life & Facilities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Student Life</h4>
            <div className="mt-4 flex flex-col gap-2.5 text-xs">
              <Link to="/facilities" className="text-slate-300 hover:text-gold transition font-medium">Science & Computer Labs</Link>
              <Link to="/activities" className="text-slate-300 hover:text-gold transition font-medium">ECA/CCA & Sports Clubs</Link>
              <Link to="/gallery" className="text-slate-300 hover:text-gold transition font-medium">School Photo Deck</Link>
              <Link to="/achievements" className="text-slate-300 hover:text-gold transition font-medium">SEE Board Hall of Fame</Link>
              <Link to="/admin/login" className="hover:text-gold transition flex items-center gap-1.5 text-slate-300 font-medium">
                <ShieldCheck size={13} className="text-gold" /> Staff Portal Login
              </Link>
            </div>
          </div>

          {/* Col 4: Contact & Location */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Contact & Location</h4>
            <div className="mt-4 flex flex-col gap-3 text-xs text-slate-300 font-medium">
              <span className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0 text-gold" />
                <span>{settings.address || "Belbari-05, Kaseni, Morang, Nepal"}</span>
              </span>

              <a href={`tel:${rawPhone}`} className="flex items-center gap-2 hover:text-gold transition">
                <Phone size={15} className="shrink-0 text-gold" />
                <span>{phone}</span>
              </a>

              <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-gold transition">
                <Mail size={15} className="shrink-0 text-gold" />
                <span>{email}</span>
              </a>

              {settings.workingHours && (
                <span className="flex items-center gap-2 text-slate-300">
                  <Clock size={15} className="shrink-0 text-gold" />
                  <span>{settings.workingHours}</span>
                </span>
              )}

              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-gold hover:text-white transition font-bold"
                >
                  <Share2 size={15} />
                  <span>Official Facebook Page</span>
                </a>
              )}

              {settings.tiktokUrl && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-gold hover:text-white transition font-bold"
                >
                  <TikTokIcon size={15} />
                  <span>Official TikTok</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} {settings.schoolName || "Kaseni Model Secondary English School"}. All rights reserved.</p>
          <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium">
            <Link to="/privacy" className="text-slate-400 hover:text-gold transition">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/terms" className="text-slate-400 hover:text-gold transition">
              Terms
            </Link>
            <span>•</span>
            <Link to="/admin/login" className="text-slate-400 hover:text-gold transition">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

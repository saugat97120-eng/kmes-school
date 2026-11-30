import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import { Shield, Lock, Eye, FileText, Mail } from "lucide-react";
import { useSiteSettings } from "../context/useSiteSettings";

export default function PrivacyPolicy() {
  const { settings } = useSiteSettings();
  const schoolName = settings.schoolName || "Kaseni Model Secondary English School";
  const email = settings.email || "ivanbhattarai042@gmail.com";
  const address = settings.address || "Belbari-05, Kaseni, Morang, Nepal";

  return (
    <div className="bg-white min-h-screen">
      <PageHeader
        eyebrow="Legal & Data Governance"
        title="Privacy Policy"
        nepaliTitle="गोपनीयता नीति"
        description="How Kaseni Model English School collects, protects, and handles personal data and authentication information."
      />

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-4xl space-y-10 text-slate-700 leading-relaxed text-sm sm:text-base">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 sm:p-8">
              <div className="flex items-center gap-3 text-navy font-display font-bold text-lg">
                <Shield className="text-gold shrink-0" size={24} />
                <span>Commitment to Student & Staff Privacy</span>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Last updated: November 2026. This Privacy Policy outlines how {schoolName} (&quot;KMES&quot;, &quot;we&quot;, &quot;our&quot;) collects, uses, and safeguards personal information when you use our website and web applications.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <Eye size={20} className="text-gold" />
                1. Information We Collect
              </h2>
              <p>
                We collect personal information necessary for educational administration, school communication, inquiry processing, and secure staff authentication:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
                <li><strong>Public Inquiries & Admissions:</strong> Name, phone number, email address, student grade level, and inquiry message.</li>
                <li><strong>Staff & Administrator Accounts:</strong> Name, institutional or personal email, account role, authentication credentials, and security audit logs.</li>
                <li><strong>Third-Party Authentication (Meta / Facebook Login):</strong> When authenticating via Facebook, we only request your verified name, email address, and Facebook user identifier. We never access your private messages, friends list, or post on your timeline without explicit consent.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <Lock size={20} className="text-gold" />
                2. How We Use Your Data
              </h2>
              <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
                <li>To provide school admissions counseling and answer parent inquiries.</li>
                <li>To securely authenticate authorized school administrators and editorial staff.</li>
                <li>To maintain an immutable security audit log of administrative actions.</li>
                <li>To comply with Nepal government educational regulations and legal obligations.</li>
                <li><strong>No Commercial Sale:</strong> We do not sell, rent, or monetize personal data or student records to any third party.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <FileText size={20} className="text-gold" />
                3. Facebook & Third-Party Data Handling
              </h2>
              <p>
                Our web application integrates with Meta / Facebook for administrator authentication. Data obtained through Meta APIs is encrypted in transit via TLS/HTTPS, stored securely, and used strictly for identity verification. Users may revoke access at any time via their Facebook Settings or request complete data deletion.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <Mail size={20} className="text-gold" />
                4. Data Deletion & Inquiries
              </h2>
              <p>
                If you have questions about your personal data or wish to request data deletion, please contact our administration:
              </p>
              <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm space-y-1.5 shadow-xs">
                <p><strong>Institution:</strong> {schoolName}</p>
                <p><strong>Address:</strong> {address}</p>
                <p><strong>Email:</strong> <a href={`mailto:${email}`} className="text-navy font-bold hover:text-gold transition">{email}</a></p>
                <p><strong>User Data Deletion Instructions:</strong> Visit our <a href="/data-deletion" className="text-gold font-bold underline hover:text-navy transition">Data Deletion Page</a>.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

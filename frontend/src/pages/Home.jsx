import HeroSection from "../components/home/HeroSection";
import ClassDeckHub from "../components/home/ClassDeckHub";
import CampusPulse from "../components/home/CampusPulse";
import AboutSection from "../components/home/AboutSection";
import AcademicSection from "../components/home/AcademicSection";
import LeadershipSection from "../components/home/LeadershipSection";
import FacilitiesSection from "../components/home/FacilitiesSection";
import AchievementsSection from "../components/home/AchievementsSection";
import AdmissionSection from "../components/home/AdmissionSection";
import ContactSection from "../components/home/ContactSection";
import { useIStudent } from "../context/useIStudent";

export default function Home() {
  const { openPortal } = useIStudent();

  return (
    <main className="min-h-screen bg-white">
      {/* 1. Hero Composition & Trust Metrics */}
      <HeroSection />

      {/* 2. Interactive ClassDeck & iStudent Launcher */}
      <ClassDeckHub onOpenPortal={openPortal} />

      {/* 3. Live School Pulse: Official Notices & Upcoming Events */}
      <CampusPulse />

      {/* 4. Institutional Profile & Government Recognition */}
      <AboutSection />

      {/* 5. Academic Structure & National CDC Curriculum */}
      <AcademicSection />

      {/* 6. Leadership Direction & Principal's Desk */}
      <LeadershipSection />

      {/* 7. Modern Facilities: Labs, Library & School Grounds */}
      <FacilitiesSection />

      {/* 8. Student Hall of Fame & SEE Board Honors */}
      <AchievementsSection />

      {/* 9. Admissions 2083 & Direct WhatsApp Connect */}
      <AdmissionSection />

      {/* 10. Administration Help Desk & Location Map */}
      <ContactSection />
    </main>
  );
}

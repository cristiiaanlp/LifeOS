import { CoachSection } from "@/components/landing/CoachSection";
import { CtaFooter } from "@/components/landing/CtaFooter";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { LandingNavbar } from "@/components/landing/Navbar";
import { RpgSection } from "@/components/landing/RpgSection";

export default function Page() {
  return (
    <main className="relative">
      <LandingNavbar />
      <Hero />
      <Features />
      <RpgSection />
      <CoachSection />
      <CtaFooter />
    </main>
  );
}

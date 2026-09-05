import { useEffect } from 'react';
import { updateSEOMeta, SITE_URL } from '@/utils/seo';
import Navbar from './home/Navbar';
import HeroSection from './home/HeroSection';
import SocialProofSection from './home/SocialProofSection';
import ProblemSection from './home/ProblemSection';
import SolutionSection from './home/SolutionSection';
import ServicesSection from './home/ServicesSection';
import ProcessSection from './home/ProcessSection';
import CaseStudiesSection from './home/CaseStudiesSection';
import AboutSection from './home/AboutSection';
import TestimonialsSection from './home/TestimonialsSection';
import FinalCTASection from './home/FinalCTASection';
import Footer from './home/Footer';

function Consultancy() {
  useEffect(() => {
    updateSEOMeta({
      title: 'Junior Joanis | Fintech Systems, AI Agents & MVP Development for Startups',
      description: 'I help startups and SMEs automate finance operations and ship AI-powered products, fast. Fintech systems, AI agents, accounts receivable automation, MVP development. Book a call.',
      url: SITE_URL,
      type: 'website',
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-stone-900 selection:bg-stone-200 font-sans antialiased relative overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(168,162,158,0.22),transparent_55%),repeating-linear-gradient(0deg,rgba(168,162,158,0.08)_0,rgba(168,162,158,0.08)_1px,transparent_1px,transparent_36px),repeating-linear-gradient(90deg,rgba(168,162,158,0.08)_0,rgba(168,162,158,0.08)_1px,transparent_1px,transparent_36px),repeating-linear-gradient(0deg,rgba(168,162,158,0.14)_0,rgba(168,162,158,0.14)_1px,transparent_1px,transparent_180px),repeating-linear-gradient(90deg,rgba(168,162,158,0.14)_0,rgba(168,162,158,0.14)_1px,transparent_1px,transparent_180px)]">
      {/* Subtle ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[520px] h-[520px] bg-[radial-gradient(circle,rgba(168,162,158,0.18),transparent_70%)]" />
        <div className="absolute -bottom-48 -left-40 w-[560px] h-[560px] bg-[radial-gradient(circle,rgba(168,162,158,0.12),transparent_70%)]" />
      </div>
      <Navbar />
      <HeroSection />
      <SocialProofSection />
      <ProblemSection />
      <SolutionSection />
      <ServicesSection />
      <ProcessSection />
      <CaseStudiesSection />
      <AboutSection />
      <TestimonialsSection />
      <FinalCTASection />
      <Footer />
    </div>
  );
}

export default Consultancy;

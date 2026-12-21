import { useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { AdminPanel } from './components/admin/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { CtaBanner } from './components/CtaBanner';
import { FloatingControls } from './components/FloatingControls';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { MembershipSection } from './components/MembershipSection';
import { Navbar } from './components/Navbar';
import { ProgramsSection } from './components/ProgramsSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { TrustStrip } from './components/TrustStrip';
import { VideoShowcaseSection } from './components/VideoShowcaseSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { useCms } from './context/CmsContext';

export default function App() {
  const { adminToken } = useCms();
  const [selectedProgram, setSelectedProgram] = useState('Annual Membership');
  const [viewMode, setViewMode] = useState<'website' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'website'
  );

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setViewMode('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdminPanel = () => {
    setViewMode('admin');
    window.history.replaceState(null, '', '#admin');
    window.scrollTo({ top: 0 });
  };

  const openWebsitePreview = () => {
    setViewMode('website');
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', '#home');
    }
    window.scrollTo({ top: 0 });
  };

  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnquireWithSelection = (programLabel: string) => {
    setSelectedProgram(programLabel);
    scrollToSection('contact-form-section');
  };

  if (viewMode === 'admin') {
    return <AdminPanel onPreviewWebsite={openWebsitePreview} />;
  }

  return (
    <div className="min-h-screen bg-obsidian text-ink">
      {adminToken && (
        <div className="fixed bottom-5 left-4 z-40">
          <button
            type="button"
            onClick={openAdminPanel}
            className="inline-flex items-center gap-2 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-xs px-4 py-2.5 rounded-sm shadow-2xl cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Back to Admin Editor</span>
          </button>
        </div>
      )}

      <Navbar
        onNavigateSection={scrollToSection}
        onJoinClick={() => handleEnquireWithSelection('Annual Membership')}
        onOpenAdmin={openAdminPanel}
      />

      <main>
        {/* 1. HOME: Hero & Timings Highlights */}
        <HeroSection
          onJoinClick={() => handleEnquireWithSelection('Annual Membership')}
          onExploreCourses={() => scrollToSection('services')}
        />
        <TrustStrip />

        {/* 2. ABOUT US: Our Story, Mission & Vision, Philosophy */}
        <AboutSection onExploreServices={() => scrollToSection('services')} />

        {/* 3. SERVICES: Fitness Services & Why Choose Royal Fitness */}
        <ProgramsSection onSelectProgram={handleEnquireWithSelection} />
        <WhyChooseSection />

        {/* 4. MEMBERSHIP */}
        <MembershipSection
          onEnquireMembership={() =>
            handleEnquireWithSelection('Annual Membership')
          }
        />

        {/* 5. GALLERY & VIDEO SHOWCASE */}
        <GallerySection />
        <VideoShowcaseSection
          onEnquireClick={() => handleEnquireWithSelection('Annual Membership')}
        />

        {/* 6. SAMPLE TESTIMONIALS PREVIEW & FINAL CTA */}
        <TestimonialsSection />
        <CtaBanner
          onJoinClick={() => handleEnquireWithSelection('Annual Membership')}
          onContactClick={() => scrollToSection('contact')}
        />

        {/* 7. CONTACT US: Info Cards, Enquiry Form, WhatsApp, Map & 7-Day Hours */}
        <ContactSection
          selectedProgram={selectedProgram}
          onProgramChange={setSelectedProgram}
        />
      </main>

      <Footer
        onNavigateSection={scrollToSection}
        onSelectProgram={handleEnquireWithSelection}
        onOpenAdmin={openAdminPanel}
      />

      <FloatingControls />
    </div>
  );
}

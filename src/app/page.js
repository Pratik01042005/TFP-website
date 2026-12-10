import HeroSection from '@/components/home/HeroSection';
import FeatureHighlights from '@/components/home/FeatureHighlights';
import AboutBookingSection from '@/components/home/AboutBookingSection';
import ProgrammesSection from '@/components/home/ProgrammesSection';
import CoachesSection from '@/components/home/CoachesSection';
import WhyChooseUsSection from '@/components/home/WhyChooseUsSection';
import GallerySection from '@/components/home/GallerySection';
import AmenitiesSection from '@/components/home/AmenitiesSection';
import LocationsScheduleSection from '@/components/home/LocationsScheduleSection';
import ReviewsSection from '@/components/home/ReviewsSection';
import FaqLocationSection from '@/components/home/FaqLocationSection';
import FinalCtaSection from '@/components/home/FinalCtaSection';
import Footer from '@/components/layout/Footer';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';

export const dynamic = 'force-dynamic';

async function loadSiteContent() {
  const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:5000';
  try {
    const res = await fetch(`${backendUrl}/api/content`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return DEFAULT_SITE_CONTENT;
    const json = await res.json();
    return {
      ...DEFAULT_SITE_CONTENT,
      ...(json.content || {}),
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export default async function HomePage() {
  const content = await loadSiteContent();

  return (
    <>
      <HeroSection />
      <FeatureHighlights features={content.features} />
      <AboutBookingSection
        about={content.about}
        programmes={content.programmes}
        locations={content.locations}
        contact={content.contact}
      />
      <ProgrammesSection programmes={content.programmes} />
      <CoachesSection owner={content.owner} coaches={content.coaches} />
      <WhyChooseUsSection stats={content.achievements || content.stats} />
      <GallerySection items={content.gallery} videos={content.videos} />
      <AmenitiesSection amenities={content.amenities} />
      <LocationsScheduleSection locations={content.locations} />
      <ReviewsSection reviews={content.reviews} />
      <FaqLocationSection faqs={content.faqs} contact={content.contact} />
      <FinalCtaSection contact={content.contact} />
      <Footer contact={content.contact} />
    </>
  );
}

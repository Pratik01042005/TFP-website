import ProgrammesSection from '@/components/home/ProgrammesSection';
import Footer from '@/components/layout/Footer';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';

export const metadata = {
  title: 'Programmes & Age Groups — TFP Football Academy',
  description: 'Explore TFP Football Academy age groups from U7 to U19, weekly schedules, and free trial booking.',
};

async function loadAcademyContent() {
  const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:5000';
  try {
    const res = await fetch(`${backendUrl}/api/content`, { cache: 'no-store', signal: AbortSignal.timeout(1500) });
    if (!res.ok) return DEFAULT_SITE_CONTENT;
    const json = await res.json();
    return { ...DEFAULT_SITE_CONTENT, ...(json.content || {}) };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export default async function PricingPage() {
  const content = await loadAcademyContent();
  return (
    <div style={{ paddingTop: '68px' }}>
      <ProgrammesSection programmes={content.programmes} />
      <Footer contact={content.contact} />
    </div>
  );
}

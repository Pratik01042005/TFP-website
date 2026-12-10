import { Suspense } from 'react';
import BookingFlow from '@/components/booking/BookingFlow';
import Footer from '@/components/layout/Footer';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';

export const metadata = {
  title: 'Book Your Slot — TurfPlay Football Turf',
  description: 'Check live slot availability and confirm your football turf booking with instant Razorpay checkout.',
};

export default function BookingPage() {
  return (
    <>
      <Suspense fallback={<div style={{ padding: '140px 24px', textAlign: 'center' }}>Loading booking engine...</div>}>
        <BookingFlow />
      </Suspense>
      <Footer contact={DEFAULT_SITE_CONTENT.contact} />
    </>
  );
}

import { Poppins, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import SmoothScrollProvider from '@/components/layout/SmoothScrollProvider';
import Preloader from '@/components/layout/Preloader';
import CustomCursor from '@/components/layout/CustomCursor';
import Navbar from '@/components/layout/Navbar';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata = {
  title: 'TFP Football Academy — Youth Coaching, Programmes & Free Trial Booking',
  description:
    'TFP Football Academy develops confident young footballers ages 6–19. Explore our age-group programmes, meet our coaching team, check training locations, and book a trial session.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${plusJakarta.variable}`}>
      <body>
        <SmoothScrollProvider>
          <Preloader />
          <CustomCursor />
          <Navbar />
          <main>{children}</main>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}

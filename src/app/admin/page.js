import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata = {
  title: 'Admin Dashboard — TurfPlay',
  description: 'Protected TurfPlay management portal for bookings, turf pricing, blocked slots, and website CMS.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}

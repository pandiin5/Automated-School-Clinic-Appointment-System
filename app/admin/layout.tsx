import { createClient } from '@/lib/supabase/server';
import Navbar from '@/app/components/Navbar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // If no user (e.g. on the admin login page), render without navbar/chrome
  if (!user) {
    return <>{children}</>;
  }

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  // Non-admin user should not see admin chrome (middleware already redirects, this is fallback)
  if (!profile || profile.role !== 'admin') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

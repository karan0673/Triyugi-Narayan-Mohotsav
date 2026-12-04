import { Sidebar } from '@/components/layout/sidebar';
import { AuthGate } from '@/lib/auth';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar />
        <div className="flex-1">{children}</div>
      </div>
    </AuthGate>
  );
}

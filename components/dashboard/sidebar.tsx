'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Briefcase, Send, Settings, LogOut, FileText, Link2 } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/jobs', label: 'Jobs', icon: Briefcase },
  { href: '/applications', label: 'Applications', icon: Send },
  { href: '/settings/profile', label: 'Profile', icon: Settings },
  { href: '/settings/resume', label: 'Resume', icon: FileText },
  { href: '/settings/sources', label: 'Sources', icon: Link2 }
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-background-secondary md:flex">
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center"><span className="text-white font-bold text-sm">JP</span></div>
          <span className="font-semibold text-foreground">JobPilot</span>
        </Link>
      </div>
      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const cleanHref = item.href.split('?')[0];
            const isActive = pathname
              ? pathname === cleanHref || (cleanHref !== '/dashboard' && pathname.startsWith(cleanHref))
              : false;
            return (
              <li key={item.href}>
                <Link href={item.href} className={cn('flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors', isActive ? 'bg-accent/10 text-accent border-l-2 border-accent' : 'text-text-secondary hover:text-foreground hover:bg-background-card')}>
                  <item.icon className="w-4 h-4" />{item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-3 border-t border-border">
        <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-foreground hover:bg-background-card w-full transition-colors">
          <LogOut className="w-4 h-4" />Sign Out
        </button>
      </div>
    </aside>
  );
}

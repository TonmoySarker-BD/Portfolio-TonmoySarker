'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, User, FolderKanban, Zap, 
  Briefcase, GraduationCap, Image as ImageIcon, 
  FileText, MessageSquare, Settings, ExternalLink, 
  LogOut 
} from 'lucide-react';
import { signOut } from 'next-auth/react';

interface SidebarProps {
  user?: { name?: string | null; email?: string | null; image?: string | null };
}

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { href: '/dashboard/skills', label: 'Skills', icon: Zap },
  { href: '/dashboard/experience', label: 'Experience', icon: Briefcase },
  { href: '/dashboard/education', label: 'Education', icon: GraduationCap },
  { href: '/dashboard/photos', label: 'Photos', icon: ImageIcon },
  { href: '/dashboard/resume', label: 'Resume', icon: FileText },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar(_props: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col h-full bg-[var(--sidebar-background)] text-[var(--sidebar-foreground)] border-r border-[var(--sidebar-border)] shadow-sm">
      {/* Brand / Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[var(--sidebar-border)]">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)] flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
            TS
          </div>
          <span className="font-semibold text-lg tracking-tight">Tonmoy</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]' 
                  : 'text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]/50 hover:text-[var(--sidebar-accent-foreground)]'
              }`}
            >
              <item.icon className={`w-4 h-4 ${isActive ? 'text-[var(--sidebar-primary)]' : 'text-muted-foreground'}`} />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-[var(--sidebar-border)] space-y-2">
        <Link 
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-[var(--sidebar-accent)]/50 hover:text-[var(--sidebar-accent-foreground)] transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          View Portfolio
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors text-left"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

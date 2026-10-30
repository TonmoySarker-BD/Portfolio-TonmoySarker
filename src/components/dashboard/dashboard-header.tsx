'use client';

import { usePathname } from 'next/navigation';
import { Menu, User as UserIcon, LogOut, ChevronRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';

export default function DashboardHeader({ user }: { user: { name?: string | null; email?: string | null; image?: string | null } }) {
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate breadcrumbs
  const paths = pathname.split('/').filter(Boolean);
  
  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b bg-background sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Mobile Hamburger */}
        <label 
          htmlFor="mobile-sidebar-toggle" 
          className="md:hidden p-2 -ml-2 rounded-md hover:bg-accent cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
        >
          <Menu className="w-5 h-5" />
          <span className="sr-only">Toggle Sidebar</span>
        </label>

        {/* Breadcrumbs */}
        <nav className="hidden sm:flex items-center text-sm font-medium text-muted-foreground capitalize">
          {paths.map((path, index) => {
            const isLast = index === paths.length - 1;
            const href = '/' + paths.slice(0, index + 1).join('/');
            
            return (
              <div key={path} className="flex items-center">
                {index > 0 && <ChevronRight className="w-4 h-4 mx-2 opacity-50" />}
                {isLast ? (
                  <span className="text-foreground font-semibold">{path.replace(/-/g, ' ')}</span>
                ) : (
                  <Link href={href} className="hover:text-foreground transition-colors">
                    {path.replace(/-/g, ' ')}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-3" ref={dropdownRef}>
        <ThemeToggle direction="down" />
        <div className="relative">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-accent transition-colors"
          >
            {user?.image ? (
              <Image 
                src={user.image} 
                alt="User Avatar" 
                width={32} 
                height={32} 
                className="rounded-full object-cover border"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium border border-primary/20">
                {user?.name?.charAt(0) || 'U'}
              </div>
            )}
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-card border rounded-md shadow-lg py-1 z-50 animate-scale-in origin-top-right">
              <div className="px-4 py-2 border-b">
                <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <Link 
                href="/dashboard/profile" 
                className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-accent transition-colors"
                onClick={() => setDropdownOpen(false)}
              >
                <UserIcon className="w-4 h-4" />
                Profile
              </Link>
              <button 
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors text-left"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

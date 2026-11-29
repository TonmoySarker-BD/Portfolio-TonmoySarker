import { db } from '@/db';
import { projects, skills, contactMessages, photos } from '@/db/schema';
import { count, eq, desc } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import Link from 'next/link';
import StatsCard from '@/components/dashboard/stats-card';
import { FolderKanban, Zap, MessageSquare, Image as ImageIcon, Plus, UploadCloud, Eye } from 'lucide-react';

export const metadata = {
  title: 'Dashboard | Tonmoy Sarker',
};

export default async function DashboardPage() {
  const session = await auth();

  let projectsCount = { value: 0 };
  let skillsCount = { value: 0 };
  let unreadMessagesCount = { value: 0 };
  let photosCount = { value: 0 };
  let recentMessages: (typeof contactMessages.$inferSelect)[] = [];

  try {
    const results = await Promise.all([
      db.select({ value: count() }).from(projects),
      db.select({ value: count() }).from(skills),
      db.select({ value: count() }).from(contactMessages).where(eq(contactMessages.isRead, false)),
      db.select({ value: count() }).from(photos),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(5),
    ]);
    projectsCount = results[0][0] || { value: 0 };
    skillsCount = results[1][0] || { value: 0 };
    unreadMessagesCount = results[2][0] || { value: 0 };
    photosCount = results[3][0] || { value: 0 };
    recentMessages = results[4] || [];
  } catch (error) {
    console.error("Failed to load dashboard metrics:", error);
  }

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Welcome back, {session?.user?.name?.split(' ')[0] || 'Admin'}!</h1>
          <p className="text-muted-foreground mt-1">Here&apos;s an overview of your portfolio.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/projects?new=1" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm">
            <Plus className="w-4 h-4" />
            Add Project
          </Link>
          <Link href="/" target="_blank" className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors shadow-sm">
            <Eye className="w-4 h-4" />
            View Site
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Total Projects"
          value={projectsCount.value}
          description="Published works"
          icon={FolderKanban}
        />
        <StatsCard 
          title="Total Skills"
          value={skillsCount.value}
          description="Technologies & tools"
          icon={Zap}
        />
        <StatsCard 
          title="Unread Messages"
          value={unreadMessagesCount.value}
          description="From contact form"
          icon={MessageSquare}
          trend={unreadMessagesCount.value > 0 ? `${unreadMessagesCount.value} New` : undefined}
        />
        <StatsCard 
          title="Gallery Photos"
          value={photosCount.value}
          description="Images in gallery"
          icon={ImageIcon}
        />
      </div>

      {/* Grid for complex sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Messages */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Recent Messages</h2>
            <Link href="/dashboard/messages" className="text-sm text-primary hover:underline font-medium">
              View All
            </Link>
          </div>
          
          <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
            {recentMessages.length > 0 ? (
              <div className="divide-y">
                {recentMessages.map((msg) => (
                  <div key={msg.id} className="p-4 hover:bg-muted/30 transition-colors flex gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-foreground truncate">{msg.name}</p>
                        {!msg.isRead && (
                          <span className="w-2 h-2 rounded-full bg-brand-500"></span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-foreground/80 truncate">{msg.subject || 'No Subject'}</p>
                      <p className="text-xs text-muted-foreground truncate mt-1">{msg.message}</p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <p>No messages yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Quick Actions</h2>
          <div className="bg-card rounded-xl border shadow-sm p-4 flex flex-col gap-3">
            <Link href="/dashboard/projects?new=1" className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors border border-transparent hover:border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Add New Project</p>
                <p className="text-xs text-muted-foreground">Create a new portfolio item</p>
              </div>
            </Link>
            
            <Link href="/dashboard/photos" className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors border border-transparent hover:border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Upload Photo</p>
                <p className="text-xs text-muted-foreground">Add images to gallery</p>
              </div>
            </Link>

            <Link href="/dashboard/resume" className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors border border-transparent hover:border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <FolderKanban className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Update Resume</p>
                <p className="text-xs text-muted-foreground">Upload new PDF version</p>
              </div>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

"use client";
import { ContactMessage } from '@/types';

import { useState, useEffect } from "react";
import { Mail, MailOpen, Trash2, Reply } from "lucide-react";
import { toast } from "sonner";

export default function MessagesPage() {
    const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState("all");
  
  useEffect(() => {
    // getMessages().then(setMessages);
  }, []);

  const handleToggleRead = async (_id: string, _currentStatus: boolean) => {
    toast.success("Message status updated");
  };

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure?")) {
      setMessages(messages.filter(m => m.id !== id));
      toast.success("Message deleted");
    }
  };

  const filteredMessages = filter === "all" ? messages : messages.filter(m => !m.isRead);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
        <div className="flex gap-2">
          <button onClick={() => setFilter('all')} className={`px-3 py-1 text-sm rounded-md ${filter === 'all' ? 'bg-secondary' : 'hover:bg-secondary/50'}`}>All</button>
          <button onClick={() => setFilter('unread')} className={`px-3 py-1 text-sm rounded-md ${filter === 'unread' ? 'bg-secondary' : 'hover:bg-secondary/50'}`}>Unread</button>
        </div>
      </div>
      
      <div className="grid gap-4">
        {filteredMessages.map((msg) => (
          <div key={msg.id} className={`p-4 border rounded-lg bg-card text-card-foreground transition-colors ${!msg.isRead ? 'bg-secondary/20 border-l-4 border-l-primary' : ''}`}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  {!msg.isRead ? <Mail className="w-4 h-4 text-primary" /> : <MailOpen className="w-4 h-4 text-muted-foreground" />}
                  {msg.subject || 'No Subject'}
                </h3>
                <p className="text-sm text-muted-foreground">From: {msg.name} &lt;{msg.email}&gt;</p>
              </div>
              <span className="text-xs text-muted-foreground">{msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'N/A'}</span>
            </div>
            <p className="mt-2 text-sm whitespace-pre-wrap">{msg.message}</p>
            <div className="flex gap-4 mt-4 pt-4 border-t">
              <a href={`mailto:${msg.email}?subject=Re: ${msg.subject}`} className="text-sm inline-flex items-center text-blue-500 hover:underline">
                <Reply className="w-4 h-4 mr-1" /> Reply
              </a>
              <button onClick={() => handleToggleRead(msg.id, msg.isRead || false)} className="text-sm text-muted-foreground hover:text-foreground">
                Mark as {msg.isRead ? 'unread' : 'read'}
              </button>
              <button onClick={() => handleDelete(msg.id)} className="text-sm text-red-500 hover:text-red-600 ml-auto flex items-center">
                <Trash2 className="w-4 h-4 mr-1" /> Delete
              </button>
            </div>
          </div>
        ))}
        {filteredMessages.length === 0 && (
          <div className="p-8 text-center border rounded-lg text-muted-foreground">No messages found.</div>
        )}
      </div>
    </div>
  );
}
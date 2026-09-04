"use client";

import { useState, useEffect } from "react";
import { Mail, MailOpen, Trash2, Reply, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getMessages, markAsRead, markAsUnread, deleteMessage } from "@/actions/messages";
import type { ContactMessage } from "@/types";

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    let mounted = true;
    getMessages().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          setMessages(res.data);
        } else if (res.error) {
          toast.error(res.error);
        }
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
    // Optimistic UI update
    const previous = messages;
    setMessages((current) =>
      current.map((m) => (m.id === id ? { ...m, isRead: !currentStatus } : m))
    );

    const res = currentStatus ? await markAsUnread(id) : await markAsRead(id);
    if (!res.success) {
      setMessages(previous);
      toast.error(res.error || "Failed to update message status");
    } else {
      toast.success(`Message marked as ${currentStatus ? "unread" : "read"}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this message?")) return;

    // Optimistic UI update
    const previous = messages;
    setMessages((current) => current.filter((m) => m.id !== id));

    const res = await deleteMessage(id);
    if (!res.success) {
      setMessages(previous);
      toast.error(res.error || "Failed to delete message");
    } else {
      toast.success("Message deleted successfully");
    }
  };

  const filteredMessages = filter === "all" ? messages : messages.filter((m) => !m.isRead);
  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount} unread {unreadCount === 1 ? "message" : "messages"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              filter === "all" ? "bg-primary text-primary-foreground font-medium" : "hover:bg-secondary/50 border"
            }`}
          >
            All ({messages.length})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              filter === "unread" ? "bg-primary text-primary-foreground font-medium" : "hover:bg-secondary/50 border"
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground border rounded-lg">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading messages...
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="p-8 text-center border rounded-lg text-muted-foreground">
            {filter === "unread" ? "No unread messages found." : "No messages found."}
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 border rounded-lg bg-card text-card-foreground transition-colors ${
                !msg.isRead ? "bg-secondary/20 border-l-4 border-l-primary" : ""
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    {!msg.isRead ? (
                      <Mail className="w-4 h-4 text-primary" />
                    ) : (
                      <MailOpen className="w-4 h-4 text-muted-foreground" />
                    )}
                    {msg.subject || "No Subject"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    From: <span className="font-medium text-foreground">{msg.name}</span> &lt;
                    <a href={`mailto:${msg.email}`} className="text-primary hover:underline">
                      {msg.email}
                    </a>
                    &gt;
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : "N/A"}
                </span>
              </div>
              <p className="mt-2 text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
              <div className="flex gap-4 mt-4 pt-4 border-t items-center">
                <a
                  href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || "Portfolio Contact")}`}
                  className="text-sm inline-flex items-center text-primary hover:underline font-medium"
                >
                  <Reply className="w-4 h-4 mr-1" /> Reply
                </a>
                <button
                  onClick={() => handleToggleRead(msg.id, msg.isRead || false)}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Mark as {msg.isRead ? "unread" : "read"}
                </button>
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="text-sm text-red-500 hover:text-red-600 ml-auto flex items-center transition-colors"
                >
                  <Trash2 className="w-4 h-4 mr-1" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
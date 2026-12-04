"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { sendMessage } from "@/actions/messages";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    try {
      const result = await sendMessage(data);
      if (result.success) {
        toast.success("Message sent successfully! I will get back to you soon.");
        reset();
      } else {
        toast.error(result.error || "Failed to send message. Please try again.");
      }
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 rounded-2xl p-6 md:p-8 shadow-sm transition-colors">
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">Name</label>
          <input
            id="name"
            {...register("name")}
            className="w-full px-4 py-2 bg-slate-50/80 dark:bg-[#0a0d18] border border-slate-200/90 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary dark:focus:border-violet-400/50 focus:border-transparent transition-all"
            placeholder="Tonmoy Sarker"
          />
          {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input
            id="email"
            type="email"
            {...register("email")}
            className="w-full px-4 py-2 bg-slate-50/80 dark:bg-[#0a0d18] border border-slate-200/90 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary dark:focus:border-violet-400/50 focus:border-transparent transition-all"
            placeholder="tonmoycsebd@gmail.com"
          />
          {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
        </div>
      </div>
      
      <div className="space-y-2">
        <label htmlFor="subject" className="text-sm font-medium">Subject</label>
        <input
          id="subject"
          {...register("subject")}
          className="w-full px-4 py-2 bg-slate-50/80 dark:bg-[#0a0d18] border border-slate-200/90 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary dark:focus:border-violet-400/50 focus:border-transparent transition-all"
          placeholder="How can I help you?"
        />
        {errors.subject && <p className="text-destructive text-xs">{errors.subject.message}</p>}
      </div>
      
      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium">Message</label>
        <textarea
          id="message"
          rows={1}
          {...register("message")}
          className="w-full px-4 py-2 bg-slate-50/80 dark:bg-[#0a0d18] border border-slate-200/90 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary dark:focus:border-violet-400/50 focus:border-transparent transition-all resize-y"
          placeholder="Your message here..."
        />
        {errors.message && <p className="text-destructive text-xs">{errors.message.message}</p>}
      </div>
      
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto px-8 py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <span className="inline-block w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
        ) : (
          <Send size={18} />
        )}
        <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}

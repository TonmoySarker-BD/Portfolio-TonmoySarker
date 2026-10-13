"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema } from "@/lib/validations";
import { toast } from "sonner";
import { Save, Loader2, ImageIcon, Edit, X, MapPin, Mail, Phone, Github, Linkedin, Twitter, Facebook, Globe, User } from "lucide-react";
import { getProfile, updateProfile } from "@/actions/profile";
import { MediaPickerDrawer } from "@/components/dashboard/media-picker-drawer";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const { register, handleSubmit, reset, control, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
  });

  const formValues = useWatch({ control });

  useEffect(() => {
    let mounted = true;
    getProfile().then((res) => {
      if (mounted) {
        if (res.success && res.data) {
          const p = res.data;
          reset({
            name: p.name || "",
            title: p.title || "",
            bio: p.bio || "",
            avatarUrl: p.avatarUrl || "",
            email: p.email || "",
            phone: p.phone || "",
            location: p.location || "",
            githubUrl: p.githubUrl || "",
            linkedinUrl: p.linkedinUrl || "",
            twitterUrl: p.twitterUrl || "",
            websiteUrl: p.websiteUrl || "",
          });
        }
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, [reset]);

  const onSubmit = async (data: Record<string, unknown>) => {
    setIsSaving(true);
    try {
      const res = await updateProfile(data);
      if (res.success) {
        toast.success("Profile updated successfully");
        setIsEditing(false); // Switch back to preview mode on success
      } else {
        toast.error(res.error || "Failed to update profile");
      }
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
        <p className="font-medium tracking-wide">Loading profile...</p>
      </div>
    );
  }

  const nameParts = (formValues.name || "Your Name").split(" ");

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Profile Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your public information and hero section.</p>
        </div>
        
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-lg shadow-primary/20 hover:-translate-y-0.5"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Profile
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-colors bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 px-4"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-5 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {/* ── PREVIEW MODE ── */}
      {!isEditing ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Mini Hero Card */}
          <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/40 shadow-xl shadow-black/5 group">
            {/* Background elements */}
            <div 
              className="absolute inset-0 z-0 opacity-40" 
              style={{ backgroundImage: `radial-gradient(circle, hsl(var(--foreground)/0.1) 1px, transparent 1px)`, backgroundSize: "20px 20px" }} 
            />
            <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="relative z-10 p-8 sm:p-12 flex flex-col-reverse md:flex-row items-center gap-10 justify-between">
              
              {/* Left Side: Text */}
              <div className="flex-1 space-y-5 text-center md:text-left">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.2em]">Hi, I&apos;m</p>
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
                    {nameParts[0]} <span className="text-primary">{nameParts.slice(1).join(" ")}</span>
                  </h2>
                </div>
                
                <div className="flex items-center justify-center md:justify-start gap-3">
                  <div className="h-0.5 w-6 bg-primary rounded-full" />
                  <p className="text-lg md:text-xl text-muted-foreground font-medium">
                    {formValues.title || "Add a professional title..."}
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 pt-2 text-sm text-muted-foreground">
                  {formValues.location && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-primary"/> {formValues.location}</span>}
                  {formValues.email && <span className="flex items-center gap-1.5"><Mail size={14} className="text-primary"/> {formValues.email}</span>}
                  {formValues.phone && <span className="flex items-center gap-1.5"><Phone size={14} className="text-primary"/> {formValues.phone}</span>}
                </div>
                
                {/* Socials */}
                <div className="flex items-center justify-center md:justify-start gap-3 pt-4">
                  {[
                    { url: formValues.githubUrl, icon: Github, label: "GitHub" },
                    { url: formValues.linkedinUrl, icon: Linkedin, label: "LinkedIn" },
                    { url: formValues.twitterUrl, icon: Twitter, label: "Twitter" },
                    { url: formValues.facebookUrl, icon: Facebook, label: "Facebook" },
                    { url: formValues.websiteUrl, icon: Globe, label: "Website" },
                  ].filter(s => s.url).map((social, i) => (
                    <div key={i} className="w-9 h-9 rounded-xl border border-border/60 bg-background/50 flex items-center justify-center text-muted-foreground shadow-sm">
                      <social.icon size={16} />
                    </div>
                  ))}
                  {![formValues.githubUrl, formValues.linkedinUrl, formValues.twitterUrl, formValues.facebookUrl, formValues.websiteUrl].some(Boolean) && (
                    <span className="text-xs text-muted-foreground/50 italic">No social links added</span>
                  )}
                </div>
              </div>

              {/* Right Side: Avatar */}
              <div className="relative shrink-0 flex items-center justify-center">
                {/* Decorative orbit ring */}
                <div className="absolute -inset-4 border border-primary/20 rounded-full border-dashed" style={{ animation: "spin 20s linear infinite" }} />
                <div className="absolute -inset-1 border border-primary/30 rounded-full" />
                
                <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-background shadow-2xl bg-muted flex items-center justify-center">
                  {formValues.avatarUrl ? (
                    <Image src={formValues.avatarUrl} alt="Avatar" fill className="object-cover" unoptimized priority />
                  ) : (
                    <span className="text-6xl font-black text-muted-foreground/30 select-none">
                      {(formValues.name || "A").charAt(0)}
                    </span>
                  )}
                </div>
              </div>
              
            </div>
            
            {/* Quick Edit Overlay */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setIsEditing(true)} className="p-2.5 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 text-foreground shadow-sm hover:text-primary hover:border-primary/50 transition-colors">
                <Edit size={16} />
              </button>
            </div>
          </div>

          {/* About Section */}
          <div className="bg-card/40 border border-border/60 rounded-3xl p-8 shadow-sm relative group overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none" />
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2.5 text-foreground">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary"><User size={16}/></span> 
              About Me
            </h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap max-w-4xl">
              {formValues.bio || <span className="italic opacity-50">No bio added yet. Click edit to add one.</span>}
            </p>
            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setIsEditing(true)} className="p-2.5 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 text-foreground shadow-sm hover:text-primary hover:border-primary/50 transition-colors">
                <Edit size={16} />
              </button>
            </div>
          </div>
          
        </div>
      ) : (
        /* ── EDIT MODE (FORM) ── */
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
          
          <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold border-b pb-3 text-foreground">Basic Information</h3>
            
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Full Name</label>
                <input
                  {...register("name")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all"
                  placeholder="e.g. John Doe"
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Professional Title</label>
                <input
                  {...register("title")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                  placeholder="e.g. Full Stack Developer"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-sm font-semibold text-foreground">Profile Avatar</label>
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="relative w-28 h-28 rounded-full border-[3px] border-border overflow-hidden bg-muted flex items-center justify-center shrink-0 shadow-sm">
                  {formValues.avatarUrl ? (
                    <Image src={formValues.avatarUrl} alt="Avatar" fill className="object-cover" unoptimized />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-muted-foreground/40" />
                  )}
                </div>
                <div className="space-y-3 flex-1 w-full">
                  <div className="flex gap-2 w-full">
                    <input
                      {...register("avatarUrl")}
                      placeholder="https://..."
                      className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setIsMediaPickerOpen(true)}
                      className="inline-flex items-center justify-center rounded-xl text-sm font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 h-11 px-5 whitespace-nowrap shadow-sm transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Browse
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground/80 leading-relaxed max-w-md">
                    This image will be displayed prominently in the hero section orbit. Recommended size: 512x512px.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">About Me (Bio)</label>
              <textarea
                {...register("bio")}
                className="flex min-h-35 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all resize-y"
                placeholder="Write a brief introduction about yourself..."
              />
            </div>
          </div>

          <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold border-b pb-3 text-foreground">Contact & Social Links</h3>
            
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Email</label>
                <input
                  {...register("email")}
                  type="email"
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Phone</label>
                <input
                  {...register("phone")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Location</label>
                <input
                  {...register("location")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Website URL</label>
                <input
                  {...register("websiteUrl")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">GitHub URL</label>
                <input
                  {...register("githubUrl")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">LinkedIn URL</label>
                <input
                  {...register("linkedinUrl")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Twitter URL</label>
                <input
                  {...register("twitterUrl")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Facebook URL</label>
                <input
                  {...register("facebookUrl")}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                />
              </div>
            </div>
          </div>

        </form>
      )}

      {/* Media Picker for Avatar */}
      <MediaPickerDrawer
        open={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          setValue("avatarUrl", url, { shouldDirty: true });
          setIsMediaPickerOpen(false);
        }}
        confirmLabel="Set as Avatar"
      />
    </div>
  );
}
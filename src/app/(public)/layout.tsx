import { Navbar } from "@/components/public/navbar";
import { Footer } from "@/components/public/footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#06070b] dark:text-slate-100">
      {/* Fixed Ambient Mesh Glow + Geometric Grid Overlay Layer (Light Theme — Zero Blur Filters) */}
      <div
        aria-hidden="true"
        className="block dark:hidden pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 80% 50% at 50% -15%, rgba(109, 40, 217, 0.14), transparent 70%)",
            "radial-gradient(circle at 85% 60%, rgba(14, 116, 144, 0.09), transparent 45%)",
            "radial-gradient(circle at 15% 45%, rgba(190, 18, 60, 0.06), transparent 45%)",
          ].join(", "),
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #0f172a 1px, transparent 1px), linear-gradient(to bottom, #0f172a 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Fixed Ambient Mesh Glow + Geometric Grid Overlay Layer (Dark Theme — Zero Blur Filters) */}
      <div
        aria-hidden="true"
        className="hidden dark:block pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 80% 50% at 50% -15%, rgba(109, 40, 217, 0.24), transparent 70%)",
            "radial-gradient(circle at 85% 60%, rgba(14, 116, 144, 0.14), transparent 45%)",
            "radial-gradient(circle at 15% 45%, rgba(190, 18, 60, 0.10), transparent 45%)",
          ].join(", "),
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Main Content Placed on Top */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}

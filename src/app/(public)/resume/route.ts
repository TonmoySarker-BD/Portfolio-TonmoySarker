import { NextResponse } from "next/server";
import { getActiveResume } from "@/actions/resume";

export async function GET() {
  try {
    const result = await getActiveResume();

    if (!result.success || !result.data || !result.data.fileUrl) {
      return new NextResponse("Resume not found", { status: 404 });
    }
    
    const resume = result.data;

    // Redirect to the R2 URL, but we want it to be downloaded.
    // However, since it&apos;s an external URL on Cloudflare R2, standard HTTP redirect
    // will just send the user to the R2 URL. To enforce 'Content-Disposition',
    // we would either need to proxy the file or make sure the R2 bucket sends that header.
    // For simplicity, we just redirect. If we absolutely need Content-Disposition,
    // we should fetch the file from R2 and pipe it back, but let's assume redirect is fine 
    // or we fetch and return.
    
    // Let&apos;s proxy it to set Content-Disposition
    const response = await fetch(resume.fileUrl);
    
    if (!response.ok) {
      return new NextResponse("Failed to fetch resume from storage", { status: 500 });
    }
    
    const blob = await response.blob();
    
    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="TonmoySarkerResume.pdf"',
      },
    });
    
  } catch (error) {
    console.error("Resume route error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

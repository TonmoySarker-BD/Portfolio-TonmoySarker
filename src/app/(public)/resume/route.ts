import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { resumeVersions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { extractR2Key, getFromR2 } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const activeRows = await db
      .select()
      .from(resumeVersions)
      .where(eq(resumeVersions.isActive, true))
      .orderBy(desc(resumeVersions.version))
      .limit(1);

    const resume = activeRows[0];
    if (!resume || !resume.fileUrl) {
      return new NextResponse("Resume not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const isInline = request.nextUrl.searchParams.get("view") === "1";
    const disposition = isInline
      ? 'inline; filename="TonmoySarkerResume.pdf"'
      : 'attachment; filename="TonmoySarkerResume.pdf"';

    let pdfBytes: Uint8Array;

    try {
      const r2Key = extractR2Key(resume.fileUrl);
      const r2Object = await getFromR2(r2Key);
      pdfBytes = r2Object.body;
    } catch (r2Error) {
      console.warn("Direct R2 fetch failed, falling back to URL fetch:", r2Error);
      const response = await fetch(resume.fileUrl, { cache: "no-store" });
      if (!response.ok) {
        return new NextResponse("Failed to fetch resume from storage", {
          status: 500,
          headers: { "Cache-Control": "no-store" },
        });
      }
      pdfBytes = new Uint8Array(await response.arrayBuffer());
    }

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": disposition,
        "Content-Length": String(pdfBytes.byteLength),
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Resume route error:", error);
    return new NextResponse("Internal Server Error", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

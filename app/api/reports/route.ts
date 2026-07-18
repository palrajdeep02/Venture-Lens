import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { reports } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { reportFormSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/limiter";
import { generateFeasibilityReport } from "@/lib/ai";

// Helper function to sanitize user inputs
function sanitizeInput(text: string): string {
  if (!text) return "";
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .trim();
}

// GET /api/reports: Fetch all reports for the logged-in user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const userReports = await db
      .select()
      .from(reports)
      .where(eq(reports.userId, session.user.id))
      .orderBy(desc(reports.createdAt));

    return NextResponse.json(userReports);
  } catch (error) {
    console.error("GET reports error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports list" },
      { status: 500 }
    );
  }
}

// POST /api/reports: Create a new report
export async function POST(request: Request) {
  try {
    // 1. Session authorization check
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    // 2. In-memory rate limiting check (5 requests per 10 mins)
    const rateLimit = checkRateLimit(session.user.id);
    if (!rateLimit.success) {
      return NextResponse.json({ error: rateLimit.message }, { status: 429 });
    }

    // 3. Request body parsing and Zod validation
    const body = await request.json();
    const result = reportFormSchema.safeParse(body);
    if (!result.success) {
      const errorMsg = result.error.issues.map(err => err.message).join(", ");
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }

    // 4. Input sanitization (strip script tags, trim whitespace)
    const rawIdeaText = result.data.ideaText;
    const rawMarket = result.data.market;
    const rawAudience = result.data.audience;
    const rawBudget = result.data.budget || "";

    const sanitizedIdeaText = sanitizeInput(rawIdeaText);
    const sanitizedMarket = sanitizeInput(rawMarket);
    const sanitizedAudience = sanitizeInput(rawAudience);
    const sanitizedBudget = sanitizeInput(rawBudget);

    // Revalidate length of idea text after sanitization
    if (sanitizedIdeaText.length < 20) {
      return NextResponse.json(
        { error: "Business idea description must contain at least 20 characters after sanitization" },
        { status: 400 }
      );
    }

    // 5. Invoke AI Engine
    let reportContent;
    try {
      reportContent = await generateFeasibilityReport({
        ideaText: sanitizedIdeaText,
        market: sanitizedMarket,
        audience: sanitizedAudience,
        budget: sanitizedBudget || undefined,
      });
    } catch (aiError: any) {
      console.error("AI Generation Error:", aiError);
      return NextResponse.json(
        { error: "Analysis evaluation failed. Please verify configuration keys and try again." },
        { status: 502 }
      );
    }

    // 6. Save report in DB under current user session
    const [insertedReport] = await db
      .insert(reports)
      .values({
        userId: session.user.id,
        ideaText: sanitizedIdeaText,
        market: sanitizedMarket,
        audience: sanitizedAudience,
        budget: sanitizedBudget || null,
        feasibilityScore: reportContent.feasibilityScore,
        marketDemand: reportContent.marketDemand,
        competition: reportContent.competition,
        risks: reportContent.risks,
        verdict: reportContent.verdict,
      })
      .returning();

    return NextResponse.json(insertedReport, { status: 201 });
  } catch (error) {
    console.error("POST reports error:", error);
    return NextResponse.json(
      { error: "An unexpected server error occurred during evaluation." },
      { status: 500 }
    );
  }
}

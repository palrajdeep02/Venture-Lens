import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { reports } from "@/db/schema";
import { and, eq } from "drizzle-orm";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// GET /api/reports/[id]: Fetch a single report scoped to the logged-in user
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { id } = await params;

    const [report] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.id, id), eq(reports.userId, session.user.id)))
      .limit(1);

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("GET report details error:", error);
    return NextResponse.json(
      { error: "Failed to fetch report details" },
      { status: 500 }
    );
  }
}

// DELETE /api/reports/[id]: Delete a report scoped to the logged-in user
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { id } = await params;

    // Check if the report exists and is owned by the user
    const [report] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, id))
      .limit(1);

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Ownership validation (return 403 Forbidden if not owned by requester)
    if (report.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Forbidden: You do not own this report" },
        { status: 403 }
      );
    }

    // Perform deletion
    await db
      .delete(reports)
      .where(eq(reports.id, id));

    return NextResponse.json({ message: "Report deleted successfully" });
  } catch (error) {
    console.error("DELETE report error:", error);
    return NextResponse.json(
      { error: "Failed to delete report" },
      { status: 500 }
    );
  }
}

import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "../app/api/reports/route";
import { getServerSession } from "next-auth";
import { generateFeasibilityReport } from "../lib/ai";
import { db } from "../lib/db";

// Mock next-auth
vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

// Mock Drizzle database client
vi.mock("../lib/db", () => ({
  db: {
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn(),
  },
}));

// Mock AI feasibility engine
vi.mock("../lib/ai", () => ({
  generateFeasibilityReport: vi.fn(),
}));

// Mock schemas
vi.mock("../db/schema", () => ({
  reports: {
    id: "id",
    userId: "user_id",
    ideaText: "idea_text",
    market: "market",
    audience: "audience",
    budget: "budget",
    feasibilityScore: "feasibility_score",
    marketDemand: "market_demand",
    competition: "competition",
    risks: "risks",
    verdict: "verdict",
  },
}));

describe("Reports API Route Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 401 Unauthorized if no active user session exists", async () => {
    // Simulate unauthenticated state (getServerSession returns null)
    vi.mocked(getServerSession).mockResolvedValue(null);

    const request = new Request("http://localhost:3000/api/reports", {
      method: "POST",
      body: JSON.stringify({
        ideaText: "A new business idea description that contains more than 20 characters.",
        market: "US Market",
        audience: "Startup founders",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
    
    const body = await response.json();
    expect(body.error).toContain("Unauthorized");
  });

  it("should return 201 Created and save evaluation on valid credentials and inputs", async () => {
    // Simulate authenticated session
    vi.mocked(getServerSession).mockResolvedValue({
      user: {
        id: "mock-user-uuid-1234",
        email: "analyst@venturelens.sys",
        name: "Test Analyst",
      },
    });

    // Mock AI return structure
    vi.mocked(generateFeasibilityReport).mockResolvedValue({
      feasibilityScore: 85,
      marketDemand: "Strong demand identified for decentralized resources.",
      competition: "Plurality of niche competitors but space remains open.",
      risks: [
        {
          risk: "High infrastructure costs",
          mitigation: "Scale resource acquisition incrementally on demand.",
        },
      ],
      verdict: "Pursue implementation. Favorable cost-to-value index.",
    });

    // Mock DB insert return value
    const mockCreatedReport = {
      id: "mock-report-uuid-5678",
      userId: "mock-user-uuid-1234",
      ideaText: "A decentralized compute resource platform for AI researchers.",
      market: "Global AI Hubs",
      audience: "Researchers and developers",
      budget: "₹5,00,000 - ₹20,00,000",
      feasibilityScore: 85,
      marketDemand: "Strong demand identified for decentralized resources.",
      competition: "Plurality of niche competitors but space remains open.",
      risks: [
        {
          risk: "High infrastructure costs",
          mitigation: "Scale resource acquisition incrementally on demand.",
        },
      ],
      verdict: "Pursue implementation. Favorable cost-to-value index.",
      createdAt: new Date(),
    };
    
    const mockReturning = vi.fn().mockResolvedValue([mockCreatedReport]);
    vi.mocked(db.insert).mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: mockReturning,
      }),
    } as any);

    const request = new Request("http://localhost:3000/api/reports", {
      method: "POST",
      body: JSON.stringify({
        ideaText: "A decentralized compute resource platform for AI researchers.",
        market: "Global AI Hubs",
        audience: "Researchers and developers",
        budget: "₹5,00,000 - ₹20,00,000",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    
    const body = await response.json();
    expect(body.id).toBe("mock-report-uuid-5678");
    expect(body.feasibilityScore).toBe(85);
    expect(generateFeasibilityReport).toHaveBeenCalledOnce();
  });
});

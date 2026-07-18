import { describe, it, expect } from "vitest";
import { signupSchema, reportFormSchema } from "../lib/validation";
import { getScoreVisualProperties } from "../lib/utils";

describe("Validation Schemas & Utilities", () => {
  
  describe("signupSchema Zod Validation", () => {
    it("should validate a correct signup payload successfully", () => {
      const validPayload = {
        email: "test@example.com",
        password: "securepassword123",
        name: "Alice Smith",
      };
      const result = signupSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it("should fail validation on invalid email formats", () => {
      const invalidPayload = {
        email: "not-an-email",
        password: "securepassword123",
      };
      const result = signupSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Invalid email");
      }
    });

    it("should fail validation on passwords shorter than 8 characters", () => {
      const shortPasswordPayload = {
        email: "test@example.com",
        password: "short",
      };
      const result = signupSchema.safeParse(shortPasswordPayload);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("at least 8 characters");
      }
    });
  });

  describe("reportFormSchema Zod Validation", () => {
    it("should validate a correct business report payload successfully", () => {
      const validPayload = {
        ideaText: "A decentralized platform for sharing compute resources among AI researchers.",
        market: "Global AI Tech Hubs",
        audience: "Startup developers and researchers",
        budget: "₹5,00,000 - ₹20,00,000",
      };
      const result = reportFormSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it("should fail validation if business description text is less than 20 characters", () => {
      const shortPayload = {
        ideaText: "Short idea text",
        market: "US Market",
        audience: "Small business owners",
      };
      const result = reportFormSchema.safeParse(shortPayload);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("must be at least 20 characters");
      }
    });
  });

  describe("getScoreVisualProperties Badge Color Logic", () => {
    it("should return warning red styling for low feasibility scores (< 40)", () => {
      const result = getScoreVisualProperties(35);
      expect(result.strokeColor).toBe("#E4574A");
      expect(result.labelText).toBe("LOW FEASIBILITY");
    });

    it("should return amber/brass styling for medium feasibility scores (40-69)", () => {
      const result = getScoreVisualProperties(55);
      expect(result.strokeColor).toBe("#C9A24B");
      expect(result.labelText).toBe("MEDIUM FEASIBILITY");
    });

    it("should return brass/accent styling for high feasibility scores (>= 70)", () => {
      const result = getScoreVisualProperties(85);
      expect(result.strokeColor).toBe("#C9A24B");
      expect(result.labelText).toBe("HIGH FEASIBILITY");
    });
  });

});

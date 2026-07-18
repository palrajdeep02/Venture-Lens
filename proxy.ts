import { withAuth } from "next-auth/middleware";
import { NextRequest } from "next/server";

const authMiddleware = withAuth({
  pages: {
    signIn: "/login",
  },
});

export default function proxy(req: NextRequest, event: any) {
  return authMiddleware(req as any, event);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/reports/:path*",
  ],
};

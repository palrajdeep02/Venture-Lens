"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster theme="dark" position="bottom-right" toastOptions={{
        style: {
          background: "#1C2E42",
          color: "#E8ECF1",
          border: "1px solid rgba(91, 122, 153, 0.3)"
        }
      }} />
    </SessionProvider>
  );
}

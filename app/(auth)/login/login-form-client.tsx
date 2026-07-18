"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validation";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Loader2 } from "lucide-react";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginFormClient() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Welcome back! Redirecting...");
        router.refresh();
        router.push("/dashboard");
      }
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-serif text-foreground">Sign In</h2>
        <p className="text-xs text-secondary font-mono uppercase tracking-wider">
          Provide operational credentials
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-xs uppercase font-mono tracking-wider text-secondary">
            Operational Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="analyst@venturelens.sys"
            className="bg-[#0C1520] border-border text-foreground font-mono focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground"
            {...register("email")}
            disabled={isLoading}
          />
          {errors.email && (
            <p className="text-xs text-destructive font-mono mt-1" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-xs uppercase font-mono tracking-wider text-secondary">
            Security Key / Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="bg-[#0C1520] border-border text-foreground font-mono focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground"
            {...register("password")}
            disabled={isLoading}
          />
          {errors.password && (
            <p className="text-xs text-destructive font-mono mt-1" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        className="w-full bg-primary hover:bg-[#B59140] text-primary-foreground font-mono text-sm tracking-widest uppercase transition-all duration-200"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            VERIFYING...
          </>
        ) : (
          "EXECUTE LOGIN"
        )}
      </Button>

      <div className="text-center pt-2">
        <p className="text-xs font-mono text-secondary">
          No registry record?{" "}
          <Link href="/signup" className="text-primary hover:underline font-semibold focus:outline-none">
            CREATE ACCOUNT
          </Link>
        </p>
      </div>
    </form>
  );
}

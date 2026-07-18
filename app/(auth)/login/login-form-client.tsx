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
        <h2 className="text-2xl font-black bg-gradient-to-r from-primary to-fuchsia-400 bg-clip-text text-transparent">Sign In</h2>
        <p className="text-xs text-muted-foreground/80 font-medium">
          Enter your analyst credentials to begin audit
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground/70">
            Analyst Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="analyst@venturelens.com"
            className="glass-input text-foreground rounded-xl placeholder-muted-foreground/30 font-mono text-xs focus-visible:ring-0"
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
          <Label htmlFor="password" className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground/70">
            Security Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="glass-input text-foreground rounded-xl placeholder-muted-foreground/30 font-mono text-xs focus-visible:ring-0"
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
        className="w-full bg-gradient-to-r from-primary via-fuchsia-500 to-secondary text-primary-foreground hover:shadow-[0_0_25px_rgba(217,70,239,0.4)] text-xs font-bold tracking-widest uppercase py-3 rounded-xl transition-all duration-300 transform active:scale-[0.98] cursor-pointer"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            VERIFYING SESSION...
          </>
        ) : (
          "EXECUTE AUDIT ACCESS"
        )}
      </Button>

      <div className="text-center pt-2">
        <p className="text-xs font-mono text-muted-foreground/70">
          No registry record?{" "}
          <Link href="/signup" className="text-primary hover:text-fuchsia-400 hover:underline font-bold transition-colors duration-250 focus:outline-none">
            CREATE ACCOUNT
          </Link>
        </p>
      </div>
    </form>
  );
}

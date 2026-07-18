"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema } from "@/lib/validation";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Loader2 } from "lucide-react";

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupFormClient() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || "Failed to create account");
      } else {
        toast.success("Registry created! Please log in with your credentials.");
        router.push("/login");
      }
    } catch (error) {
      toast.error("An error occurred during registration. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-serif text-foreground">Registry Intake</h2>
        <p className="text-xs text-secondary font-mono uppercase tracking-wider">
          Enlist new operational profile
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs uppercase font-mono tracking-wider text-secondary">
            Analyst Full Name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="Agent Franklin"
            className="bg-[#0C1520] border-border text-foreground font-mono focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground"
            {...register("name")}
            disabled={isLoading}
          />
          {errors.name && (
            <p className="text-xs text-destructive font-mono mt-1" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>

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
            System Password (min 8 chars)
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
            REGISTERING...
          </>
        ) : (
          "INITIALIZE REGISTRY"
        )}
      </Button>

      <div className="text-center pt-2">
        <p className="text-xs font-mono text-secondary">
          Already registered?{" "}
          <Link href="/login" className="text-primary hover:underline font-semibold focus:outline-none">
            SIGN IN NOW
          </Link>
        </p>
      </div>
    </form>
  );
}

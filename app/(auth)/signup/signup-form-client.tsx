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
        <h2 className="text-2xl font-black bg-gradient-to-r from-primary to-fuchsia-400 bg-clip-text text-transparent">Registry Intake</h2>
        <p className="text-xs text-muted-foreground/80 font-medium">
          Create a new analyst profile in the database
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground/70">
            Analyst Full Name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="Agent Franklin"
            className="glass-input text-foreground rounded-xl placeholder-muted-foreground/30 font-mono text-xs focus-visible:ring-0"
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
            Create Security Password (min 8 chars)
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
            REGISTERING PROFILE...
          </>
        ) : (
          "INITIALIZE AUDIT PROFILE"
        )}
      </Button>

      <div className="text-center pt-2">
        <p className="text-xs font-mono text-muted-foreground/70">
          Already registered?{" "}
          <Link href="/login" className="text-primary hover:text-fuchsia-400 hover:underline font-bold transition-colors duration-250 focus:outline-none">
            SIGN IN NOW
          </Link>
        </p>
      </div>
    </form>
  );
}

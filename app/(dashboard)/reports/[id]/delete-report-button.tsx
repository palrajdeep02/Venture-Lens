"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DeleteReportButtonProps = {
  id: string;
};

export default function DeleteReportButton({ id }: DeleteReportButtonProps) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.error || "Failed to purge report");
      } else {
        toast.success("Operational reading purged successfully");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setShowConfirm(true)}
        className="text-xs font-mono text-secondary hover:text-destructive hover:bg-destructive/10 gap-2 border border-border"
        aria-label="Delete report"
      >
        <Trash2 className="h-4 w-4" />
        PURGE DATA
      </Button>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showConfirm} onOpenChange={open => !open && setShowConfirm(false)}>
        <DialogContent className="bg-card border-border text-foreground font-mono">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg text-foreground uppercase tracking-wide">
              Confirm Data Purge
            </DialogTitle>
            <DialogDescription className="text-xs text-secondary mt-2">
              WARNING: THIS ACTION CANNOT BE UNDONE. PURGING THIS RECORD WILL PERMANENTLY ERASE THE
              FEASIBILITY DATA AND HISTORICAL READOUTS FROM SYSTEM DATABASE.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirm(false)}
              className="bg-[#0C1520] border-border hover:bg-muted font-mono text-xs"
              disabled={isDeleting}
            >
              ABORT
            </Button>
            <Button
              onClick={handleDelete}
              className="bg-destructive hover:bg-[#C93B3B] text-foreground font-mono text-xs"
              disabled={isDeleting}
            >
              {isDeleting ? "PURGING..." : "EXECUTE PURGE"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

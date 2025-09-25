import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  error?: string;
  success?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({ label, error, success, required, children, className }: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      {children}
      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      {success && !error && (
        <div className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle2 className="w-4 h-4" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}

// Enhanced Input with validation states
interface ValidatedInputProps extends React.ComponentProps<typeof Input> {
  error?: string;
  success?: string;
}

export const ValidatedInput = React.forwardRef<HTMLInputElement, ValidatedInputProps>(
  ({ error, success, className, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        className={cn(
          error && "border-destructive focus-visible:ring-destructive",
          success && !error && "border-green-500 focus-visible:ring-green-500",
          className
        )}
        {...props}
      />
    );
  }
);
ValidatedInput.displayName = "ValidatedInput";

// Enhanced Textarea with validation states
interface ValidatedTextareaProps extends React.ComponentProps<typeof Textarea> {
  error?: string;
  success?: string;
}

export const ValidatedTextarea = React.forwardRef<HTMLTextAreaElement, ValidatedTextareaProps>(
  ({ error, success, className, ...props }, ref) => {
    return (
      <Textarea
        ref={ref}
        className={cn(
          error && "border-destructive focus-visible:ring-destructive",
          success && !error && "border-green-500 focus-visible:ring-green-500",
          className
        )}
        {...props}
      />
    );
  }
);
ValidatedTextarea.displayName = "ValidatedTextarea";
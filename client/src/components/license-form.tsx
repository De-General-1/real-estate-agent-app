import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, ValidatedInput } from "@/components/form-field";
import { LoadingButton } from "@/components/loading-states";
import { FileUpload } from "@/components/file-upload";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

const licenseSchema = z.object({
  licenseNumber: z.string().min(1, "License number is required"),
  issuingAuthority: z.string().min(1, "Issuing authority is required"),
  issueDate: z.string().min(1, "Issue date is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
});

type LicenseFormData = z.infer<typeof licenseSchema>;

export interface LicenseFormProps {
  onSuccess?: () => void;
  isResubmission?: boolean;
}

export function LicenseForm({ onSuccess, isResubmission = false }: LicenseFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LicenseFormData>({
    resolver: zodResolver(licenseSchema),
  });

  const submitLicenseMutation = useMutation({
    mutationFn: async (data: LicenseFormData) => {
      console.log("Submitting license data:", data);
      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        console.log(`Adding field: ${key} = ${value}`);
        formData.append(key, value);
      });
      
      // Add file if selected
      if (selectedFile) {
        console.log("Adding file:", selectedFile.name);
        formData.append('document', selectedFile);
      }

      const response = await fetch('/api/license', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error:", errorText);
        throw new Error(errorText);
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: isResubmission ? "License resubmitted!" : "License submitted!",
        description: isResubmission ? "Your updated license is now under review." : "Your license is now under review. You'll be notified once approved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/license"] });
      reset();
      setSelectedFile(null);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Submission failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LicenseFormData) => {
    console.log("Form data:", data);
    console.log("Selected file:", selectedFile);
    
    if (!selectedFile) {
      toast({
        title: "Document required",
        description: "Please upload your license document",
        variant: "destructive",
      });
      return;
    }
    submitLicenseMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isResubmission ? "Resubmit License for Verification" : "Submit License for Verification"}</CardTitle>
        <CardDescription>
          {isResubmission ? "Update your license information and resubmit for review" : "Upload your real estate license to start listing properties"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            label="License Number"
            error={errors.licenseNumber?.message}
            required
          >
            <ValidatedInput
              {...register("licenseNumber")}
              placeholder="Enter your license number"
              error={errors.licenseNumber?.message}
            />
          </FormField>

          <FormField
            label="Issuing Authority"
            error={errors.issuingAuthority?.message}
            required
          >
            <ValidatedInput
              {...register("issuingAuthority")}
              placeholder="e.g., California Department of Real Estate"
              error={errors.issuingAuthority?.message}
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Issue Date"
              error={errors.issueDate?.message}
              required
            >
              <ValidatedInput
                {...register("issueDate")}
                type="date"
                error={errors.issueDate?.message}
              />
            </FormField>

            <FormField
              label="Expiry Date"
              error={errors.expiryDate?.message}
              required
            >
              <ValidatedInput
                {...register("expiryDate")}
                type="date"
                error={errors.expiryDate?.message}
              />
            </FormField>
          </div>

          <FormField
            label="License Document"
            error={!selectedFile ? "License document is required" : undefined}
            required
          >
            <FileUpload
              onFileSelect={setSelectedFile}
              accept=".pdf,.jpg,.jpeg,.png"
              maxSize={5}
            />
          </FormField>

          <LoadingButton
            type="submit"
            className="w-full"
            loading={submitLicenseMutation.isPending}
          >
            {isResubmission ? "Resubmit License for Review" : "Submit License for Review"}
          </LoadingButton>
        </form>
      </CardContent>
    </Card>
  );
}
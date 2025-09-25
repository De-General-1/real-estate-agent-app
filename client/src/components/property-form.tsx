import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, ValidatedInput } from "@/components/form-field";
import { LoadingButton } from "@/components/loading-states";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const propertySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  address: z.string().min(1, "Address is required"),
  price: z.string().min(1, "Price is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  bedrooms: z.string().min(1, "Bedrooms is required").regex(/^\d+$/, "Must be a number"),
  bathrooms: z.string().min(1, "Bathrooms is required").regex(/^\d+$/, "Must be a number"),
  squareFootage: z.string().optional(),
});

type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  property?: Property;
  mode?: "create" | "edit";
}

interface Property {
  id: string;
  title: string;
  description: string;
  address: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  squareFootage?: number;
}

export function PropertyForm({ onSuccess, onCancel, property, mode = "create" }: PropertyFormProps) {
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: property ? {
      title: property.title,
      description: property.description,
      address: property.address,
      price: property.price,
      bedrooms: property.bedrooms.toString(),
      bathrooms: property.bathrooms.toString(),
      squareFootage: property.squareFootage?.toString() || "",
    } : undefined,
  });

  const propertyMutation = useMutation({
    mutationFn: async (data: PropertyFormData) => {
      const propertyData = {
        ...data,
        price: data.price, // Keep as string for decimal field
        bedrooms: parseInt(data.bedrooms),
        bathrooms: parseInt(data.bathrooms),
        squareFootage: data.squareFootage ? parseInt(data.squareFootage) : null,
      };
      
      const url = mode === "edit" ? `/api/properties/${property?.id}` : "/api/properties";
      const method = mode === "edit" ? "PUT" : "POST";
      const response = await apiRequest(method, url, propertyData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: mode === "edit" ? "Property updated!" : "Property created!",
        description: mode === "edit" ? "Your property has been updated successfully." : "Your property listing has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agent/properties"] });
      reset();
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: mode === "edit" ? "Update failed" : "Creation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PropertyFormData) => {
    propertyMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "edit" ? "Edit Property" : "Add New Property"}</CardTitle>
        <CardDescription>
          {mode === "edit" ? "Update your property listing details" : "Create a new property listing for your clients"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            label="Property Title"
            error={errors.title?.message}
            required
          >
            <ValidatedInput
              {...register("title")}
              placeholder="Beautiful 3BR Family Home"
              error={errors.title?.message}
            />
          </FormField>

          <FormField
            label="Description"
            error={errors.description?.message}
            required
          >
            <textarea
              {...register("description")}
              placeholder="Describe the property features, location, and amenities..."
              className="w-full min-h-[100px] px-3 py-2 border border-input bg-background rounded-md text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              rows={4}
            />
          </FormField>

          <FormField
            label="Address"
            error={errors.address?.message}
            required
          >
            <ValidatedInput
              {...register("address")}
              placeholder="123 Main Street, City, State 12345"
              error={errors.address?.message}
            />
          </FormField>

          <FormField
            label="Price"
            error={errors.price?.message}
            required
          >
            <ValidatedInput
              {...register("price")}
              placeholder="450000"
              error={errors.price?.message}
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              label="Bedrooms"
              error={errors.bedrooms?.message}
              required
            >
              <ValidatedInput
                {...register("bedrooms")}
                placeholder="3"
                error={errors.bedrooms?.message}
              />
            </FormField>

            <FormField
              label="Bathrooms"
              error={errors.bathrooms?.message}
              required
            >
              <ValidatedInput
                {...register("bathrooms")}
                placeholder="2"
                error={errors.bathrooms?.message}
              />
            </FormField>

            <FormField
              label="Square Footage"
              error={errors.squareFootage?.message}
            >
              <ValidatedInput
                {...register("squareFootage")}
                placeholder="2000"
                error={errors.squareFootage?.message}
              />
            </FormField>
          </div>

          <div className="flex gap-3">
            <LoadingButton
              type="submit"
              className="flex-1"
              loading={propertyMutation.isPending}
            >
              {mode === "edit" ? "Update Property" : "Create Property"}
            </LoadingButton>
            {onCancel && (
              <LoadingButton
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={propertyMutation.isPending}
              >
                Cancel
              </LoadingButton>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
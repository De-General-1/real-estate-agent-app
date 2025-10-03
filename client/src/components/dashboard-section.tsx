import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface DashboardSectionProps {
  title: string;
  icon?: LucideIcon;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
  children: React.ReactNode;
  className?: string;
}

export default function DashboardSection({ 
  title, 
  icon: Icon, 
  action, 
  children, 
  className = "" 
}: DashboardSectionProps) {
  return (
    <Card className={`shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center text-xl font-semibold text-gray-900">
          {Icon && <Icon className="w-5 h-5 mr-2 text-gray-600" />}
          {title}
        </CardTitle>
        {action && (
          <Button 
            onClick={action.onClick}
            className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg"
          >
            {action.icon && <action.icon className="w-4 h-4 mr-2" />}
            {action.label}
          </Button>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        {children}
      </CardContent>
    </Card>
  );
}
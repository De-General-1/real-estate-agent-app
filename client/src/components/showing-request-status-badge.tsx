import { Badge } from "@/components/ui/badge";
import { ShowingRequestStatus } from "@/types/showing-request";
import { Clock, CheckCircle, XCircle, Calendar, Ban } from "lucide-react";

interface ShowingRequestStatusBadgeProps {
  status: ShowingRequestStatus;
  size?: "sm" | "default";
}

export function ShowingRequestStatusBadge({ status, size = "default" }: ShowingRequestStatusBadgeProps) {
  const getStatusConfig = (status: ShowingRequestStatus) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pending Review',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: Clock
        };
      case 'accepted':
        return {
          label: 'Accepted',
          className: 'bg-green-100 text-green-800 border-green-200',
          icon: CheckCircle
        };
      case 'declined':
        return {
          label: 'Declined',
          className: 'bg-red-100 text-red-800 border-red-200',
          icon: XCircle
        };
      case 'completed':
        return {
          label: 'Completed',
          className: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: Calendar
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          className: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: Ban
        };
      default:
        return {
          label: status,
          className: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: Clock
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <Badge className={`${config.className} ${size === 'sm' ? 'text-xs px-2 py-1' : ''}`}>
      <Icon className={`${size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} mr-1`} />
      {config.label}
    </Badge>
  );
}
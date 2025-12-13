interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusStyles = (status: string) => {
    const normalized = status.toUpperCase();
    
    switch (normalized) {
      case "APPROVED":
        return "bg-green-100 text-green-800 border-green-200";
      case "PENDING_ACCOUNTANT":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "PENDING_ADMIN":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "REJECTED":
      case "PAYMENT_REJECTED":
        return "bg-red-100 text-red-800 border-red-200";
      case "CANCELLED":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "NO_SHOW":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "VERIFIED":
        return "bg-green-100 text-green-800 border-green-200";
      case "NOT_VERIFIED":
        return "bg-red-100 text-red-800 border-red-200";
      case "SUSPECTED_FRAUD":
        return "bg-red-100 text-red-900 border-red-300 font-bold";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatStatus = (status: string) => {
    return status
      .replace(/_/g, " ")
      .split(" ")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyles(
        status
      )}`}
    >
      {formatStatus(status)}
    </span>
  );
}

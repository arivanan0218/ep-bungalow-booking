"use client";

interface AdminHeaderProps {
  title: string;
  description: string;
  userName?: string;
  actionButton?: {
    label: string;
    onClick: () => void;
  };
}

export default function AdminHeader({
  title,
  description,
  userName,
  actionButton,
}: AdminHeaderProps) {
  const getInitials = (name?: string) => {
    if (!name) return "AP";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex justify-between items-start mb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
        <p className="text-gray-600">{description}</p>
      </div>
      <div className="flex items-center space-x-4">
        {actionButton && (
          <button
            onClick={actionButton.onClick}
            className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition flex items-center space-x-2"
          >
            <span>+</span>
            <span>{actionButton.label}</span>
          </button>
        )}
        <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-semibold">
          {getInitials(userName)}
        </div>
      </div>
    </div>
  );
}

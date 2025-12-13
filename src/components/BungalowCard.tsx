interface BungalowCardProps {
  id: string;
  name: string;
  location: string | null;
  isActive: boolean;
  imageUrl?: string;
  onMenuClick?: () => void;
}

export default function BungalowCard({
  name,
  location,
  isActive,
  imageUrl = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop",
  onMenuClick,
}: BungalowCardProps) {
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition group">
      <div className="relative h-48 bg-gray-200">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isActive ? "bg-green-500 text-white" : "bg-red-500 text-white"
            }`}
          >
            {isActive ? "Open" : "Closed"}
          </span>
        </div>
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
          >
            <span className="text-gray-600">⋮</span>
          </button>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-3">
          <h3 className="font-bold text-sm">{name.toUpperCase()}</h3>
          <p className="text-xs opacity-90">CIRCUIT BUNGALOW</p>
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-semibold text-gray-900 mb-1">{name}</h4>
        <p className="text-sm text-gray-600 flex items-center">
          <span className="mr-1">📍</span>
          {location || "Location not specified"}
        </p>
      </div>
    </div>
  );
}

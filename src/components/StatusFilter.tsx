interface StatusFilterProps {
  value: string;
  onChange: (value: string) => void;
  options?: { value: string; label: string }[];
}

export default function StatusFilter({
  value,
  onChange,
  options = [
    { value: "all", label: "Select status" },
    { value: "open", label: "Open" },
    { value: "closed", label: "Closed" },
  ],
}: StatusFilterProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

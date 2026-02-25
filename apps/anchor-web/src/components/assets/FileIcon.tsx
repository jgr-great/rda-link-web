const COLOR_MAP: Record<string, string> = {
  pdf: "text-red-500",
  image: "text-blue-500",
  excel: "text-green-500",
};

export function FileIcon({ category }: { category: string }) {
  return (
    <svg className={`w-4 h-4 ${COLOR_MAP[category] || "text-slate-400"}`} fill="currentColor" viewBox="0 0 20 20">
      {category === "image" ? (
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
      ) : (
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
      )}
    </svg>
  );
}

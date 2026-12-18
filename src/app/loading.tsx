export default function Loading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
        <p className="text-xs font-medium text-neutral-500">Loading DigiMart...</p>
      </div>
    </div>
  );
}

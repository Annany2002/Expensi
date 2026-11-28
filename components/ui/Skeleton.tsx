export function ScreenSkeleton() {
  return (
    <div className="animate-pulse space-y-4 pt-6 motion-reduce:animate-none" aria-busy="true">
      <div className="bg-track h-3 w-24" />
      <div className="bg-track h-14 w-56" />
      <div className="bg-track h-1.5 w-full" />
      <div className="space-y-3 pt-6">
        <div className="bg-track h-10" />
        <div className="bg-track h-10" />
        <div className="bg-track h-10" />
      </div>
    </div>
  );
}

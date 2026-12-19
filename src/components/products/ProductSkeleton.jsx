/**
 * Product card skeleton for loading state.
 */
export default function ProductSkeleton() {
  return (
    <div className="bg-card border border-line rounded-xl overflow-hidden">
      <div className="aspect-[3/4] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 skeleton" />
        <div className="h-4 w-4/5 skeleton" />
        <div className="h-4 w-2/5 skeleton" />
        <div className="flex gap-2 pt-1">
          <div className="h-8 w-10 skeleton" />
          <div className="h-8 w-10 skeleton" />
          <div className="h-8 w-10 skeleton" />
        </div>
        <div className="h-11 w-full skeleton rounded-md" />
      </div>
    </div>
  );
}

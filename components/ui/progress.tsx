export function Progress({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-tripsync-forest/10">
      <div className="h-full rounded-full bg-tripsync-amber transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

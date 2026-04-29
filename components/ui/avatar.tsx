import { cn, initialsFromName } from "@/lib/utils";

export function Avatar({
  name,
  image,
  className,
}: {
  name?: string | null;
  image?: string | null;
  className?: string;
}) {
  if (image) {
    return <img alt={name || "Avatar"} className={cn("h-11 w-11 rounded-full object-cover", className)} src={image} />;
  }

  return (
    <div
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full bg-tripsync-forest text-sm font-semibold text-tripsync-ivory",
        className,
      )}
    >
      {initialsFromName(name)}
    </div>
  );
}

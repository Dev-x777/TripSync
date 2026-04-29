import { Megaphone } from "lucide-react";

export function SiteAnnouncement({
  enabled,
  message,
}: {
  enabled?: boolean;
  message?: string;
}) {
  if (!enabled || !message) {
    return null;
  }

  return (
    <div className="border-b border-tripsync-amber/20 bg-tripsync-amber/12">
      <div className="shell flex min-h-12 items-center justify-center gap-3 py-2 text-center text-sm text-tripsync-forest">
        <Megaphone className="h-4 w-4 shrink-0" />
        <p>{message}</p>
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";

export function TextilePlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-[linear-gradient(135deg,#f8ead2,#b8893a_48%,#6f1d1b)]",
        className,
      )}
    >
      <div className="absolute inset-0 opacity-35 [background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.22)_0_1px,transparent_1px_9px),repeating-linear-gradient(0deg,rgba(33,26,23,.16)_0_1px,transparent_1px_11px)]" />
      <div className="absolute bottom-0 left-0 right-0 h-10 bg-[repeating-linear-gradient(90deg,#6f1d1b_0_14px,#b8893a_14px_24px,#f8ead2_24px_30px)] opacity-90" />
    </div>
  );
}

import { cn } from "@/lib/utils";

const palettes = [
  "from-[#e3f3fd] via-white to-[#fdf5dc]",
  "from-[#e9f6fe] via-[#fffdf7] to-[#fbeec4]",
  "from-[#dff0fc] via-white to-[#fbf0cd]",
  "from-[#e8f5fe] via-[#fffdf7] to-[#f8e8b5]",
  "from-[#e3f3fd] via-[#fffdf7] to-[#f9edc6]",
  "from-[#e1f3fb] via-white to-[#fdf5dc]",
];

function hashIndex(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 997;
  }
  return hash % palettes.length;
}

export function ProductArt({
  emoji,
  name,
  imageUrl,
  className,
  emojiClassName,
}: {
  emoji: string;
  name: string;
  imageUrl?: string | null;
  className?: string;
  emojiClassName?: string;
}) {
  if (imageUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-sand", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={name} className="h-full w-full object-cover" loading="lazy" />
      </div>
    );
  }

  const palette = palettes[hashIndex(name)];

  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-gradient-to-br", palette, className)}>
      <div className="dot-grid absolute inset-0 opacity-40" />
      <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/50 blur-xl" />
      <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-forest/10 blur-2xl" />
      <div className="absolute h-[58%] w-[58%] rounded-full border border-forest/10" />
      <div className="absolute h-[76%] w-[76%] rounded-full border border-forest/[0.06]" />
      <span
        className={cn("relative select-none text-6xl drop-shadow-[0_12px_18px_rgba(10,140,224,0.25)]", emojiClassName)}
        role="img"
        aria-label={name}
      >
        {emoji}
      </span>
    </div>
  );
}

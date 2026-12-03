import { cn } from "@/lib/utils";

const palettes = [
  "from-[#e6f0e6] via-[#f8f1e3] to-[#f2e0c4]",
  "from-[#f8ead8] via-[#f7e8dd] to-[#edd6c4]",
  "from-[#e7eef3] via-[#f2f1e6] to-[#e6dcc4]",
  "from-[#efe7f1] via-[#f7efe6] to-[#e8ddc9]",
  "from-[#e9f0df] via-[#f4f2e4] to-[#efdfc6]",
  "from-[#f6e6e0] via-[#f7f0e5] to-[#efe0cb]",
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
        className={cn("relative select-none text-6xl drop-shadow-[0_12px_18px_rgba(11,59,46,0.18)]", emojiClassName)}
        role="img"
        aria-label={name}
      >
        {emoji}
      </span>
    </div>
  );
}

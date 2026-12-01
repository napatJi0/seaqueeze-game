import Image from "next/image";

/**
 * Pixel art character lineup for the Tayjai (ทายใจผู้บริหาร) lobby card cover.
 */
export function TayjaiArt() {
  const executives = [
    { name: "พี่เกรียง", src: "/images/executives/พี่เกรียง.png" },
    { name: "พี่ต๋อง", src: "/images/executives/พี่ต๋อง.png" },
    { name: "พี่โจ้", src: "/images/executives/พี่โจ้.png" },
    { name: "พี่เจน", src: "/images/executives/พี่เจน.png" },
  ];

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#1c0f33] via-[#0d0718] to-black">
      {/* Background glow & subtle arcade grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-pink/25 via-purple-900/20 to-transparent" />
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(to right, #a855f7 1px, transparent 1px), linear-gradient(to bottom, #a855f7 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* 4 Executives Lineup */}
      <div className="relative flex h-full w-full items-end justify-center gap-1.5 px-4 pb-1">
        {executives.map((exec, idx) => {
          const isCenter = idx === 1 || idx === 2;
          return (
            <div
              key={exec.name}
              className="relative h-[86%] w-1/4 max-w-[65px] transition-transform duration-300 group-hover:scale-105"
              style={{
                zIndex: isCenter ? 2 : 1,
                transform: `translateY(${isCenter ? "-4px" : "2px"})`,
              }}
            >
              <Image
                src={exec.src}
                alt={exec.name}
                fill
                priority
                className="object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.85)]"
                sizes="(max-width: 768px) 25vw, 15vw"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

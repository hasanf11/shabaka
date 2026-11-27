/** A phone showing a minimal mobile store, drawn in HTML/CSS. */
export function PhoneMockup({ className = "" }: { className?: string }) {
  const items = [
    { bg: "#e9e5de", fill: "#1c1c1c", d: "M30 15 L42 10 Q50 18 58 10 L70 15 L88 30 L78 42 L70 36 L70 90 L30 90 L30 36 L22 42 L12 30 Z", name: "Essential Tee", price: "$28" },
    { bg: "#dcd6cc", fill: "#5b5246", d: "M38 14 Q50 0 62 14 L72 16 L88 30 L80 74 L70 72 L70 92 L30 92 L30 72 L20 74 L12 30 L28 16 Z", name: "Hoodie", price: "$54" },
    { bg: "#e6e2da", fill: "#2f3a4a", d: "M30 8 L70 8 L74 92 L56 92 L50 38 L44 92 L26 92 Z", name: "Denim", price: "$62" },
    { bg: "#d9d3c8", fill: "#8a7a64", d: "M32 12 L44 8 L50 20 L56 8 L68 12 L84 24 L90 70 L78 72 L72 40 L72 92 L28 92 L28 40 L22 72 L10 70 L16 24 Z", name: "Overshirt", price: "$70" },
  ];
  return (
    <div dir="ltr" aria-hidden="true" className={`@container relative aspect-[9/19] rounded-[2.6rem] border border-brand-200/20 bg-ink-950 p-[3.5%] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.8),inset_0_0_0_1px_rgb(255_255_255/0.04)] ${className}`}>
      <div className="relative h-full overflow-hidden rounded-[2.1rem] bg-[#f4f2ee] text-[5cqw] text-[#151515]">
        <div className="absolute top-[1.2%] left-1/2 z-10 h-[3.2%] w-[32%] -translate-x-1/2 rounded-full bg-black" />
        <div className="flex items-center justify-between px-[6%] pt-[14%] pb-[3%]">
          <span className="text-[0.7em] opacity-60">Menu</span>
          <span className="text-[1.1em] font-semibold tracking-[0.3em]">SMYL</span>
          <span className="text-[0.7em] opacity-60">Bag</span>
        </div>
        <div className="mx-[6%] flex h-[24%] flex-col justify-end rounded-[0.6em] bg-[linear-gradient(135deg,#d8d1c5,#b9ae9c)] p-[0.8em]">
          <span className="text-[0.5em] tracking-[0.25em] opacity-70">NEW IN</span>
          <span className="text-[1.3em] leading-none font-semibold">New Season</span>
        </div>
        <div className="mx-[6%] mt-[5%] flex gap-[0.4em] text-[0.55em]">
          <span className="rounded-full bg-[#151515] px-[0.9em] py-[0.35em] text-white">All</span>
          <span className="rounded-full border border-black/15 px-[0.9em] py-[0.35em]">Tops</span>
          <span className="rounded-full border border-black/15 px-[0.9em] py-[0.35em]">Pants</span>
        </div>
        <div className="mx-[6%] mt-[5%] grid grid-cols-2 gap-[0.6em]">
          {items.map((item) => (
            <div key={item.name}>
              <div className="flex aspect-[4/5] items-center justify-center rounded-[0.5em]" style={{ background: item.bg }}>
                <svg viewBox="0 0 100 100" className="h-[68%] w-[68%]">
                  <path d={item.d} fill={item.fill} />
                </svg>
              </div>
              <div className="mt-[0.3em] flex justify-between text-[0.55em]">
                <span>{item.name}</span>
                <span className="opacity-60">{item.price}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-[6%] bottom-[3%] rounded-full bg-[#151515] py-[0.6em] text-center text-[0.65em] font-medium text-white">Checkout · $82</div>
      </div>
    </div>
  );
}

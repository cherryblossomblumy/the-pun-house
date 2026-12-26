// Hand-drawn style icons: thick ink line, slightly uneven, to sit beside the card art.
type P = { className?: string };
const I = ({ className = "h-6 w-6", children }: P & { children: React.ReactNode }) => (
  <svg aria-hidden="true" viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
export const Bag = (p: P) => <I {...p}><path d="M7 11.5c6-.6 12-.4 18 0l-1.3 15.3c-5 .5-10.400.6-15.500.1L7 11.500z"/><path d="M11.500 14V9.500c.3-6 8.600-6.200 9-.2V14"/></I>;
export const Truck = (p: P) => <I {...p}><path d="M3 9.200c5-.4 10-.3 15 0v12.500H12M7.500 21.700H3.200L3 9.200M18 13.500h6l5 5.300v3h-2.500M19 21.800h3"/><circle cx="9.800" cy="23" r="2.400"/><circle cx="24.400" cy="23" r="2.400"/></I>;
export const Pencil = (p: P) => <I {...p}><path d="M5 27l1.800-7L21.500 5.200c2.400-1.700 6.800 2.500 5 5L11.800 25 5 27zM18.800 8.200l5 5"/></I>;
export const Heart = (p: P) => <I {...p}><path d="M16 27C9 22 4 18 4.200 12.300 4.500 6 13 4.500 16 10.500c3.200-6.200 11.600-4.400 11.800 1.800C28 18 23 22 16 27z"/></I>;
export const Arrow = (p: P) => <I {...p}><path d="M5 16.500c7-.8 14-.6 21-.3M19.500 9.500l7 6.700-7.200 6.500"/></I>;
export const House = (p: P) => <I {...p}><path d="M4 15.500L16.300 4.500 28 15.200M7.500 13v14.200c6 .5 11.500.3 17 0V13"/><path d="M11.500 19c1.500 4.500 7.500 4.600 9 .1z"/></I>;

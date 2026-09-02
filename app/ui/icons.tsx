import type { SVGProps } from "react";

export type IconName = "arrow"|"box"|"calendar"|"check"|"chevron"|"clipboard"|"compare"|"gift"|"home"|"location"|"search"|"shield"|"spark"|"truck";

export function Icon({name,...props}:{name:IconName}&SVGProps<SVGSVGElement>){
  const paths:Record<IconName,React.ReactNode>={
    arrow:<><path d="M5 12h14"/><path d="m14 7 5 5-5 5"/></>,
    box:<><path d="m4 7 8-4 8 4-8 4-8-4Z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/></>,
    calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,check:<path d="m5 12 4 4L19 6"/>,chevron:<path d="m8 10 4 4 4-4"/>,
    clipboard:<><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 9h8M8 13h8M8 17h5"/></>,
    compare:<><path d="M7 3 3 7l4 4M3 7h14a4 4 0 0 1 4 4"/><path d="m17 21 4-4-4-4M21 17H7a4 4 0 0 1-4-4"/></>,
    gift:<><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8H7.5a2.5 2.5 0 1 1 2.1-3.86L12 8Zm0 0h4.5a2.5 2.5 0 1 0-2.1-3.86L12 8Z"/></>,
    home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    location:<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,shield:<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
    spark:<><path d="m12 3 1.2 4.2L17 9l-3.8 1.8L12 15l-1.2-4.2L7 9l3.8-1.8L12 3Z"/><path d="m5 14 .7 2.3L8 17l-2.3.7L5 20l-.7-2.3L2 17l2.3-.7L5 14Z"/></>,
    truck:<><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}

export function Logo(){return <span className="brand" aria-label="NESTA"><svg className="brand-mark" viewBox="0 0 54 46" fill="none" aria-hidden="true"><path d="M4 23 26 4l22 19M11 19v13c0 5 4 9 9 9h12c4.4 0 8-3.6 8-8M17 28c2.8-4.8 6.1-4.8 9.8 0 3.6 4.8 7.2 4.8 10.7 0" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/><circle cx="42" cy="29" r="7" fill="white" stroke="currentColor" strokeWidth="2"/><path d="m39 29 2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg><span>NESTA</span></span>}

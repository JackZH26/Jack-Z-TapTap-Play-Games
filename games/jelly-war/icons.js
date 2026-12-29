const slotSvg = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`

export const slotArt = {
  A: slotSvg(
    '<g transform="rotate(-18 24 24)" stroke="#4d856e" stroke-width="1.6"><path d="M12 25c-7 3-7 13 0 15 6 2 12-5 11-10-1-5-5-7-11-5Z" fill="#95c79e"/><ellipse cx="12" cy="17" rx="4" ry="5" fill="#b1dfae"/><path d="M33 15c-7 3-7 13 0 15 6 2 12-5 11-10-1-5-5-7-11-5Z" fill="#7caf86"/><ellipse cx="33" cy="7" rx="4" ry="5" fill="#b1dfae"/></g>',
  ),
  C: slotSvg(
    '<ellipse cx="24" cy="35" rx="18" ry="7" fill="#c49443"/><ellipse cx="24" cy="31" rx="18" ry="7" fill="#ebc875" stroke="#ad803f" stroke-width="1.5"/><circle cx="24" cy="20" r="16" fill="#efca6b" stroke="#b68c41" stroke-width="1.8"/><circle cx="24" cy="20" r="12" fill="#ffe39b" stroke="#d8ad52"/><path d="m24 11 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L15 18l6-1Z" fill="#c89443"/>',
  ),
  U: slotSvg(
    '<path d="M9 8c10-4 18-2 29 2v31c-11-4-18-5-29-1Z" fill="#a9c8d6" stroke="#64879a" stroke-width="1.8"/><path d="M9 35c10-3 18-2 29 2v4c-11-4-18-5-29-1Z" fill="#f7efcf" stroke="#64879a"/><path d="M15 8v27" stroke="#d4e5e8" stroke-width="2"/><path d="m26 14 2 4 5 1-3.5 3.5 1 5-4.5-2-4 2 .7-5L19 19l4.8-1Z" fill="#fff0b6" stroke="#7a9fab"/>',
  ),
  E: slotSvg(
    '<path d="M24 5C16 5 7 22 7 31c0 9 7 13 17 13s17-4 17-13C41 22 32 5 24 5Z" fill="#f7d3b6" stroke="#b18e77" stroke-width="1.7"/><ellipse cx="18" cy="20" rx="4" ry="5" fill="#d8a8b3"/><ellipse cx="31" cy="29" rx="4" ry="5" fill="#ddaeb6"/><ellipse cx="17" cy="36" rx="3" ry="3.5" fill="#e3b0b7"/><path d="M23 7c-6-2-6-7-5-7 6 0 10 4 8 7" fill="#a8c599" stroke="#78956c"/><path d="M26 6c2-6 8-6 10-5-1 6-5 8-10 5Z" fill="#c3d69f" stroke="#78956c"/>',
  ),
  H: slotSvg(
    '<path d="M24 40C11 31 4 25 6 16c2-12 15-12 18-3 5-9 18-8 19 3 1 9-6 16-19 24Z" fill="#e8a2aa" stroke="#b97683" stroke-width="1.7"/><path d="M12 17c1-5 6-6 8-3" fill="none" stroke="#ffe0dc" stroke-width="3" stroke-linecap="round"/>',
  ),
  S: slotSvg(
    '<path d="M24 3 42 10v14c0 11-10 17-18 21C16 41 6 35 6 24V10Z" fill="#b0cdda" stroke="#7292a5" stroke-width="1.7"/><path d="M24 8 36 13v11c0 8-7 13-12 16V8Z" fill="#d5e5e8"/><path d="M24 31c-9-6-12-11-8-14 3-3 7-1 8 2 2-4 6-5 9-2 4 4-1 9-9 14Z" fill="#fff2c7" stroke="#9bb7bd"/>',
  ),
}

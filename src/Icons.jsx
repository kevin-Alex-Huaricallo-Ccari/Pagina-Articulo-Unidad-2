import React from 'react';

const shapes = {
  market: <><path d="M3 4v16h18"/><path d="m5 14 4-4 3 2 7-8"/></>,
  book: <><path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z"/><path d="M12 6v14"/></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></>,
  document: <><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v6h5M8 13h8m-8 4h6"/></>,
  compare: <><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="currentColor"/><circle cx="15" cy="17" r="2.5" fill="currentColor"/></>,
  bars: <><path d="M4 20h16M6 16V9m6 7V4m6 12v-5"/></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="m5 5 14 14m0-14L5 19"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
};
export function Icon({name, size=20}) {return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>}
export function Mark(){return <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38"><rect width="40" height="40" rx="10" fill="#103d39"/><path d="M8 26 17 16 22 21 32 10M8 32 17 22 22 27 32 16" fill="none" stroke="#c8e5bb" strokeWidth="2.7" strokeLinejoin="round"/></svg>}


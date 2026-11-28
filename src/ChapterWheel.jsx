import React from 'react';

const motifs = {
  resumen: <><rect x="8" y="4" width="19" height="23" rx="2"/><path d="M12 10h11m-11 5h11m-11 5h7"/></>,
  introduccion: <><path d="M3 7q7-2 13 2 6-4 13-2v17q-7-2-13 2-6-4-13-2z"/><path d="M16 9v17M7 11l5 1m8 0 5-1"/></>,
  antecedentes: <><path d="M7 7h18v20H7zM4 10v18a2 2 0 0 0 2 2"/><path d="M11 11h10m-10 4h7m-7 4h10"/></>,
  metodologia: <><path d="M7 4h9m-7 0v8L3 24q-1 3 2 3h12q3 0 2-3l-6-12V4"/><path d="m7 19 7 0"/><circle cx="23" cy="13" r="5"/><path d="m26 17 4 5"/></>,
  resultados: <><path d="M4 5v22h25M9 23v-5m6 5V14m6 9V11m6 12V7"/><path d="m7 13 7-4 5 1 8-7"/></>,
  discusion: <><path d="M4 6h19v12H12l-6 5v-5H4z"/><path d="M15 22h7l5 4v-4h2V12h-3M8 10h10m-10 4h7"/></>,
  conclusiones: <><path d="M6 3h14l5 5v5M6 3v24h11M19 3v6h6M10 13h9m-9 5h4"/><circle cx="23" cy="22" r="7"/><path d="m19.5 22 2.5 2 4.2-4.3"/></>,
  anexos: <><path d="M3 8h9l3 3h14v15H3z"/><path d="M7 8V5h12l3 3m-14 8h14m-14 4h9"/></>
};

export function ChapterWheel({sections, index, angle, wheelLinks}){
  return <div className="orbit-anchor"><div className="orbit-window"><div className="orbit-disk">
    <div className="orbit-ring" aria-hidden="true"/>
    <div className="orbit-hub" aria-hidden="true"><svg viewBox="0 0 56 56"><path d="M10 40 22 28l10 5 14-22" fill="none" stroke="currentColor" strokeWidth="3"/>{[[10,40],[22,28],[32,33],[46,11]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.8" fill={i===3?'#2b8c78':'currentColor'}/>)}</svg></div>
    <nav aria-label="Capítulos del estudio" className="orbit-rotor" style={{'--spin':angle+'deg'}}>
      {sections.map((item,i)=>{
        const theta=360*i/sections.length;
        const coordinates={left:(50+37*Math.cos(theta*Math.PI/180))+'%',top:(50+37*Math.sin(theta*Math.PI/180))+'%','--counter':-angle+'deg'};
        return <div className="orbit-point" key={item.slug} style={coordinates}><div className="orbit-upright"><a
          href={'#/estudio/'+item.slug} ref={element=>{wheelLinks.current[i]=element}} tabIndex={index<0||index===i?0:-1} aria-current={index===i?'page':undefined}
          className="orbit-card">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{motifs[item.slug]}</svg>
          <span>{item.label}</span>
        </a></div></div>
      })}
    </nav>
  </div></div></div>;
}


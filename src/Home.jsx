import React, {useMemo, useState} from 'react';
import data from './data.json';
import {Icon} from './Icons';
import {articlePage, dailyFile, fileUrl, tables} from './evidence';

const PEN = new Intl.NumberFormat('es-PE',{minimumFractionDigits:4,maximumFractionDigits:4});
const formatPrice = n=>PEN.format(n).replace('.',',');
const localDate = iso => iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4);
const periods = [['2015','Todo'],['2020','2020–25'],['2025','2025']];
function SpotChart(){
  const [since,setSince]=useState('2015');
  const [selected,setSelected]=useState(null);
  const rows=useMemo(()=>data.daily.filter(row=>row.fecha.slice(0,4)>=since),[since]);
  const first=rows[0],last=rows[rows.length-1];
  const high=rows.reduce((a,b)=>a.tc_spot>b.tc_spot?a:b);
  const low=rows.reduce((a,b)=>a.tc_spot<b.tc_spot?a:b);
  const W=520,H=219,L=36,R=8,T=15,B=31;
  const min=Math.floor((low.tc_spot-.04)*5)/5;
  const max=Math.ceil((high.tc_spot+.04)*5)/5;
  const x=i=>L+i/(rows.length-1)*(W-L-R);
  const y=n=>T+(max-n)/(max-min)*(H-T-B);
  const line=useMemo(()=>rows.map((r,i)=>(i?'L':'M')+x(i).toFixed(2)+','+y(r.tc_spot).toFixed(2)).join(' '),[rows]);
  const tickIndices=Array.from({length:since==='2025'?5:4},(_,i)=>Math.round(i*(rows.length-1)/(since==='2025'?4:3)));
  const current=selected===null?null:rows[selected];
  const pos=current?selected:rows.indexOf(high);
  const active=rows[pos];
  const mx=x(pos),my=y(active.tc_spot);
  const labelX=Math.max(L+39,Math.min(W-R-40,mx));
  return <figure className="spot-panel" aria-labelledby="spot-heading">
    <div className="spot-meta"><span className="spot-category"><i/> Mercado interbancario</span><span className="spot-unit">PEN / USD</span></div>
    <div className="spot-title"><h2 id="spot-heading">El dólar en el Perú</h2><p>Tipo de cambio de venta · S/ por dólar</p></div>
    <svg className="hero-plot" viewBox={'0 0 '+W+' '+H} role="slider" aria-label="Consultar cotización diaria con las flechas del teclado" aria-valuemin={1} aria-valuemax={rows.length} aria-valuenow={pos+1} aria-valuetext={localDate(active.fecha)+' · S/ '+formatPrice(active.tc_spot)} tabIndex={0}
      onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setSelected(e.key==='Home'?0:e.key==='End'?rows.length-1:Math.max(0,Math.min(rows.length-1,pos+(e.key==='ArrowRight'?1:-1))))}}}
      onPointerMove={e=>{const box=e.currentTarget.getBoundingClientRect(); const fraction=((e.clientX-box.left)*W/box.width-L)/(W-L-R);setSelected(Math.round(Math.max(0,Math.min(1,fraction))*(rows.length-1)))}}
      onPointerLeave={()=>setSelected(null)} onBlur={()=>setSelected(null)}>
      <defs><linearGradient id="spot-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#ade6b2" stopOpacity=".37"/><stop offset="100%" stopColor="#ade6b2" stopOpacity=".015"/></linearGradient></defs>
      {[0,1,2,3,4].map(i=>{const val=min+(max-min)*i/4;return <g key={i}><line x1={L} x2={W-R} y1={y(val)} y2={y(val)} stroke="#64847b" strokeOpacity=".42" strokeDasharray="2 5"/><text x={0} y={y(val)+4}>{val.toFixed(2).replace('.',',')}</text></g>})}
      <path d={line+' L'+x(rows.length-1)+','+(H-B)+' L'+L+','+(H-B)+' Z'} fill="url(#spot-area)"/>
      <path d={line} fill="none" stroke="#c4f4bc" strokeWidth="1.8" strokeLinejoin="round"/>
      {tickIndices.map((i,j)=><text key={j} x={x(i)} y={H-5} textAnchor={j===0?'start':j===tickIndices.length-1?'end':'middle'}>{since==='2025'?['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][Number(rows[i].fecha.slice(5,7))-1]:rows[i].fecha.slice(0,4)}</text>)}
      <line x1={mx} x2={mx} y1={my} y2={H-B} stroke="#dcac84" strokeDasharray="3 5" opacity=".64"/>
      <circle cx={mx} cy={my} r="5" fill="#e4a77e" stroke="#103d39" strokeWidth="2"/>
      <g transform={'translate('+labelX+','+(my<43?my+24:my-14)+')'}><rect x="-39" y="-13" rx="4" width="78" height="20" fill="#d9eaca"/><text className="chart-callout" textAnchor="middle" y="1">S/ {formatPrice(active.tc_spot)}</text></g>
    </svg>
    <div className="spot-foot"><div aria-live="off">{current?localDate(current.fecha):'Máximo del período'}<br/><strong>{current?'S/ '+formatPrice(current.tc_spot):localDate(high.fecha)}</strong></div><div className="period-tabs" aria-label="Período del gráfico">{periods.map(([v,t])=><button key={v} aria-pressed={since===v} onClick={()=>{setSince(v);setSelected(null)}}>{t}</button>)}</div></div>
    <figcaption>BCRPData · {localDate(first.fecha)} – {localDate(last.fecha)} · <a href={fileUrl(dailyFile)} download>Matriz diaria (CSV)</a></figcaption>
  </figure>;
}

const paths=[['contratos','compare','Comparar contratos','Elige una operación y compara cuánto habría pagado la importadora en soles.'],['resultados','bars','Examinar los resultados','Descubre cómo cambia la variabilidad del pago al cubrir distintas partes de la factura.'],['estudio','book','Leer la investigación','Consulta el método, los antecedentes, las conclusiones y el artículo completo.']];
export function Home(){return <div className="front">
  <section className="wrap home-lead"><div className="lead-text"><div className="eyebrow"><span/> Finanzas internacionales</div><h1>Cobertura<br/><em>cambiaria</em></h1><p className="lead-desc">¿Cuánto habría reducido un forward a treinta días la variación del pago en soles de una factura en dólares?</p><div className="hero-actions"><a className="home-btn primary-btn" href="#/contratos"><Icon name="compare" size={18}/>Explorar contratos</a><a className="home-btn outline-btn" href="#/estudio"><Icon name="book" size={18}/>Leer el estudio</a></div><p className="lead-by">Huaricallo Ccari Kevin Alex <span>·</span> UNCP</p></div><SpotChart/></section>
  <section className="metrics-band" aria-label="El estudio en cifras"><div className="wrap metrics">{[
    ['2015–2025','Período del estudio'],[data.daily.length.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' '),'Cotizaciones diarias'],[data.ops.length,'Contratos teóricos'],[(data.he.HE_teorica*100).toFixed(2).replace('.',',')+' %','Reducción de la varianza del cambio en el pago con cobertura íntegra']
  ].map(([n,label])=><div className="home-metric" key={label}><strong>{n}</strong><span>{label}</span></div>)}</div></section>
  <section className="wrap home-routes"><div className="section-intro"><div className="eyebrow"><span/> La investigación</div><h2>Explora el estudio</h2></div><div className="route-grid">{paths.map(([slug,icon,title,desc])=><a className="route-card" href={'#/'+slug} key={slug}><span className="route-icon"><Icon name={icon} size={23}/></span><h3>{title}</h3><p>{desc}</p></a>)}</div>
  <p className="sample-note">El estudio compara el cambio en el pago de una factura de USD 1 frente a su presupuesto inicial, con y sin forward a 30 días. <a href={articlePage(2)} target="_blank" rel="noreferrer">Resumen del artículo</a> · <a href="#/resultados/tabla-3">Tabla 3</a> · <a href={articlePage(tables[3].page)} target="_blank" rel="noreferrer">Página 19 del PDF</a></p></section>
</div>}

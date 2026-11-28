import React from 'react';
import article from './article.json';
import {ChapterWheel} from './ChapterWheel';
import {Formula} from './Formula';
import {articlePage, contractFile, dailyFile, figures, fileUrl, monthlyFile, tables} from './evidence';
import './wheel.css';
import './study.css';

const fileGroups = [
  {label: 'Artículo y presentación', items: [
    ['articulo.pdf', 'Artículo completo', '32 páginas · 25 de noviembre de 2026'],
    ['DIAPOSITIVAS.pdf', 'Diapositivas del estudio', 'Presentación de la investigación en 10 diapositivas.'],
  ]},
  {label: 'Datos crudos', page: 29, annex: 'A', items: [
    ['bcrp_respuesta_original.json', 'Spot y tasas interbancarias', 'Respuesta original de la API diaria del BCRP, incluida la premuestra.'],
    ['bcrp_saldos_pagina_original.html', 'Saldos de forwards con el público', 'Tabla mensual original del BCRP con compras, ventas y posición neta.'],
  ]},
  {label: 'Datos procesados', page: 30, annex: 'B', items: [
    [dailyFile, 'Matriz diaria', '2 742 fechas con spot, tasas e indicadores. Respalda la tabla 2 y las figuras 1 a 3.'],
    [monthlyFile, 'Saldos mensuales', '132 meses de compras, ventas y posición neta. Respalda la figura 4.'],
    ['calidad.json', 'Control de calidad', 'Parámetros de la muestra, valores ausentes y duplicados.'],
    ['DICCIONARIO_VARIABLES.md', 'Diccionario de variables', 'Definiciones, unidades y procedencia de los campos.'],
  ]},
  {label: 'Resultados', page: 31, annex: 'C', items: [
    [contractFile, 'Contratos del escenario teórico', 'Los 127 pares de pagos utilizados en las tablas 3, 4 y 5.'],
    ['estadisticas_descriptivas.csv', 'Estadísticas descriptivas', 'Medias, dispersión y extremos de la tabla 1 y del anexo D.'],
    ['efectividad_teorica.json', 'Efectividad de la cobertura íntegra', 'Reducción de la varianza, número de operaciones y supuestos.'],
    ['modelo_exploratorio.json', 'Prima y diferencial de tasas', 'Pendiente e intercepto comentados en la página 20.'],
    ['reporte_graficos.pdf', 'Informe gráfico original', 'Las cuatro figuras de mercado y la tabla descriptiva del anexo D.'],
  ]},
];
const primary = [
  ['Series diarias', 'Spot y tasas interbancarias', 'PD04638PD, PD04692MD, PD04693MD', 'https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PD04638PD-PD04692MD-PD04693MD/json/2014-10-01/2025-12-31/esp'],
  ['Series mensuales', 'Posición en forwards con el público', 'PN09544TM, PN09547TM, PN09550TM', 'https://estadisticas.bcrp.gob.pe/estadisticas/series/mensuales/resultados/PN09544TM-PN09547TM-PN09550TM/html/2014-01/2025-12']
];
const destinations = {
  introduccion: ['Explorar una operación', '#/contratos'],
  antecedentes: ['Consultar la bibliografía', '#/fuentes'],
  metodologia: ['Ver las series de mercado', '#/mercado'],
  resultados: ['Explorar las cinco tablas', '#/resultados'],
  conclusiones: ['Comparar estrategias', '#/resultados'],
  anexos: ['Abrir fuentes y descargas', '#/fuentes']
};
function ResourceIcon({download = false}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    {download ? <><path d="M12 3v12m-4-4 4 4 4-4"/><path d="M5 16v4h14v-4"/></> : <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/></>}
  </svg>;
}
const route = node => '#/estudio/' + node.slug;

const figureRoutes = Object.entries(figures).map(([key, figure]) => [figure.number, '#/mercado/' + key]);
const referenceLinks = Object.fromEntries([
  ...Object.keys(tables).map(n => ['Tabla ' + n, '#/resultados/tabla-' + n]),
  ...figureRoutes.map(([n, href]) => ['Figura ' + n, href]),
  ['Tabla D1', articlePage(32)],
]);
function ReferenceText({text}) {
  return text.split(/(Tabla D1|Tabla [1-5]\b|Figura [1-4]\b)/g).map((part, index) => {
    const href = referenceLinks[part];
    if (!href) return part;
    return <a key={index} href={href} target={href.startsWith('#') ? undefined : '_blank'} rel="noreferrer">{part}</a>;
  });
}

function ChapterContent({section}) {
  return section.blocks.map(([type, value, extra], index) => {
    if (type === 'h') return <h3 key={index}>{value}</h3>;
    if (type === 'f') return <Formula key={index} name={extra}/>;
    if (type === 'table') return <p key={index} className="study-table-link"><a href={'#/resultados/tabla-'+value}>Tabla {value} · {tables[value].title}</a></p>;
    if (type === 'hash') return <div className="study-checksum" key={index}><strong>{value}</strong><code>{extra}</code></div>;
    if (type === 'dictionary') return <dl className="study-dictionary" key={index}>{article.dictionary.map(([field,def])=><div key={field}><dt><code>{field}</code></dt><dd>{def}</dd></div>)}</dl>;
    const english = section.slug === 'resumen' && index >= 4;
    return <p key={index} lang={english ? 'en' : undefined}><ReferenceText text={value}/></p>;
  });
}

function OriginalPages({section}) {
  const [expanded, setExpanded] = React.useState(false);
  const firstPage = parseInt(section.pages, 10);
  const url = articlePage(firstPage);
  return <details className="orbit-original" onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>Consultar estas páginas en el artículo original</summary>
    {expanded && <div><a href={url} target="_blank" rel="noreferrer">Abrir el PDF en la página {firstPage}</a>
      <object data={url} type="application/pdf" aria-label={'Artículo original · ' + section.label}>
        <p>Abre el enlace para leer el artículo en tu visor de PDF.</p>
      </object></div>}
  </details>;
}

export function Study({chapter}) {
  const sections=article.sections;
  const idx=sections.findIndex(item=>item.slug===chapter);
  const reading=idx>=0;
  const [angle,setAngle]=React.useState(()=>reading?-360*idx/sections.length:0);
  const wheelLinks=React.useRef([]);
  const title=React.useRef(null);
  const previous=React.useRef(idx);
  React.useLayoutEffect(()=>{
    const target=idx<0?0:-360*idx/sections.length;
    setAngle(last=>last+(((target-last+180)%360+360)%360)-180);
    if(previous.current!==idx){
      if(idx>=0) title.current?.focus({preventScroll:true});
      else wheelLinks.current[previous.current]?.focus({preventScroll:true});
    }
    previous.current=idx;
  },[idx,sections.length]);
  const section=sections[idx];
  const related=section&&destinations[section.slug];
  const neighbor=step=>route(sections[(idx+step+sections.length)%sections.length]);
  return <section className={'study-orbit '+(reading?'is-reading':'is-overview')}>
    <div className="orbit-topbar"><a href={reading?'#/estudio':'#/inicio'}><span aria-hidden="true">‹</span> {reading?'Todas las partes':'Volver al inicio'}</a><a href="#/fuentes">Referencias y descargas</a></div>
    <div className="orbit-stage">
      <ChapterWheel sections={sections} index={idx} angle={angle} wheelLinks={wheelLinks}/>
      {reading ? <>
        <nav className="orbit-controls" aria-label="Navegación de la rueda">
          <a href={neighbor(-1)} aria-label="Capítulo anterior" title="Capítulo anterior">‹</a>
          <a href="#/estudio" aria-label="Volver a la rueda" title="Volver a la rueda">⟲</a>
          <a href={neighbor(1)} aria-label="Capítulo siguiente" title="Capítulo siguiente">›</a>
        </nav>
        <article className="study-paper orbit-paper" key={section.slug}>
          <header className="study-paper-heading"><span className="research-label">Artículo académico · {/[-–]/.test(section.pages)?'Págs.':'Pág.'} {section.pages}</span>
          <h1 tabIndex={-1} ref={title}>{section.label}</h1><h2>{section.title}</h2><p>{section.lead}</p></header>
          <div className="study-prose"><ChapterContent section={section}/></div>
          <OriginalPages section={section}/>
          {related&&<a className="study-related" href={related[1]}>{related[0]}</a>}
          <nav className="study-prevnext" aria-label="Cambiar capítulo">
            {idx>0&&<a href={neighbor(-1)}><span>Anterior</span>{sections[idx-1].label}</a>}
            <a href={idx<sections.length-1?neighbor(1):'#/fuentes'}><span>Siguiente</span>{idx<sections.length-1?sections[idx+1].label:'Referencias y descargas'}</a>
          </nav>
        </article>
      </>:<header className="orbit-intro"><h1>Partes de la investigación</h1><p>Selecciona una tarjeta para leer el capítulo.</p></header>}
    </div>
  </section>;
}

export function Sources() {
  return <div className="research-reader">
    <header className="research-heading"><div><span className="research-label">Documentación del estudio</span><h1>Fuentes y descargas</h1>
      <p>Consulta el artículo, reproduce los resultados con sus archivos y revisa la procedencia de cada serie.</p></div></header>
    <div className="source-layout">
      <section className="source-downloads"><h2>Archivos de la investigación</h2>
        {fileGroups.map(group=><section className="source-group" key={group.label}>
          <header><h3>{group.label}</h3>{group.page && <a href={articlePage(group.page)} target="_blank" rel="noreferrer">Anexo {group.annex}</a>}{group.annex==='C' && <a href={articlePage(32)} target="_blank" rel="noreferrer">Anexo D</a>}</header>
          <div className="source-file-list">{group.items.map(([name,label,desc])=><a href={fileUrl(name)} download key={name}>
            <span className="source-file-icon"><ResourceIcon/></span><span className="source-file-text"><strong>{label}</strong><small>{desc}</small><code>{name}</code></span><span className="source-type">{name.split('.').pop().toUpperCase()}</span><span className="source-save"><ResourceIcon download/></span>
          </a>)}</div>
        </section>)}
      </section>
      <aside className="source-datasets"><span className="research-label">Fuente primaria</span><h2>Banco Central de Reserva del Perú</h2><p>BCRPData: Series estadísticas [conjunto de datos, s. f.]. Consultado el 22 de noviembre de 2026. El análisis abarca hasta el 31 de diciembre de 2025.</p>
        {primary.map(([label,desc,codes,url])=><div key={label}><a href={url} target="_blank" rel="noreferrer">{label}</a><p>{desc}</p><small>{codes}</small></div>)}
        <a href="#/estudio/anexos" className="source-verification">Ver procedencia y huellas SHA-256</a>
      </aside>
    </div>
    <section className="source-bibliography"><h2>Referencias del artículo</h2>
      <details><summary>Consultar las 20 referencias científicas</summary><ol>{article.references.map(ref=><li key={ref.doi}>{ref.text} <a href={ref.doi} target="_blank" rel="noreferrer">{ref.doi}</a></li>)}</ol></details>
    </section>
  </div>;
}


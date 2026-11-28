import React, { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import data from './data.json';
import {articlePage, featuredContracts, figures, fileUrl, tables} from './evidence';
import './market.css';

const TEAL = 'var(--mint, #087d6d)';
const ORANGE = 'var(--warm, #b25d34)';
const levels = [0, 0.25, 0.5, 0.75, 1];
const series = {
  cambio: {
    tab: 'Tipo de cambio', title: 'Tipo de cambio y forward teórico',
    unit: 'S/ por USD', fields: [['tc_spot', 'Spot de venta'], ['tc_forward_teorico', 'Forward a 30 días']],
    digits: 4, note: 'El spot es el precio de venta interbancario del dólar. El forward se estima con las tasas del mismo día. Las interrupciones en su línea corresponden a fechas con tasas incompletas.',
    source: 'BCRPData · PD04638PD, PD04692MD y PD04693MD.',
  },
  tasas: {
    tab: 'Tasas de interés', title: 'Tasas interbancarias en soles y dólares',
    unit: '% anual', fields: [['tasa_mn', 'Soles'], ['tasa_me', 'Dólares']], digits: 2,
    note: 'Las tasas en soles y dólares se utilizan para aproximar el precio a 30 días. Un cero representa una tasa registrada. Una celda vacía indica que falta la observación.',
    source: 'BCRPData · PD04692MD y PD04693MD.',
  },
  volatilidad: {
    tab: 'Volatilidad', title: 'Volatilidad móvil del dólar',
    unit: '% anualizado', fields: [['volatilidad_spot', 'Volatilidad']], digits: 2,
    note: 'Cada fecha resume la dispersión de los últimos 21 retornos logarítmicos del spot. La desviación estándar muestral se anualizó con 252 sesiones.',
    source: 'Cálculo del estudio con BCRPData · PD04638PD.',
  },
  saldo: {
    tab: 'Saldo de forwards', title: 'Saldo neto mensual de forwards',
    unit: 'Millones de USD', fields: [['posicion_neta_forwards', 'Saldo neto']], digits: 0,
    note: 'Cada punto corresponde a un mes. Los saldos conservan el signo oficial y describen la posición agregada con el público. La efectividad se calcula por contrato.',
    source: 'BCRPData · PN09550TM, saldo neto con el público.',
  },
};

const formatters = new Map();
function fmt(n, digits = 2) {
  if (n == null || !Number.isFinite(Number(n))) return '—';
  if (!formatters.has(digits)) {
    formatters.set(digits, new Intl.NumberFormat('es-ES', { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: true }));
  }
  return formatters.get(digits).format(n);
}
function dateLabel(iso, monthly = false) {
  const [year, month, day] = String(iso).split('-');
  return monthly ? month + '/' + year : day + '/' + month + '/' + year;
}
function mean(a) { return a.reduce((sum, n) => sum + n, 0) / a.length; }
function variance(a) {
  const m = mean(a);
  return a.reduce((sum, n) => sum + (n - m) ** 2, 0) / (a.length - 1);
}
function Table({ number, title, heads, rows, note }) {
  const evidence = tables[number];
  return <div className="cc-table-box" id={number ? 'tabla-' + number : undefined} tabIndex={number ? -1 : undefined}><div className="cc-table-scroll" tabIndex="0" role="region" aria-label={title}>
    <table className="cc-table"><caption>{number && <span className="cc-kicker">Tabla {number}</span>}{title}</caption><thead><tr>{heads.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0
      ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody></table>
  </div>{note && <p className="cc-note">{note}</p>}
    {evidence && <p className="evidence-links"><a href={articlePage(evidence.page)} target="_blank" rel="noreferrer">Original · pág. {evidence.page}</a><span> · </span><a href={fileUrl(evidence.file)} download>{evidence.file}</a></p>}
  </div>;
}
function ChartDetail({active, payload, label, monthly, conf}) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return <div className="cc-tooltip"><strong>{dateLabel(row[monthly ? 'periodo_referencia' : 'fecha'] || label, monthly)}</strong>
    {conf.fields.map(([key, name]) => <div key={key}>{name} <b>{fmt(row[key], conf.digits)}</b></div>)}
    <small>{conf.unit}</small></div>;
}

export function Market({selectedMetric}) {
  const metric = Object.hasOwn(series, selectedMetric) ? selectedMetric : 'cambio';
  const [year, setYear] = useState('');
  const [page, setPage] = useState(0);
  useEffect(() => {setPage(0);}, [metric]);
  const conf = series[metric];
  const figure = figures[metric];
  const monthly = metric === 'saldo';
  const dateKey = monthly ? 'periodo_referencia' : 'fecha';
  const rows = useMemo(() => (monthly ? data.monthly : data.daily).filter(row => !year || row[dateKey].startsWith(year)), [monthly, year, dateKey]);
  const points = useMemo(() => rows.map(row => ({...row, timestamp: Date.parse(row[dateKey] + 'T00:00:00Z')})), [rows, dateKey]);
  const ticks = useMemo(() => {
    const result = [];
    let previousGroup;
    for (const row of points) {
      const date = row[dateKey];
      const group = year ? Math.floor((Number(date.slice(5, 7)) - 1) / 3) : Math.floor((Number(date.slice(0, 4)) - 2015) / 2);
      if (previousGroup !== group) result.push(row.timestamp);
      previousGroup = group;
    }
    return result;
  }, [points, year, dateKey]);
  const pageSize = 12;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const years = Array.from({ length: 11 }, (_, i) => String(2015 + i));
  return <div className="cc-page">
    <header className="cc-heading"><p className="cc-kicker">Series del BCRP · 2015–2025</p><h1>Mercado cambiario</h1>
      <p>Explora el precio del dólar y las series que dan contexto a los contratos de cobertura.</p></header>
    <div className="cc-filters"><div className="cc-tabs" aria-label="Serie de mercado" role="group">{Object.entries(series).map(([id, cfg]) =>
      <button key={id} type="button" aria-pressed={id === metric} onClick={() => {location.hash = '/mercado/' + id;}}>{cfg.tab}</button>)}</div>
      <label className="cc-year">Período <select value={year} onChange={e => {setYear(e.target.value);setPage(0);}}>
        <option value="">2015–2025</option>{years.map(y => <option key={y}>{y}</option>)}</select></label></div>
    <section className="cc-panel"><div className="cc-panel-head"><div><p className="cc-kicker">{monthly ? 'Serie mensual' : 'Serie diaria'}</p>
      <h2>{conf.title}</h2><p className="cc-unit">{conf.unit}</p></div><span className="cc-count">{fmt(rows.length, 0)} {monthly ? 'meses' : 'fechas'}</span></div>
      <div className="cc-legend">{conf.fields.map(([, label], i) => <span key={label}><i className={i ? 'cc-mark alt' : 'cc-mark'} />{label}</span>)}</div>
      <div className="cc-plot" role="group" aria-label={conf.title + '. Tabla de datos disponible a continuación.'}>
        <ResponsiveContainer width="100%" height="100%"><LineChart data={points} margin={{top:12, right:18, bottom:4, left:0}}>
          <CartesianGrid vertical={false} stroke="#dce6e2" strokeDasharray="3 4"/>
          <XAxis dataKey="timestamp" type="number" scale="time" domain={['dataMin','dataMax']} ticks={ticks} tickLine={false} axisLine={false}
            tick={{fontSize:12,fill:'#47615d'}} minTickGap={16} tickFormatter={t => new Intl.DateTimeFormat('es-PE', {timeZone:'UTC', ...(year ? {month:'short'} : {year:'numeric'})}).format(t)} />
          <YAxis domain={metric === 'cambio' ? ['auto','auto'] : [lo => Math.min(0,lo), hi => Math.max(0,hi)]} width={monthly ? 61 : 43} tickLine={false} axisLine={false}
            tick={{fontSize:12,fill:'#47615d'}} tickFormatter={v => fmt(v, metric === 'cambio' ? 2 : 0)} />
          {monthly && <ReferenceLine y={0} stroke="#839b93" strokeWidth={1}/>}
          <Tooltip content={<ChartDetail monthly={monthly} conf={conf}/>} cursor={{ stroke:'#819c94',strokeDasharray:'4 3' }}/>
          {conf.fields.map(([key, label], i) => <Line key={key} dataKey={key} name={label} type="linear" stroke={i ? ORANGE : TEAL} strokeWidth={i ? 1.8 : 2.2}
            strokeDasharray={i ? '5 3' : undefined} dot={false} activeDot={{r:4}} connectNulls={false} isAnimationActive={false}/>)}
        </LineChart></ResponsiveContainer>
      </div><p className="cc-explain">{conf.note}{metric === 'cambio' && <> En 2019 hubo <strong>249 fechas con spot</strong> y solo <strong>95 con ambas tasas disponibles</strong>. <a href="#/resultados/tabla-2">Ver tabla 2</a>.</>}</p>
      <div className="cc-actions"><small>{conf.source}<br/><a href={articlePage(figure.page)} target="_blank" rel="noreferrer">Figura {figure.number} · pág. {figure.page}</a></small><div>
        <a className="cc-download" href={fileUrl(figure.image)} download>Figura original (PNG)</a>
        <a className="cc-download" href={fileUrl(figure.file)} download>{monthly ? 'Saldos mensuales (CSV)' : 'Matriz diaria completa (CSV)'}</a>
      </div></div>
    </section>
    <details className="cc-details"><summary>Consultar tabla de datos</summary>
      <Table title={conf.title + ' · ' + (year || '2015–2025')} heads={[monthly ? 'Mes' : 'Fecha', ...conf.fields.map(f => f[1] + ' (' + conf.unit + ')')]}
        rows={rows.slice(page*pageSize, (page+1)*pageSize).map(r => [dateLabel(r[dateKey],monthly), ...conf.fields.map(f => fmt(r[f[0]],conf.digits))])}/>
      <div className="cc-pagination"><button type="button" disabled={page === 0} onClick={() => setPage(page-1)}>Anterior</button>
        <span aria-live="polite">Página {page+1} de {pages}</span><button type="button" disabled={page >= pages-1} onClick={() => setPage(page+1)}>Siguiente</button></div>
    </details></div>;
}

const variableLabels = {
  tc_spot:'Spot (S/ por USD)', tasa_mn:'Tasa en soles (% anual)', tasa_me:'Tasa en dólares (% anual)',
  tc_forward_teorico:'Forward teórico (S/ por USD)', volatilidad_spot:'Volatilidad (% anualizado)',
  posicion_neta_forwards:'Saldo neto mensual (millones de USD)',saldo_forwards:'Saldo del mes anterior en la base diaria (millones de USD)',
};
function resultTables() {
  const unhedged = data.ops.map(r => r.variacion_sin_cobertura);
  const hedged = data.ops.map(r => r.variacion_con_cobertura_teorica);
  const baseVar = variance(unhedged);
  const sensitivity = levels.map(h => {
    const diff = unhedged.map((v,i) => v*(1-h) + hedged[i]*h);
    const v = variance(diff);
    return {level:h,mean:mean(diff),sd:Math.sqrt(v),he:100*(1-v/baseVar)};
  });
  const byYear = new Map();
  for (const row of data.daily) {
    const year = row.fecha.slice(0,4);
    if (!byYear.has(year)) byYear.set(year,[]);
    byYear.get(year).push(row);
  }
  const yearly = [...byYear].map(([y, rows]) => [y,rows.length,rows.filter(r=>r.tc_forward_teorico != null).length,
    fmt(mean(rows.map(r => r.tc_spot)),4), fmt(mean(rows.map(r => r.volatilidad_spot).filter(v=>v!=null)),2)]);
  const pairs = [
    ['Operaciones', a => a.length, 0],['Media', mean, 5],['Desviación estándar', a => Math.sqrt(variance(a)),5],
    ['Varianza muestral',variance,8],['Mínimo', a=>Math.min(...a),5],['Máximo',a=>Math.max(...a),5],
  ].map(([label,fn,d]) => [label,fmt(fn(unhedged),d),fmt(fn(hedged),d)]);
  const examples = featuredContracts(data.ops).map(([row]) => [
    <a href={'#/contratos/'+row.fecha_inicio} aria-label={'Explorar el contrato del '+dateLabel(row.fecha_inicio)}>{dateLabel(row.fecha_inicio)}</a>,
    dateLabel(row.fecha_spot_final),fmt(row.spot_inicial,5),fmt(row.forward_teorico,5),fmt(row.spot_final,5),fmt(row.pago_derivado_teorico,5),
  ]);
  return {sensitivity,yearly,pairs,examples,extra:mean(hedged)-mean(unhedged)};
}

export function Results({target}) {
  const [level,setLevel] = useState(1);
  const info = useMemo(resultTables,[]);
  const current = info.sensitivity.find(row => row.level === level);
  useEffect(() => {
    if (!/^tabla-[1-5]$/.test(target)) return;
    const table = document.getElementById(target);
    table?.focus({preventScroll:true});
    table?.scrollIntoView({block:'start'});
  }, [target]);
  return <div className="cc-page"><header className="cc-heading"><p className="cc-kicker">Comparación de estrategias · 127 contratos</p>
    <h1>Resultados de la cobertura</h1><p>Cuánto se estabilizó el pago de una factura en dólares al fijar una parte de su precio a treinta días.</p></header>
    <section className="cc-sensitivity"><div className="cc-sensitivity-controls"><p className="cc-kicker">Simulación histórica</p><h2>¿Qué parte de la factura se cubre?</h2>
      <div className="cc-levels" role="group" aria-label="Fracción de la factura cubierta">{levels.map(h => <button type="button" key={h} aria-pressed={h === level} onClick={()=>setLevel(h)}>{h*100} %</button>)}</div></div>
      <div className="cc-sensitivity-value" aria-live="polite"><div><strong>{fmt(current.he,2)} %</strong><span>Reducción de la varianza del cambio en el pago</span></div>
        <div className="cc-meter" aria-hidden="true"><i style={{width: current.he+'%'}}/></div>
        <p>Desviación estándar de <b>S/ {fmt(current.sd,5)}</b> por USD para una cobertura del {level*100} %.</p></div></section>
    <section className="cc-comparison" aria-labelledby="dispersion-title">
      <h2 id="dispersion-title">Previsibilidad del pago por dólar</h2>
      <dl><div><dt>Desviación estándar del cambio en el pago sin cobertura</dt><dd>S/ {fmt(info.sensitivity[0].sd,5)}</dd></div>
      <div><dt>Desviación estándar del cambio en el pago con cobertura íntegra</dt><dd>S/ {fmt(info.sensitivity[info.sensitivity.length-1].sd,5)}</dd></div>
      <div><dt>Pago medio adicional con cobertura íntegra</dt><dd>+ S/ {fmt(info.extra,5)}</dd></div></dl>
      <p>El forward hizo más previsible el desembolso. En las mismas {data.ops.length} operaciones, cubrir toda la factura costó en promedio S/ {fmt(info.extra,5)} más por dólar. <a href={articlePage(19)} target="_blank" rel="noreferrer">Tabla 3 y comentario · pág. 19</a></p>
    </section>
    <div className="cc-result-tables">
    <Table number={1} title="Estadísticas de las series diarias y de los saldos mensuales" heads={['Variable','N','Media','DE','Mínimo','Máximo']}
      rows={Object.keys(variableLabels).map(key => {
        const r=data.stats.find(row=>row.variable===key);
        const d=key.includes('forward') && key!=='tc_forward_teorico' ? 2 : 4;
        return [variableLabels[key],fmt(r.n,0),fmt(r.media,d),fmt(r.desviacion,d),fmt(r.minimo,d),fmt(r.maximo,d)];
      })} note="Tabla 1 del artículo. DE corresponde a la desviación estándar muestral. El saldo mensual rezagado se repite en la matriz diaria."/>
    <Table number={2} title="Comparación anual de las series del proyecto" heads={['Año','Spot válidos','Forwards teóricos','Spot medio (S/ por USD)','Volatilidad media (%)']}
      rows={info.yearly} note="Tabla 2. Los días con spot se conservan aunque falte alguna de las tasas necesarias para calcular el forward."/>
    <Table number={3} title="Cambios del pago respecto del spot inicial en soles por USD 1" heads={['Indicador','Sin cobertura','Cobertura íntegra']}
      rows={info.pairs} note="Tabla 3. Cambios en soles por USD 1. La varianza se expresa en unidades cuadradas."/>
    <Table number={4} title="Efectividad bajo cinco porcentajes de cobertura de la misma factura" heads={['Cobertura','Cambio medio','DE','Reducción de varianza']}
      rows={info.sensitivity.map(r=>[r.level*100+' %',fmt(r.mean,5),fmt(r.sd,5),fmt(r.he,2)+' %'])}
      note="Tabla 4. Comparación sobre las mismas 127 parejas de pagos. Cambio medio y DE en S/ por USD."/>
    <Table number={5} title="Pago por dólar en tres contratos de compra a treinta días" heads={['Inicio','Valoración','Spot inicial','Forward','Spot final','Flujo']}
      rows={info.examples} note="Tabla 5. Primer contrato, mayor flujo a favor y mayor flujo en contra. El flujo del comprador es spot final menos forward, en S/ por USD."/>
    </div><section className="cc-model"><h2>Relación entre la prima y el diferencial de tasas</h2>
      <p>En {fmt(data.model.n,0)} fechas, la pendiente fue {fmt(data.model.pendiente,6)} y el intercepto {fmt(data.model.intercepto,6)}. La pendiente se aproxima a 30/360 porque el diferencial de tasas ya interviene en la fórmula del forward teórico. Evaluar un precio de mercado requeriría cotizaciones forward independientes.</p><p className="evidence-links"><a href={articlePage(20)} target="_blank" rel="noreferrer">Artículo · pág. 20</a> · <a href={fileUrl('modelo_exploratorio.json')} download>modelo_exploratorio.json</a></p></section></div>;
}

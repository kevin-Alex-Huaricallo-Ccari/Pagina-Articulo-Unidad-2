import React, { useEffect, useState } from 'react';
import data from './data.json';
import {articlePage, contractFile, featuredContracts, fileUrl, tables} from './evidence';
import './contracts.css';

const operations = data.ops;
const operationYears = [...new Set(operations.map((row) => row.fecha_inicio.slice(0, 4)))];
const featured = featuredContracts(operations);
const fractions = [0, 25, 50, 75, 100];
const formatDate = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const formatRate = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 5, maximumFractionDigits: 5,
});
const formatAmount = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

function dateLabel(date) {
  return formatDate.format(new Date(date + 'T12:00:00Z'));
}

function amountLabel(value, nominal) {
  return 'S/ ' + (nominal === 1 ? formatRate : formatAmount).format(value);
}

function Payment({ title, value, budget, nominal, accent }) {
  const change = value - budget;
  const comparison = change === 0 ? 'Igual al presupuesto inicial' :
    amountLabel(Math.abs(change), nominal) + (change > 0 ? ' por encima del presupuesto' : ' por debajo del presupuesto');
  return (
    <div className={'fx-payment' + (accent ? ' fx-selected-payment' : '')}>
      <h3>{title}</h3>
      <strong>{amountLabel(value, nominal)}</strong>
      <span>{comparison}</span>
    </div>
  );
}

export function Contracts({ date }) {
  const [start, setStart] = useState(() =>
    operations.some((row) => row.fecha_inicio === date) ? date : operations[0].fecha_inicio
  );
  const [nominal, setNominal] = useState(1);
  const [coverage, setCoverage] = useState(100);

  useEffect(() => {
    if (operations.some((row) => row.fecha_inicio === date)) setStart(date);
  }, [date]);

  const operation = operations.find((row) => row.fecha_inicio === start);
  const year = start.slice(0, 4);
  const choices = operations.filter((row) => row.fecha_inicio.startsWith(year));
  const fraction = coverage / 100;
  const budget = nominal * operation.spot_inicial;
  const spotPayment = nominal * operation.spot_final;
  const settlement = nominal * fraction * operation.pago_derivado_teorico;
  const hedgedPayment = spotPayment - settlement;
  const summary = coverage === 0 ?
    'Al cubrir 0 %, la importadora compra todos los dólares al tipo de cambio final. Ambos pagos coinciden.' :
    settlement > 0 ? 'La importadora recibe la liquidación del forward. Ese cobro reduce el pago neto de la factura.' :
    settlement < 0 ? 'La importadora abona la liquidación del forward. Ese desembolso se suma al pago de la factura.' :
    'El spot de valoración coincide con el forward. La liquidación es cero.';

  function chooseYear(event) {
    const firstOfYear = operations.find((row) => row.fecha_inicio.startsWith(event.target.value));
    setStart(firstOfYear.fecha_inicio);
  }

  return (
    <section className="fx-contracts" aria-labelledby="fx-contracts-title">
      <header className="fx-intro">
        <h1 id="fx-contracts-title">Explorador de contratos</h1>
        <p>Elige uno de los {operations.length} contratos teóricos construidos con datos históricos y compara cuánto habría pagado en soles una importadora por la misma factura en dólares.</p>
      </header>

      <div className="fx-layout">
        <aside className="fx-setup" aria-label="Configuración del escenario">
          <h2>Elige una operación histórica</h2>
          <div className="fx-selects">
            <label>Año de inicio
              <select value={year} onChange={chooseYear}>
                {operationYears.map((y) => <option key={y}>{y}</option>)}
              </select>
            </label>
            <label>Inicio del contrato
              <select value={start} onChange={(e) => setStart(e.target.value)}>
                {choices.map((row) => <option key={row.fecha_inicio} value={row.fecha_inicio}>{dateLabel(row.fecha_inicio)}</option>)}
              </select>
            </label>
          </div>

          <fieldset className="fx-field">
            <legend>Factura en dólares</legend>
            <div className="fx-options fx-nominal">
              {[1, 100000].map((value) => (
                <button type="button" key={value} aria-pressed={nominal === value} onClick={() => setNominal(value)}>
                  {value === 1 ? 'USD 1' : 'USD 100 000'}
                </button>
              ))}
            </div>
            <p className="fx-choice-note">USD 1 es la unidad del estudio. USD 100 000 reproduce la escala ilustrativa de las <a href={articlePage(20)} target="_blank" rel="noreferrer">páginas 20–21</a>.</p>
          </fieldset>

          <fieldset className="fx-field">
            <legend>Porcentaje cubierto</legend>
            <div className="fx-options fx-percent">
              {fractions.map((value) => (
                <button type="button" key={value} aria-pressed={coverage === value} onClick={() => setCoverage(value)}>
                  {value} %
                </button>
              ))}
            </div>
          </fieldset>

          <div className="fx-featured">
            <h3>Los tres casos de la tabla 5</h3>
            {featured.map(([row, label]) => (
              <button type="button" key={row.fecha_inicio} onClick={() => {setStart(row.fecha_inicio);setNominal(1);setCoverage(100);}} aria-pressed={start === row.fecha_inicio && nominal === 1 && coverage === 100}>
                <span>{label}</span><small>{dateLabel(row.fecha_inicio)}</small>
              </button>
            ))}
          </div>
        </aside>

        <div className="fx-detail">
          <div className="fx-sheet">
            <div className="fx-sheet-top">
              <div><span className="fx-label">Contrato de compra · 30 días</span>
                <h2>{dateLabel(start)}</h2>
              </div>
              <div className="fx-face"><span className="fx-label">Presupuesto al inicio</span><strong>{amountLabel(budget, nominal)}</strong></div>
            </div>
            <dl className="fx-dates">
              <div><dt>Vencimiento pactado</dt><dd>{dateLabel(operation.vencimiento_contractual)}</dd></div>
              <div><dt>Valoración efectiva</dt><dd>{dateLabel(operation.fecha_spot_final)}</dd></div>
            </dl>
            {operation.fecha_spot_final !== operation.vencimiento_contractual && (
              <p className="fx-note">Ese día faltó una cotización. Se usó la primera disponible dentro de los siete días posteriores al vencimiento.</p>
            )}
            <dl className="fx-rates">
              <div><dt>Spot inicial</dt><dd>{formatRate.format(operation.spot_inicial)}</dd></div>
              <div><dt>Forward teórico</dt><dd>{formatRate.format(operation.forward_teorico)}</dd></div>
              <div><dt>Spot final</dt><dd>{formatRate.format(operation.spot_final)}</dd></div>
            </dl>
            <p className="fx-unit">Tipos de cambio en soles por dólar.</p>
          </div>

          <section className="fx-comparison" aria-labelledby="fx-payments">
            <h2 id="fx-payments">Pago al vencimiento</h2>
            <div className="fx-payment-grid">
              <Payment title="Factura al spot final" value={spotPayment} budget={budget} nominal={nominal} />
              <div className="fx-payment"><h3>Liquidación del forward</h3>
                <strong>{settlement > 0 ? '+ ' : settlement < 0 ? '− ' : ''}{amountLabel(Math.abs(settlement), nominal)}</strong>
                <span>{settlement > 0 ? 'Cobro para la importadora' : settlement < 0 ? 'Abono de la importadora' : 'Sin flujo del derivado'}</span>
              </div>
              <Payment title={'Pago neto · ' + coverage + ' % cubierto'} value={hedgedPayment} budget={budget} nominal={nominal} accent />
            </div>
            <p className="fx-interpretation" aria-live="polite" aria-atomic="true">{summary}</p>
          </section>
          <p className="fx-method-note">El pago neto es el importe de la factura al spot final menos la liquidación con su signo. El cálculo usa los precios completos antes de redondear y supone que no hay costos de transacción. <a href={articlePage(tables[5].page)} target="_blank" rel="noreferrer">Tabla 5 · pág. 20</a> · <a href={fileUrl(contractFile)} download>{contractFile}</a></p>
        </div>
      </div>
    </section>
  );
}

import React from 'react';

function Sub({base, index}) {
  return <msub><mi>{base}</mi><mtext>{index}</mtext></msub>;
}

function InterestFactor({currency}) {
  return <mrow><mn>1</mn><mo>+</mo><mo>(</mo><mfrac><Sub base="i" index={currency}/><mn>100</mn></mfrac><mo>)</mo><mo>×</mo><mi>τ</mi></mrow>;
}

const equations = {
  forward: ['Forward a treinta días', 'S es el spot inicial. Las tasas anuales se expresan en porcentaje y τ equivale a 30/360.', <>
    <mi>F</mi><mo>=</mo><mi>S</mi><mo>×</mo><mfrac><InterestFactor currency="PEN"/><InterestFactor currency="USD"/></mfrac>
  </>],
  swap: ['Punto swap', 'Diferencia entre el forward y el spot inicial, en soles por dólar.', <>
    <mtext>Punto swap</mtext><mo>=</mo><mi>F</mi><mo>−</mo><mi>S</mi>
  </>],
  return: ['Retorno diario del spot', 'El denominador es el spot de la fecha válida anterior.', <>
    <Sub base="r" index="t"/><mo>=</mo><mi>ln</mi><mo>(</mo><mfrac><Sub base="S" index="t"/><Sub base="S" index="prev"/></mfrac><mo>)</mo>
  </>],
  volatility: ['Volatilidad anualizada', 'DE es la desviación estándar muestral de los últimos 21 retornos. El resultado se expresa en porcentaje.', <>
    <Sub base="σ" index="t"/><mo>=</mo><mn>100</mn><mo>×</mo><msqrt><mn>252</mn></msqrt><mo>×</mo><mi>DE</mi><mo>(</mo><Sub base="r" index="t−20"/><mo>,</mo><mo>…</mo><mo>,</mo><Sub base="r" index="t"/><mo>)</mo>
  </>],
  changes: ['Cambio respecto del presupuesto inicial', 'ΔU es el cambio sin cobertura y ΔC el cambio con cobertura íntegra. S₀ es el spot inicial y S₁ el spot de valoración final.', <>
    <mtable columnalign="left"><mtr><mtd><mi>ΔU</mi><mo>=</mo><Sub base="S" index="1"/><mo>−</mo><Sub base="S" index="0"/></mtd></mtr>
    <mtr><mtd><mi>ΔC</mi><mo>=</mo><mi>F</mi><mo>−</mo><Sub base="S" index="0"/></mtd></mtr></mtable>
  </>],
  effectiveness: ['Reducción de la varianza', 'Se comparan las varianzas muestrales de los cambios en el pago de los mismos contratos. Para expresar HE en porcentaje se multiplica por 100.', <>
    <mi>HE</mi><mo>=</mo><mn>1</mn><mo>−</mo><mfrac><mrow><mi>Var</mi><mo>(</mo><mi>ΔC</mi><mo>)</mo></mrow><mrow><mi>Var</mi><mo>(</mo><mi>ΔU</mi><mo>)</mo></mrow></mfrac>
  </>],
  partial: ['Cambio con cobertura parcial', 'h es la fracción cubierta del nominal. Los dos cambios se ponderan en cada una de las mismas fechas.', <>
    <mi>Δ</mi><mo>(</mo><mi>h</mi><mo>)</mo><mo>=</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>h</mi><mo>)</mo><mi>ΔU</mi><mo>+</mo><mi>h</mi><mi>ΔC</mi>
  </>],
};

export function Formula({name}) {
  const [title, note, expression] = equations[name];
  return <figure className="study-equation"><figcaption>{title}</figcaption>
    <div className="equation-scroll"><math display="block">{expression}</math></div>
    <small>{note}</small>
  </figure>;
}

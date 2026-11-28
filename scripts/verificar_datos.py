"""Contrasta las series de React y la cobertura con los CSV y el artículo 2015–2025."""
import csv
import json
from pathlib import Path
from math import isclose
from statistics import mean, stdev, variance

ROOT = Path(__file__).resolve().parents[1]
FILES = ROOT / "public" / "archivos"
def rows(filename):
    with (FILES / filename).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))

def close(actual, expected):
    assert isclose(actual, expected, rel_tol=1e-10, abs_tol=1e-12), (actual, expected)

def main():
    data = json.loads((ROOT / "src" / "data.json").read_text(encoding="utf-8"))
    daily = rows("datos_procesados_2024200502H.csv")
    monthly = rows("saldos_mensuales_limpios.csv")
    ops = rows("operaciones_escenario_teorico.csv")
    assert (len(daily), len(monthly), len(ops)) == (2742, 132, 127)
    assert sum(bool(r["tc_forward_teorico"]) for r in daily) == 2310
    rows_2019 = [r for r in daily if r["fecha"].startswith("2019-")]
    assert len(rows_2019) == 249
    assert sum(bool(r["tasa_mn"] and r["tasa_me"]) for r in rows_2019) == 95
    for row in daily:
        if row["tasa_mn"] and row["tasa_me"]:
            spot, pen, usd = (float(row[key]) for key in ("tc_spot", "tasa_mn", "tasa_me"))
            forward = spot * (1 + pen / 100 * 30 / 360) / (1 + usd / 100 * 30 / 360)
            close(forward, float(row["tc_forward_teorico"]))
        else:
            assert not row["tc_forward_teorico"]
    for section, records in (("daily", daily), ("monthly", monthly), ("ops", ops)):
        assert len(data[section]) == len(records)
        for csvrow, approw in zip(records, data[section]):
            for key, raw in csvrow.items():
                val = approw[key]
                if raw == "":
                    assert val is None
                elif isinstance(val, bool):
                    assert val == (raw == "True")
                elif isinstance(val, (float, int)):
                    close(float(raw), val)
                else:
                    assert raw == val
    no_hedge, full = [], []
    for r in ops:
        a, b, f = (float(r[k]) for k in ("spot_inicial", "spot_final", "forward_teorico"))
        no_hedge.append(b-a)
        full.append(f-a)
        close(b-a, float(r["variacion_sin_cobertura"]))
        close(f-a, float(r["variacion_con_cobertura_teorica"]))
        for n in [1, 100000]:
            for h in [0, 0.25, 0.5, 0.75, 1]:
                close(n*((1-h)*b+h*f), n*(b-h*float(r["pago_derivado_teorico"])))
    base = variance(no_hedge)
    by_flow = sorted(ops, key=lambda row: float(row["pago_derivado_teorico"]))
    for row, date, signed_flow in (
        (ops[0], "2015-01-05", 0.06365),
        (by_flow[-1], "2021-07-05", 0.15653),
        (by_flow[0], "2022-11-02", -0.14445),
    ):
        assert row["fecha_inicio"] == date
        close(round(float(row["pago_derivado_teorico"]), 5), signed_flow)
    results = []
    for h in [0, 0.25, 0.5, 0.75, 1]:
        covered = [(1-h)*u+h*c for u,c in zip(no_hedge, full)]
        results.append(round(100*(1-variance(covered)/base), 2))
    assert results == [0, 43.93, 75.15, 93.66, 99.45]
    close(1-variance(full)/base, data["he"]["HE_teorica"])
    assert round(stdev(no_hedge),5) == 0.05876 and round(stdev(full),5) == 0.00437
    assert round(mean(full)-mean(no_hedge),5) == 0.00198
    assert sum(float(r["posicion_neta_forwards"])<0 for r in monthly) == 126
    print("OK: 2742 fechas, 2310 forwards, 132 meses, 127 operaciones y 1270 escenarios.")
    print("Reducciones de varianza (%):", results)

if __name__ == "__main__":
    main()


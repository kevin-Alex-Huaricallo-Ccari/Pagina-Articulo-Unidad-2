"""Prepara la copia reproducible de los datos que utiliza la aplicación React."""
import argparse
import csv
import json
import shutil
from pathlib import Path

WEB = Path(__file__).resolve().parents[1]
FILES = {
    "daily": "datos_procesados/datos_procesados_2024200502H.csv",
    "monthly": "datos_procesados/saldos_mensuales_limpios.csv",
    "ops": "salidas/operaciones_escenario_teorico.csv",
    "stats": "salidas/estadisticas_descriptivas.csv",
    "model": "salidas/modelo_exploratorio.json",
    "quality": "datos_procesados/calidad.json",
    "he": "salidas/efectividad_teorica.json",
}

def value(raw):
    if raw in (None, ""):
        return None
    if raw in ("True", "False"):
        return raw == "True"
    try:
        return float(raw)
    except ValueError:
        return raw

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("proyecto", type=Path)
    origin = parser.parse_args().proyecto
    out = WEB / "public" / "archivos"
    out.mkdir(parents=True, exist_ok=True)
    data = {}
    for key, rel in FILES.items():
        path = origin / rel
        if path.suffix == ".csv":
            with path.open(encoding="utf-8-sig", newline="") as stream:
                data[key] = [{k: value(v) for k, v in row.items()} for row in csv.DictReader(stream)]
        else:
            data[key] = json.loads(path.read_text(encoding="utf-8-sig"))
        shutil.copyfile(path, out / path.name)
    for rel in (
        "DICCIONARIO_VARIABLES.md",
        "salidas/reporte_graficos.pdf",
        "salidas/01_tipo_cambio.png",
        "salidas/02_tasas.png",
        "salidas/03_volatilidad.png",
        "salidas/04_saldos.png",
        "datos_crudos/bcrp_respuesta_original.json",
        "datos_crudos/bcrp_saldos_pagina_original.html",
    ):
        path = origin / rel
        shutil.copyfile(path, out / path.name)
    dest = WEB / "src" / "data.json"
    dest.write_text(json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(data['daily'])} días, {len(data['monthly'])} meses y {len(data['ops'])} operaciones.")

if __name__ == "__main__":
    main()


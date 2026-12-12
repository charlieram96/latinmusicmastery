"""Archive each finished performance with its matching MIDI, indexed by course location."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import re
import shutil
import unicodedata


ROOT = Path(__file__).resolve().parents[2] / "local-artifacts/solfeo-course/Respaldos"


def slug(value):
    plain = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    result = re.sub(r"[^A-Za-z0-9]+", "-", plain).strip("-")
    if not result:
        raise ValueError("Falta un nombre válido")
    return result


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def index():
    entries = [json.loads(p.read_text()) for p in sorted(ROOT.rglob("*.json"))]
    fields = ["Módulo", "Lección", "Actividad", "Página", "Ejemplo", "Título", "Voz", "BPM", "Carpeta"]
    with (ROOT / "Indice.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(entries)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--modulo", type=int, required=True)
    cli.add_argument("--leccion", type=int, help="Número dentro del módulo, opcional en el examen final")
    cli.add_argument("--actividad", choices=["Clase", "Ejercicio", "Quiz", "Examen"], required=True)
    cli.add_argument("--numero", type=int, help="Número del ejercicio o de la evaluación")
    cli.add_argument("--pagina", type=int)
    cli.add_argument("--ejemplo", type=int, required=True)
    cli.add_argument("--titulo", required=True)
    cli.add_argument("--voz", required=True)
    cli.add_argument("--bpm", type=int, required=True)
    for ext in ("wav", "mid", "mp3", "svp"):
        cli.add_argument("--" + ext, type=Path, required=ext != "svp")
    a = cli.parse_args()
    if not a.leccion and a.actividad != "Examen":
        cli.error("Indica la lección")
    if a.actividad == "Ejercicio" and not a.numero:
        cli.error("Indica el número del ejercicio")
    if any(n is not None and n < 1 for n in (a.modulo, a.leccion, a.numero, a.pagina, a.ejemplo, a.bpm)):
        cli.error("Los números deben ser positivos")
    lesson = f"{a.modulo}.{a.leccion}" if a.leccion else "Final"
    activity = a.actividad + (f"-{a.numero:02}" if a.numero else "")
    title = slug(a.titulo)
    folder = ROOT / f"Modulo-{a.modulo:02}" / f"Leccion-{lesson}" / activity
    stem = f"M{a.modulo:02}-L{lesson}-{activity}"
    if a.pagina:
        folder /= f"Pagina-{a.pagina:02}"
        stem += f"-P{a.pagina:02}"
    folder /= f"Ejemplo-{a.ejemplo:02}-{title}"
    stem += f"-Ej{a.ejemplo:02}-{title}-{slug(a.voz)}-{a.bpm}bpm"
    assets = {folder / f"{stem}.{src.suffix[1:].lower()}": src
              for src in (a.wav, a.mid, a.mp3, a.svp) if src}
    if a.wav.suffix.lower() != ".wav" or a.mid.suffix.lower() not in (".mid", ".midi") or a.mp3.suffix.lower() != ".mp3" or (a.svp and a.svp.suffix.lower() != ".svp"):
        cli.error("Comprueba las extensiones de los archivos")
    if a.mid.read_bytes()[:4] != b"MThd" or a.wav.read_bytes()[8:12] != b"WAVE":
        cli.error("Se necesita una partitura MIDI y un WAV válido")
    for dst, src in assets.items():
        if not src.stat().st_size or (dst.exists() and sha(src) != sha(dst)):
            cli.error(f"Archivo vacío o versión diferente en {dst.name}. Conserva la toma anterior.")
    folder.mkdir(parents=True, exist_ok=True)
    for dst, src in assets.items():
        if not dst.exists():
            shutil.copy2(src, dst)
        if sha(dst) != sha(src):
            raise IOError(dst)
    record = {"Módulo": a.modulo, "Lección": lesson, "Actividad": activity,
              "Página": a.pagina, "Ejemplo": a.ejemplo, "Título": a.titulo,
              "Voz": a.voz, "BPM": a.bpm, "Carpeta": str(folder.relative_to(ROOT)),
              "SHA256": {dst.name: sha(dst) for dst in assets}}
    (folder / f"{stem}.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    index()
    print(folder)


if __name__ == "__main__":
    main()

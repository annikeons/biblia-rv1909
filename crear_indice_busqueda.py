
import json
from pathlib import Path

# ================================================
# RUTAS
# ================================================

BASE = Path(__file__).resolve().parent
RUTA_CATALOGO = BASE / "datos" / "libros.json"
RUTA_BIBLIA = BASE / "datos" / "biblia"
RUTA_INDICE = BASE / "datos" / "indice-biblia.json"


# ================================================
# CARGAR CATÁLOGO
# ================================================

with open(RUTA_CATALOGO, "r", encoding="utf-8") as archivo:
    catalogo = json.load(archivo)


# ================================================
# CONSTRUIR ÍNDICE
# ================================================

indice = []
capitulos_procesados = 0

for testamento in catalogo["testamentos"]:

    for libro in testamento["libros"]:

        libro_id = libro["id"]
        libro_nombre = libro["nombre"]

        for numero_capitulo in range(1, libro["capitulos"] + 1):

            ruta = (
                RUTA_BIBLIA
                / libro_id
                / f"{numero_capitulo}.json"
            )

            if not ruta.exists():
                raise FileNotFoundError(
                    f"No se encontró: {ruta}"
                )

            with open(ruta, "r", encoding="utf-8") as archivo:
                capitulo = json.load(archivo)

            for versiculo in capitulo["versiculos"]:

                indice.append({
                    "libroId": libro_id,
                    "libroNombre": libro_nombre,
                    "capitulo": numero_capitulo,
                    "versiculo": versiculo["numero"],
                    "texto": versiculo["texto"]
                })

            capitulos_procesados += 1


# ================================================
# GUARDAR ÍNDICE
# ================================================

with open(RUTA_INDICE, "w", encoding="utf-8") as archivo:

    json.dump(
        indice,
        archivo,
        ensure_ascii=False,
        separators=(",", ":")
    )


# ================================================
# INFORME FINAL
# ================================================

tamano_mb = RUTA_INDICE.stat().st_size / (1024 * 1024)

print("----------------------------------------")
print("ÍNDICE BÍBLICO CREADO CORRECTAMENTE")
print("----------------------------------------")
print(f"Capítulos procesados: {capitulos_procesados}")
print(f"Versículos indexados: {len(indice)}")
print(f"Tamaño del archivo: {tamano_mb:.2f} MB")
print(f"Ubicación: {RUTA_INDICE}")
print("----------------------------------------")

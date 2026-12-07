
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys


# --------------------------------------------------
# 1. RUTAS DEL PROYECTO
# --------------------------------------------------

CARPETA_HTML = Path("../recursos/spaRV1909_html")
CARPETA_SALIDA = Path("datos/biblia")


# --------------------------------------------------
# 2. EQUIVALENCIAS: CÓDIGO ORIGINAL -> NOMBRE ESPAÑOL
# --------------------------------------------------

LIBROS = {
    "GEN": ("Génesis", "genesis"),
    "EXO": ("Éxodo", "exodo"),
    "LEV": ("Levítico", "levitico"),
    "NUM": ("Números", "numeros"),
    "DEU": ("Deuteronomio", "deuteronomio"),
    "JOS": ("Josué", "josue"),
    "JDG": ("Jueces", "jueces"),
    "RUT": ("Rut", "rut"),
    "1SA": ("1 Samuel", "1-samuel"),
    "2SA": ("2 Samuel", "2-samuel"),
    "1KI": ("1 Reyes", "1-reyes"),
    "2KI": ("2 Reyes", "2-reyes"),
    "1CH": ("1 Crónicas", "1-cronicas"),
    "2CH": ("2 Crónicas", "2-cronicas"),
    "EZR": ("Esdras", "esdras"),
    "NEH": ("Nehemías", "nehemias"),
    "EST": ("Ester", "ester"),
    "JOB": ("Job", "job"),
    "PSA": ("Salmos", "salmos"),
    "PRO": ("Proverbios", "proverbios"),
    "ECC": ("Eclesiastés", "eclesiastes"),
    "SNG": ("Cantares", "cantares"),
    "ISA": ("Isaías", "isaias"),
    "JER": ("Jeremías", "jeremias"),
    "LAM": ("Lamentaciones", "lamentaciones"),
    "EZK": ("Ezequiel", "ezequiel"),
    "DAN": ("Daniel", "daniel"),
    "HOS": ("Oseas", "oseas"),
    "JOL": ("Joel", "joel"),
    "AMO": ("Amós", "amos"),
    "OBA": ("Abdías", "abdias"),
    "JON": ("Jonás", "jonas"),
    "MIC": ("Miqueas", "miqueas"),
    "NAM": ("Nahúm", "nahum"),
    "HAB": ("Habacuc", "habacuc"),
    "ZEP": ("Sofonías", "sofonias"),
    "HAG": ("Hageo", "hageo"),
    "ZEC": ("Zacarías", "zacarias"),
    "MAL": ("Malaquías", "malaquias"),
    "MAT": ("Mateo", "mateo"),
    "MRK": ("Marcos", "marcos"),
    "LUK": ("Lucas", "lucas"),
    "JHN": ("Juan", "juan"),
    "ACT": ("Hechos", "hechos"),
    "ROM": ("Romanos", "romanos"),
    "1CO": ("1 Corintios", "1-corintios"),
    "2CO": ("2 Corintios", "2-corintios"),
    "GAL": ("Gálatas", "galatas"),
    "EPH": ("Efesios", "efesios"),
    "PHP": ("Filipenses", "filipenses"),
    "COL": ("Colosenses", "colosenses"),
    "1TH": ("1 Tesalonicenses", "1-tesalonicenses"),
    "2TH": ("2 Tesalonicenses", "2-tesalonicenses"),
    "1TI": ("1 Timoteo", "1-timoteo"),
    "2TI": ("2 Timoteo", "2-timoteo"),
    "TIT": ("Tito", "tito"),
    "PHM": ("Filemón", "filemon"),
    "HEB": ("Hebreos", "hebreos"),
    "JAS": ("Santiago", "santiago"),
    "1PE": ("1 Pedro", "1-pedro"),
    "2PE": ("2 Pedro", "2-pedro"),
    "1JN": ("1 Juan", "1-juan"),
    "2JN": ("2 Juan", "2-juan"),
    "3JN": ("3 Juan", "3-juan"),
    "JUD": ("Judas", "judas"),
    "REV": ("Apocalipsis", "apocalipsis"),
}


# --------------------------------------------------
# 3. LECTOR DE VERSÍCULOS HTML
# --------------------------------------------------

# --------------------------------------------------
# 3. LECTOR DE VERSÍCULOS HTML
# --------------------------------------------------

class LectorBiblia(HTMLParser):

    def __init__(self):
        super().__init__(convert_charrefs=True)

        self.versiculos = []
        self.numero_actual = None
        self.texto_actual = []

        self.leyendo_numero = False
        self.dentro_contenido = False
        self.profundidad_contenido = 0
        self.terminado = False

    def guardar_versiculo(self):

        if self.numero_actual is not None:

            texto = " ".join("".join(self.texto_actual).split())

            if texto:
                self.versiculos.append({
                    "numero": self.numero_actual,
                    "texto": texto
                })

        self.numero_actual = None
        self.texto_actual = []

    def handle_starttag(self, tag, attrs):

        if self.terminado:
            return

        atributos = dict(attrs)
        clases = atributos.get("class", "").split()

        # Detectar el inicio del contenido bíblico.
        if tag == "div" and "p" in clases and not self.dentro_contenido:

            self.dentro_contenido = True
            self.profundidad_contenido = 1
            return

        # Controlar los elementos internos del contenido.
        if self.dentro_contenido:

            if tag == "div":
                self.profundidad_contenido += 1

            if tag == "span" and "verse" in clases:

                self.guardar_versiculo()

                identificador = atributos.get("id", "")
                coincidencia = re.fullmatch(
                    r"V(\d+)",
                    identificador
                )

                if coincidencia:
                    self.numero_actual = int(coincidencia.group(1))
                    self.leyendo_numero = True

    def handle_endtag(self, tag):

        if self.terminado:
            return

        if self.dentro_contenido:

            if tag == "span" and self.leyendo_numero:
                self.leyendo_numero = False

            if tag == "div":

                self.profundidad_contenido -= 1

                if self.profundidad_contenido <= 0:

                    self.guardar_versiculo()

                    self.dentro_contenido = False
                    self.terminado = True

    def handle_data(self, data):

        if (
            self.dentro_contenido
            and self.numero_actual is not None
            and not self.leyendo_numero
        ):
            self.texto_actual.append(data)

    def terminar(self):

        self.guardar_versiculo()


# --------------------------------------------------
# 4. CONVERTIR UN CAPÍTULO
# --------------------------------------------------

def convertir_archivo(archivo):

    coincidencia = re.fullmatch(
        r"([A-Z0-9]{3})(\d{2,3})\.htm",
        archivo.name,
        re.IGNORECASE
    )

    if not coincidencia:
        return None

    codigo = coincidencia.group(1).upper()
    capitulo = int(coincidencia.group(2))

    if codigo not in LIBROS:
        print(f"Código no reconocido: {archivo.name}")
        return None

    nombre, carpeta = LIBROS[codigo]

    contenido = archivo.read_text(encoding="utf-8-sig")

    lector = LectorBiblia()
    lector.feed(contenido)
    lector.terminar()

    if not lector.versiculos:
        print(f"No se encontraron versículos: {archivo.name}")
        return None

    resultado = {
        "version": "RV1909",
        "libro": nombre,
        "capitulo": capitulo,
        "versiculos": lector.versiculos
    }

    destino = CARPETA_SALIDA / carpeta
    destino.mkdir(parents=True, exist_ok=True)

    archivo_json = destino / f"{capitulo}.json"

    archivo_json.write_text(
        json.dumps(resultado, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    return resultado


# --------------------------------------------------
# 5. EJECUCIÓN
# --------------------------------------------------

if not CARPETA_HTML.exists():
    print("ERROR: No encuentro la carpeta de los HTML.")
    print("Revisa la ruta:", CARPETA_HTML.resolve())
    sys.exit(1)

archivos = sorted(CARPETA_HTML.glob("*"))

# Si se indica un archivo, solo convierte ese capítulo.
if len(sys.argv) > 1:
    nombre_buscado = Path(sys.argv[1]).stem.upper()

    archivos = [
        archivo for archivo in archivos
        if archivo.stem.upper() == nombre_buscado
    ]

    if not archivos:
        print("No encontré ese archivo.")
        sys.exit(1)

convertidos = 0

for archivo in archivos:
    resultado = convertir_archivo(archivo)

    if resultado:
        convertidos += 1

        if len(sys.argv) > 1:
            print("\nPRUEBA DE EXTRACCIÓN")
            print("Libro:", resultado["libro"])
            print("Capítulo:", resultado["capitulo"])
            print("Versículos encontrados:", len(resultado["versiculos"]))

            for versiculo in resultado["versiculos"][:5]:
                print(
                    f'{versiculo["numero"]}. {versiculo["texto"]}'
                )

print("\n------------------------------")
print("Conversión terminada.")
print("Capítulos convertidos:", convertidos)
print("Destino:", CARPETA_SALIDA.resolve())

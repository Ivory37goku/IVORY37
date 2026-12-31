"""Comprueba las APK de apk/ y pone la versión más nueva de cada app en versiones.json.

Uso: python3 scripts/publicar_apk.py   (necesita aapt2 y apksigner en el PATH)
"""
import hashlib, json, re, subprocess, unicodedata
from pathlib import Path

LLAVE = 'ff47732c0fd7f994c641faa046ade52687e25d8ec68db1d257abdc39e7ef8fc2'
BASE = 'https://github.com/Ivory37goku/IVORY37/raw/main/apk/'


def ejecutar(*orden):
    r = subprocess.run(orden, capture_output=True, text=True)
    if r.returncode:
        raise ValueError(f'{orden[0]} la rechaza: {(r.stdout + r.stderr).strip()[-300:]}')
    return r.stdout


def sin_acentos(texto):
    return unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode()


def leer(apk):
    firmas = re.findall(r'certificate SHA-256 digest: (\w+)',
                        ejecutar('apksigner', 'verify', '--min-sdk-version', '24', '--print-certs', str(apk)))
    if set(firmas) != {LLAVE}:
        raise ValueError('no está firmada con tu llave')
    info = ejecutar('aapt2', 'dump', 'badging', str(apk))
    datos = re.search(r"^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'",
                      info, re.M)
    if not datos or not re.fullmatch(r'[\w.-]+', datos[3]):
        raise ValueError('no se puede leer su versión')
    label = re.search(r"^application-label:'([^']+)'", info, re.M)
    return (label[1] if label else datos[1]), datos[1], int(datos[2]), datos[3].removesuffix('-preview')  # Control Laboral, edición paralela.


lista = json.loads(Path('versiones.json').read_text())
# Conserva las entradas externas y registra nuevas APK firmadas del propietario.
apps = {a['package']: a for a in lista['apps'] if a['url'].startswith(BASE)}
fallos = []
for apk in sorted(Path('apk').glob('*.apk')):
    try:
        nombre, paquete, codigo, version = leer(apk)
        if paquete not in apps:
            if not re.fullmatch(r'[A-Za-z]\w*(\.\w+)+', paquete) or any(x['package']==paquete for x in lista['apps']):
                raise ValueError('paquete inválido o administrado externamente')
            nombre = re.sub(r'[^A-Za-z0-9 ._-]+','',sin_acentos(nombre.replace('工V龱尺ㄚ㇌7','IVORY37'))).strip(' .-_')
            if len(nombre)<3 or any(x['name'].replace(' ','-').lower()==nombre.replace(' ','-').lower() for x in lista['apps']):
                nombre = paquete
            if apk.name.endswith('-preview.apk') or codigo<1:
                raise ValueError('revisa la versión de la nueva aplicación')
            apps[paquete] = dict(name=nombre, package=paquete, versionCode=0)

        app = apps[paquete]
        destino = apk.with_name(f"{sin_acentos(app['name']).replace(' ', '-')}-{version}.apk")
        if destino != apk:
            if destino.exists() and destino.read_bytes() != apk.read_bytes():
                raise ValueError(f'ya existe {destino.name} con otro contenido')
            apk.replace(destino)  # Si es una copia idéntica, se queda solo una.
        if 'url' not in app: lista['apps'].append(app)
        if codigo > app['versionCode']:
            app.update(versionCode=codigo, version=version, url=BASE + destino.name)
            print(f"{app['name']} {version} publicada")
    except ValueError as e:
        fallos.append(f'{apk.name}: {e}')

filas = ',\n'.join('    ' + json.dumps(a, ensure_ascii=False) for a in lista['apps'])
Path('versiones.json').write_text('{\n  "schema": 1,\n  "apps": [\n' + filas + '\n  ]\n}\n')
Path('apk/SHA256SUMS').write_text(''.join(
    f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n' for p in sorted(Path('apk').glob('*.apk'))))
if fallos:
    raise SystemExit('No se publican:\n' + '\n'.join(fallos))

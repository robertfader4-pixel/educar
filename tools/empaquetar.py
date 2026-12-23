"""Versión de pocos archivos (carpeta ../educar-dist): textos e imágenes van en unos JSON."""
import json, base64, pathlib, shutil, re
D = pathlib.Path('../educar-dist'); shutil.rmtree(D, ignore_errors=True); (D/'data').mkdir(parents=True)
for d in ('css','js'): shutil.copytree(d, D/d)
uri = lambda f: 'data:image/' + ('webp' if f.suffix == '.webp' else 'jpeg') + ';base64,' + base64.b64encode(f.read_bytes()).decode()
shutil.copy('index.html', D)
c = open('data/catalogo.json', encoding='utf8').read()
json.dump(json.loads(c), open(D/'data/catalogo.json','w',encoding='utf8'), ensure_ascii=False)
def pack(d, n):
    json.dump({str(f): uri(f) for f in sorted(pathlib.Path(d).rglob('*')) if f.suffix in ('.jpg','.webp')}, open(D/f'data/{n}.json','w'), indent=0)
pack('img', 'portadas'); pack('learn', 'ilustraciones')
json.dump({str(f): f.read_text(encoding='utf8') for f in sorted(pathlib.Path('learn').rglob('*')) if f.suffix in ('.md','.json')}, open(D/'data/lecciones.json','w',encoding='utf8'), ensure_ascii=False, indent=0)
m = (D/'js/motor.js').read_text(encoding='utf8')
NEW = r"""/* Textos e imágenes salen de unos pocos JSON (tools/empaquetar.py) */
const getJson = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const coversReady = getJson("data/portadas.json"); let TXT = null, ILU = null;
async function getText(u){ TXT = TXT || getJson("data/lecciones.json"); const t = (await TXT)[u]; if (t == null) throw new Error(u);
  const re = /learn\/[\w.\/-]+\.(?:jpg|webp)/g; if (!t.match(re)) return t;
  ILU = ILU || getJson("data/ilustraciones.json"); const im = await ILU; return t.replace(re, p => im[p] || p); }
"""
m = re.sub(r'async function getText\(u\)\{.*\}\n', lambda _: NEW, m, count=1)
(D/'js/motor.js').write_text(m, encoding='utf8')
e = (D/'js/educar.js').read_text(encoding='utf8')
e = e.replace('.then(j => { DB = j; buildIndex()', '.then(async j => { const IMGS = await coversReady; for (const x of [...j.materials, ...j.courses.flatMap(c => [...c.units, ...(c.placement ? [c.placement] : [])])]) if (x.cover) x.cover = IMGS[x.cover] || x.cover; DB = j; buildIndex()')
(D/'js/educar.js').write_text(e, encoding='utf8')

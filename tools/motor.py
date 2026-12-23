"""Copia de Litmir (index.html) el diseño y el motor de lecciones, sin tocarlos.
   Uso: python3 tools/motor.py ../litmir   ->  css/litfader.css  y  js/motor.js"""
import re, sys, pathlib
src = pathlib.Path(sys.argv[1], 'index.html').read_text(encoding='utf8')
css = src[src.index('<style>')+7:src.index('</style>')]
js = src[src.index('</style>'):]
def cut(s, a, b):
    i = s.index(a); return s[i:s.index(b, i+len(a))]
C = [cut(css, ':root{', '/* Characters navigation */'), cut(css, '.rec{', '.shorts-ann{'), cut(css, '.rec .cover{', '.character-entry:hover'), cut(css, '/* Blog */', '/* News '), cut(css, '/* Home */', '/* Gamebooks'),
     cut(css, '/* ───────── Lesson', '/* Soundtrack */'), cut(css, '/* Language courses */', '/* Novels chess'),
     cut(css, '.snav-toggle{border:0', '#install{')]
pathlib.Path('css/litfader.css').write_text('/* Diseño de LitFader, copiado de litmir/index.html con tools/motor.py. Los cambios propios van en educar.css */\n' + '\n'.join(C), encoding='utf8')
J = [cut(js, 'const store = {', 'let lang ='), 'const t = k => ({notFound:"—", back:"←"})[k] || k;\n',
     cut(js, 'const esc = s', '/* Personality test'), cut(js, 'const LESSON_T = {', '/* Novels chess:'), cut(js, '/* Glosses: **palabra**', '</script>')]
j = '\n'.join(J).replace('/^(novels|learn|characters)\\//.test(p)', '/^(data:|(novels|learn|characters)\\/)/.test(p)')
pathlib.Path('js/motor.js').write_text('/* Motor de lecciones de LitFader, copiado de litmir/index.html con tools/motor.py */\nlet lang = "es";\nconst app = document.getElementById("app");\nconst audioUrl = p => p;\nasync function getText(u){ const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.text(); }\n' + j, encoding='utf8')
print(len(j), sum(map(len, C)))

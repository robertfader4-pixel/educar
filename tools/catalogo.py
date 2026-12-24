"""Arma data/catalogo.json, copia las lecciones de LitFader (learn/) y achica las portadas.
   Uso: con los repositorios clonados en una misma carpeta, y esa carpeta servida en el puerto 8800:
        python3 tools/catalogo.py ../luisfader ../robertfader4-pixel"""
import json, re, sys, shutil, pathlib, html
from PIL import Image
from playwright.sync_api import sync_playwright
L, R = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
GH, GR = 'https://luisfader.github.io/', 'https://robertfader4-pixel.github.io/'
OUT = pathlib.Path('img'); shutil.rmtree(OUT, ignore_errors=True); OUT.mkdir()
def img(src, name, w=420):
    if not src or not pathlib.Path(src).exists(): print('SIN IMAGEN', name, src); return None
    im = Image.open(src).convert('RGB'); im.thumbnail((w, w*2)); p = OUT/(name+'.webp'); im.save(p, quality=80); return str(p)
text = lambda s: html.unescape(re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', s))).strip()
def u(t, url, sub='', open=True, **k): return {'t': t, 'url': url, **({'sub': sub} if sub else {}), **({} if open else {'closed': True}), **k}
M = []
def add(id, lang, type, title, level, base, cover, units, d, **k):
    M.append({'id': id, 'lang': lang, 'type': type, 'title': title, 'level': level, 'url': base, 'cover': cover, 'units': units, 'd': dict(zip(('es','ru','it','en'), d)) if isinstance(d, (list, tuple)) else {'*': d}, **k})
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page()
    def ev(path, js):
        pg.goto('http://localhost:8800/'+path, wait_until='domcontentloaded'); pg.wait_for_timeout(900); return pg.evaluate(js)

    # ── Manuales ──
    s = (L/'aquellavez/index.html').read_text(encoding='utf8')
    old = json.loads((L/'aprender/js/catalogo.js').read_text(encoding='utf8').split('window.CATALOGO = ')[1].rstrip().rstrip(';'))
    opened = {int(x) for x in re.search(r'UNLOCKED\s*=\s*\{([^}]*)\}', (L/'aquellavez/build.py').read_text(encoding='utf8'))[1].split(',')}
    av = [c for c in old['cursos'] if c['id'] == 'aquellavez'][0]['units']
    B = GH+'aquellavez/'
    add('aquellavez','es','manual','Aquella vez','A1–A2',B,img(L/'aquellavez/img/651-12.jpg','aquellavez'),
        [u(x['title'], B+x['link'], open=x['n'] in opened, n=x['n']) for x in av] + [u('Test final', B+'test-final.html', extra=1), u('Curiosidades', B+'curiosidades.html', extra=1), u('Entrevista', B+'entrevista.html', extra=1)],
        ['Manual de español para extranjeros: diez unidades con personajes, diálogos y pequeñas historias.','Учебник испанского для иностранцев: десять уроков с героями, диалогами и маленькими историями.','Manuale di spagnolo per stranieri: dieci unità con personaggi, dialoghi e piccole storie.','A Spanish textbook for foreigners: ten units with characters, dialogues and short stories.'])
    B = GH+'aquellavez2.1/'
    def ti(f): return text(re.search(r'<title>([^<]*)', (L/f).read_text(encoding='utf8'))[1]).split(' · ')
    add('aquellavez2','es','manual','Aquella vez 2','',B,img(L/'aquellavez2.1/img/portada-libro.jpg','aquellavez2'),
        [u(ti(f'aquellavez2.1/unidad{n}.html')[1], B+f'unidad{n}.html', n=n) for n in (1,2)],
        ['La continuación: historias y cultura del mundo hispano, con ejercicios que se corrigen solos.','Продолжение: истории и культура испаноязычного мира, упражнения с автопроверкой.','Il seguito: storie e cultura del mondo ispanico, con esercizi che si correggono da soli.','The sequel: stories and Hispanic culture, with self-correcting exercises.'])
    B = GH+'ciaoamore1/'
    c1 = ev('ciaoamore1/', '({u:UNITS.map(x=>({n:x.n,t:x.sections.slice(0,3).map(s=>s.title).join(" · "),s:x.novel||""})),l:(typeof LOCKED_UNITS!=="undefined"?LOCKED_UNITS:[]).map(x=>({n:x.n,t:x.title||""}))})')
    add('ciao1','it','manual','Ciao, amore! 1','A1',B,img(L/'ciaoamore1/img/cover.webp','ciao1'),
        [u(x['t'], B+f"#/u{x['n']}", x['s'], n=x['n']) for x in c1['u']] + [u(x['t'] or '…', B, open=False, n=x['n']) for x in c1['l']],
        ['Italiano desde cero con Roberto y Natalia, entre Venecia, Florencia y Roma.','Итальянский с нуля с Роберто и Натальей: Венеция, Флоренция, Рим.','L’italiano da zero con Roberto e Natalia, tra Venezia, Firenze e Roma.','Italian from scratch with Roberto and Natalia, across Venice, Florence and Rome.'])
    B = GH+'ciao/'
    c2 = ev('ciao/', 'CIAO.units.map(x=>({n:x.n,p:x.place,s:(x.temi||[]).join(" · "),a:!!x.available}))')
    add('ciao2','it','manual','Ciao, amore! 2','',B,img(L/'ciao/assets/covers/cover.webp','ciao2'),
        [u(x['p'], B+f"unit.html?u={x['n']}", x['s'], x['a'], n=x['n'], test=B+f"quiz.html?u={x['n']}") for x in c2],
        ['Nivel intermedio: diez unidades, de Venecia a la Toscana, con un test al final de cada una.','Средний уровень: десять уроков от Венеции до Тосканы, с тестом в конце каждого.','Livello intermedio: dieci unità, da Venezia alla Toscana, ognuna con il suo test.','Intermediate level: ten units from Venice to Tuscany, each with a test.'])
    B = GH+'ciao3/'
    c3 = ev('ciao3/', 'CIAO_UNITS.slice().sort((a,b)=>a.n-b.n).map(x=>({n:x.n,t:x.title,s:x.topics}))')
    mx = int(re.search(r'MAX_OPEN_UNIT\s*=\s*(\d+)', (L/'ciao3/js/app.js').read_text(encoding='utf8'))[1])
    add('ciao3','it','manual','Ciao, amore! 3','B1',B,img(L/'ciao3/assets/img/u01-cover.jpg','ciao3'),
        [u(x['t'], B, x['s'], x['n'] <= mx, n=x['n']) for x in c3],
        ['Italiano B1: ciudades, etruscos y las novelas de Roberto Fader, lección por lección.','Итальянский B1: города, этруски и романы Роберто Фадера, урок за уроком.','Italiano B1: città, etruschi e i romanzi di Roberto Fader, lezione dopo lezione.','Italian B1: cities, Etruscans and Roberto Fader’s novels, lesson by lesson.'])
    # ── Ti propongo una preposizione ──
    B = GR+'preposiciones/'
    PR = [('A e IN: ciudades, países, islas','A e IN: città, paesi, isole','A and IN: cities, countries, islands'),
        ('DI: de quién, de dónde, de qué','DI: di chi, di dove, di che cosa','DI: whose, from where, about what'),
        ('DA: de dónde, en casa de quién','DA: da dove, da chi','DA: from where, at whose place'),
        ('Lugares habituales y transportes','Luoghi abituali e mezzi di trasporto','Everyday places and transport'),
        ('CON y SENZA','CON e SENZA','CON and SENZA'),
        ('PER: para quién, para qué, por qué','PER: per chi, per che cosa, perché','PER: for whom, what for, why'),
        ('SU, TRA y FRA','SU, TRA e FRA','SU, TRA and FRA'),
        ('Repaso: las preposiciones simples','Ripasso: le preposizioni semplici','Review: simple prepositions'),
        ('A y DI con artículo','A e DI con l’articolo','A and DI with the article'),
        ('IN y SU con artículo','IN e SU con l’articolo','IN and SU with the article'),
        ('DA con artículo: dónde, adónde, de dónde','DA con l’articolo: dove e da dove','DA with the article: where, where to, where from'),
        ('Las preposiciones de tiempo','Le preposizioni di tempo','Prepositions of time'),
        ('DI y las cantidades','DI e le quantità','DI and quantities'),
        ('Dónde está: vicino a, davanti a…','Dov’è: vicino a, davanti a…','Where it is: vicino a, davanti a…'),
        ('Repaso: un caso con preposiciones','Ripasso: un giallo con le preposizioni','Review: a detective story with prepositions'),
        ('Verbo + A, DI + infinitivo','Verbo + A, DI + infinito','Verb + A, DI + infinitive'),
        ('Los verbos y sus preposiciones','I verbi e le loro preposizioni','Verbs and their prepositions'),
        ('DA: para qué sirve, cómo es','DA: a che cosa serve, com’è','DA: purpose and description'),
        ('Comparaciones y voz pasiva','Comparativi e passivo','Comparisons and the passive'),
        ('Pronombres, CUI, CI y NE','Pronomi, CUI, CI e NE','Pronouns, CUI, CI and NE'),
        ('Expresiones fijas','Espressioni fisse','Set expressions'),
        ('Los errores típicos','Gli errori tipici','Typical mistakes'),
        ('La carta de Roberto y el test final','La lettera di Roberto e il test finale','Roberto’s letter and the final test')]
    def pre(f): return re.search(r'title:"([^"]+)",ru:"([^"]+)"', (R/'preposiciones/content'/f).read_text(encoding='utf8')).groups()
    pu = []
    for n, (es, it, en) in enumerate(PR, 1):
        t, ru = pre(f'u{n:02}.js'); pu.append(u(t, B+f'#/u/{n}', n=n, subs={'es': es, 'ru': ru, 'it': it, 'en': en}))
    for f, k, es, it, en in (('p2-tabelle','tabelle','Las tablas principales','Le tabelle principali','The main tables'), ('p3-russo','russo','Del ruso al italiano','Dal russo all’italiano','From Russian to Italian'), ('p4-verbi','verbi','Diccionario de verbos con su preposición','Dizionario dei verbi con la loro preposizione','Dictionary of verbs with their prepositions')):
        t, ru = pre(f+'.js'); pu.append(u(t, B+'#/p/'+k, extra=1, subs={'es': es, 'ru': ru, 'it': it, 'en': en}))
    add('preposizioni','it','manual','Ti propongo una preposizione','A1–B1',B,img(R/'preposiciones/img/copertina.jpg','preposizioni'),pu,
        ['Las preposiciones italianas explicadas en ruso, de «sono a Roma» a «la donna di cui parlo», con una carta de amor.','Итальянские предлоги с объяснениями на русском: от «sono a Roma» до «la donna di cui parlo», и одно любовное письмо.','Le preposizioni italiane spiegate in russo, da «sono a Roma» a «la donna di cui parlo», con una lettera d’amore.','Italian prepositions explained in Russian, from “sono a Roma” to “la donna di cui parlo”, with a love letter.'])
    B = GH+'dc/'
    st = ev('dc/', 'OUTSIDERS.steps')
    add('outsiders','en','manual','Outsiders','',B,img(L/'dc/unit1/img/friends.jpg','outsiders',640),
        [u(x['title'], B+x['lessons'], x['label'], **({'test': B+x['test']} if x.get('test') else {}), **({'n': int(x['id'][4:])} if x['id'].startswith('unit') else {})) for x in st] + [u('Appendix: grammar and verbs', B+'appendix/index.html', extra=1), u('English Quest', B+'quest/index.html', extra=1)],
        ['Curso completo de inglés: Lucy, Natalia, Mark y Luis por Londres, con tests y un juego.','Полный курс английского: Люси, Наталья, Марк и Луис в Лондоне, с тестами и игрой.','Corso completo di inglese: Lucy, Natalia, Mark e Luis a Londra, con test e un gioco.','A complete English course: Lucy, Natalia, Mark and Luis in London, with tests and a game.'], wide=1)
    B = GH+'russo/'
    ru = ev('russo/', 'UNITS.map(x=>({n:x.n,t:x.ru,s:x.t}))')
    add('russo','ru','manual','Резонанс','A1',B,img(L/'russo/img/cover.webp','russo'), [u(x['t'], B, '', n=x['n'], subs=x['s']) for x in ru],
        ['Ruso para principiantes, con explicaciones en español, inglés y portugués.','Учебник русского для начинающих: объяснения на испанском, английском и португальском.','Russo per principianti, con spiegazioni in spagnolo, inglese e portoghese.','Russian for beginners, explained in Spanish, English and Portuguese.'], single=1)
    B = GH+'salvaje/'
    sr = ev('salvaje/', 'COURSE.units.map(x=>({id:x.id,num:x.num,t:x.title,es:x.es,ru:x.ru,l:x.lessons.length,k:(document.querySelector(\'[aria-labelledby="u-\'+x.id+\'"] a.node\')||{getAttribute(){return "#/"}}).getAttribute("href")}))')
    add('salvaje','sr','manual','Дивљи час','A1',B,img(L/'salvaje/img/m/m-0.webp','salvaje'), [u(re.sub(r'[*_]','',x['t']), B+x['k'], '', **({'n': int(x['id'])} if x['id'].isdigit() else {}), subs={'es': x['es'], 'ru': x['ru']}) for x in sr],
        ['Serbio con Natasha, Luis y el dragón de Belgrado. Explicaciones en español y ruso.','Сербский с Наташей, Луисом и белградским драконом. Объяснения на испанском и русском.','Serbo con Nataša, Luis e il drago di Belgrado. Spiegazioni in spagnolo e russo.','Serbian with Nataša, Luis and the dragon of Belgrade. Explained in Spanish and Russian.'])
    B = GH+'learn-czech/'
    cz = ev('learn-czech/', 'UNITS.map((x,i)=>({n:x.n,t:x.title,en:x.sub,es:TR.es[x.n].sub,ru:TR.ru[x.n].sub}))')
    add('czech','cs','manual','Learn Czech','A1',B,img(L/'learn-czech/img/covers/podzemni-tajemstvi.jpg','czech'), [u(x['t'], B, '', n=x['n'], subs={k: x[k] for k in ('es','ru','en')}) for x in cz],
        ['Checo en diez unidades con Jana, Lucie, Luis y Mark, los personajes de mis novelas praguenses.','Чешский за десять уроков с Яной, Люцией, Луисом и Марком, героями пражских романов.','Ceco in dieci unità con Jana, Lucie, Luis e Mark, i personaggi dei romanzi praghesi.','Czech in ten units with Jana, Lucie, Luis and Mark from the Prague novels.'], single=1)

    # ── Italiano: otros materiales ──
    B = GH+'Impariamo/'; s = (L/'Impariamo/index.html').read_text(encoding='utf8')
    links = dict((h, text(t)) for h, t in reversed(re.findall(r'<a[^>]*href="((?:lezione|romanzo)-\d+\.html)"[^>]*>(.*?)</a>', s, re.S)))
    add('impariamo','it','curso','Impariamo','A1',B,img(L/'Impariamo/img/copertina-5.jpg','impariamo'),
        [u(re.sub(r'^\d+ · ', '', links[f'lezione-{n:02d}.html']), B+f'lezione-{n:02d}.html', n=n) for n in range(1,11)] + [u('Scheda dei personaggi', B+'personaggi.html', extra=1), u('Carta di Sinea', B+'carta.html', extra=1)],
        ['Diez lecciones de italiano A1 para quienes hablan ruso.','Десять уроков итальянского A1 для русскоязычных.','Dieci lezioni di italiano A1 per russofoni.','Ten A1 Italian lessons for Russian speakers.'])
    NV = [('Le maschere di Sinea','A1',''),('Amore in biblioteca','B1–B2','-2'),('Ladro di cuori','A1–A2','-3'),('La squadra invincibile','A1–A2','-4'),('Il presepe di Martina','A1','-5'),('Natale a Roma','A1','-6')]
    for n, (t, lv, c) in enumerate(NV, 1):
        f = (L/f'Impariamo/romanzo-{n}.html').read_text(encoding='utf8'); seen = []; us = []
        for h, tx in re.findall(r'<a[^>]*href="((?:capitolo|amore|ladro|squadra|presepe|roma)-\d+\.html)"[^>]*>(.*?)</a>', f, re.S):
            if h in seen: continue
            seen.append(h); page = (L/'Impariamo'/h).read_text(encoding='utf8'); h1 = re.search(r'<h1[^>]*>(.*?)</h1>', page, re.S)
            us.append(u(text(h1[1]) if h1 else text(tx), B+h, n=len(us)+1))
        add(f'imp-{n}','it','lectura',t,lv,B+f'romanzo-{n}.html',img(L/f'Impariamo/img/copertina{c}.jpg',f'imp-{n}'),us,
            ['Novela de «Impariamo», con ayudas en ruso.','Роман из «Impariamo» с подсказками на русском.','Romanzo di «Impariamo», con aiuti in russo.','A novel from “Impariamo”, with help in Russian.'])
    B = GH+'italianoconroberto/'
    add('conroberto','it','curso','Italiano con Roberto','A1–B2',B,img(L/'italianoconroberto/novels/maschera-di-venezia/cover.jpg','conroberto'),
        [u('I corsi', B+'#/corsi'), u('I romanzi', B+'#/romanzi'), u('Test', B+'#/test'), u('La musica italiana oggi', B+'lezioni/musica-italiana/'), u('Michelangelo Buonarroti', B+'lezioni/michelangelo/', 'A2'), u('Maschera di Venezia', B+'interattivi/maschera-di-venezia/'), u('Il treno fantasma', B+'interattivi/treno-fantasma/')],
        ['Todo mi italiano en un sitio: cursos, novelas para estudiar, tests, cultura y canciones.','Весь мой итальянский на одном сайте: курсы, романы, тесты, культура и песни.','Tutto il mio italiano in un sito: corsi, romanzi, test, cultura e canzoni.','All my Italian in one site: courses, novels to study, tests, culture and songs.'])
    add('treno','it','lectura','Il Treno Fantasma (interattivo)','A1–A2',GH+'trenofantasma2/',img(L/'litmir/novels/il-treno-fantasma/cover.jpg','treno'),[],
        ['Novela interactiva: veinte capítulos con misterio, amor y gramática.','Интерактивный роман: двадцать глав с тайной, любовью и грамматикой.','Romanzo interattivo: venti capitoli tra mistero, amore e grammatica.','An interactive novel: twenty chapters of mystery, love and grammar.'])
    add('canzoni','it','clase','Итальянское настроение','',GH+'animaitaliana/',img(L/'animaitaliana/assets/images/onde-amore.jpg','canzoni'),[],
        ['Dieciséis canciones para escuchar, leer y cantar en italiano.','Шестнадцать песен: слушать, читать и петь по-итальянски.','Sedici canzoni da ascoltare, leggere e cantare in italiano.','Sixteen songs to listen to, read and sing in Italian.'])

    # ── Clases sueltas ──
    I = R
    for id, lg, t, lv, c, d in [
      ('esp','es','Abecedario, diálogos y profesiones','A1','esp/assets/img/robert-julieta.jpg',['Clase interactiva basada en «Aquella vez», con traducción al ruso.','Интерактивный урок по «Aquella vez» с переводом на русский.','Lezione interattiva basata su «Aquella vez», con traduzione in russo.','An interactive lesson based on “Aquella vez”, with Russian translation.']),
      ('vamos','es','¡Vamos, Argentina!','',None,['Aula interactiva rioplatense: mate, zorro, puma y ejercicios que guardan el progreso.','Интерактивный аргентинский класс: мате, лис, пума и упражнения с сохранением прогресса.','Aula interattiva argentina: mate, volpe, puma ed esercizi che salvano i progressi.','An Argentine interactive classroom: mate, fox, puma and exercises that save progress.']),
      ('manana','es','Mañana siempre es mejor','','manana/assets/img/hero.jpg',['Una canción para practicar español: letra, imágenes y ejercicios.','Песня для практики испанского: текст, картинки и упражнения.','Una canzone per praticare lo spagnolo: testo, immagini ed esercizi.','A song to practise Spanish: lyrics, pictures and exercises.']),
      ('info','es','El mundo informático','','info/assets/images/programador.jpg',['Programadores, nómades digitales y peligros de la red: lectura y actividades.','Программисты, цифровые кочевники и опасности сети: чтение и задания.','Programmatori, nomadi digitali e pericoli della rete: lettura e attività.','Programmers, digital nomads and online dangers: reading and activities.']),
      ('ia','es','La inteligencia artificial','A2','ia/assets/img/estudiar-con-ia.png',['Texto breve, vocabulario, gramática y conversación sobre la IA.','Короткий текст, лексика, грамматика и разговор об ИИ.','Testo breve, lessico, grammatica e conversazione sull’IA.','A short text, vocabulary, grammar and conversation about AI.']),
      ('futuro','es','Futuro imperfecto','A2–B1','futuro/assets/img/02-viajaremos-mar.png',['Planes, pronósticos y predicciones: gramática, textos y ejercicios.','Планы, прогнозы и предсказания: грамматика, тексты и упражнения.','Piani, previsioni e predizioni: grammatica, testi ed esercizi.','Plans, forecasts and predictions: grammar, texts and exercises.']),
      ('future','en','A Man from the Future: English practice','','future/assets/img/chapter-1.jpg',['Capítulos ilustrados con vocabulario y ejercicios.','Иллюстрированные главы с лексикой и упражнениями.','Capitoli illustrati con lessico ed esercizi.','Illustrated chapters with vocabulary and exercises.']),
      ('oge','ru','ОГЭ 2026: русский язык','',None,['Test de entrenamiento para el examen escolar ruso: 20 preguntas.','Тренировочный тест: 20 заданий с проверкой.','Test di allenamento per l’esame scolastico russo: 20 domande.','A practice test for the Russian school exam: 20 questions.'])]:
        add('c-'+id,lg,'clase',t,lv,GR+id+'/',img(R/c,'c-'+id) if c else None,[],d)

    # ── Lecturas de LitFader (novelas marcadas «study») ──
    HID = set(re.findall(r'"([a-z]+)"', re.search(r'HIDDEN_LANGS\s*=\s*\[([^\]]*)', (L/'litmir/index.html').read_text(encoding='utf8'))[1]))
    for n in json.loads((L/'litmir/novels/catalog.json').read_text(encoding='utf8'))['novels']:
        if not n.get('study') or n['lang'] in HID or n.get('hidden') or n.get('unlisted'): continue
        k = 0; us = []
        for i, c in enumerate(n['chapters'], 1):
            lab = c.get('label'); k += 0 if lab else 1
            seg = str(k)
            if lab: seg = 'extra-%d' % sum(1 for z in n['chapters'][:i] if z.get('label'))
            us.append(u(c.get('title') or f'{k}', GH+f"litmir/#/{n['slug']}/{seg}", lab or '', **({} if lab else {'n': k})))
        add('n-'+n['slug'],n['lang'],'lectura',n['title'],'',GH+f"litmir/#/{n['slug']}",img(L/'litmir'/n['cover'],'n-'+n['slug']),us,n.get('description') or '', **({'adult': 1} if n.get('adult') else {}))

    # ── Arte, música y baile ──
    B = GH+'dibujo/'
    db = ev('dibujo/', '({m:MODULES.map(x=>({id:x.id,t:x.title})),l:LESSONS.map(x=>({id:x.id,m:x.module,t:x.title}))})')
    mo = {x['id']: x['t'] for x in db['m']}; order = [x['id'] for x in db['m']]
    db['l'].sort(key=lambda x: order.index(x['m']))
    add('dibujo','arte','curso','Aprendé a dibujar','',B,img(L/'dibujo/img/lecciones/cervantes.webp','dibujo',480),
        [u(x['t']['es'], B+'#/leccion/'+x['id'], '', n=i, ts=x['t'], subs=mo[x['m']]) for i, x in enumerate(db['l'], 1)],
        ['Lecciones de dibujo paso a paso: formas, luz, paisajes y retratos. En español y ruso.','Уроки рисования шаг за шагом: формы, свет, пейзажи и портреты. На испанском и русском.','Lezioni di disegno passo passo: forme, luce, paesaggi e ritratti. In spagnolo e russo.','Step-by-step drawing lessons: shapes, light, landscapes and portraits. In Spanish and Russian.'], wide=1)
    add('piano','arte','curso','Aprendé piano','',GH+'Compositor/piano.html',None,[],
        ['Piano con mi música, en cuatro niveles y con notas que caen.','Фортепиано под мою музыку: четыре уровня и падающие ноты.','Pianoforte con la mia musica, in quattro livelli e con le note che cadono.','Piano with my music, in four levels with falling notes.'])
    add('baile','arte','curso','Baila con Alicia','',GH+'baile/',None,[],
        ['Aprendé a bailar con una bailarina en 3D, en tres niveles y con cámara lenta.','Учитесь танцевать с 3D-танцовщицей: три уровня и замедление.','Impara a ballare con una ballerina in 3D, in tre livelli e al rallentatore.','Learn to dance with a 3D dancer, in three levels and slow motion.'])
    add('pizarra','arte','herramienta','Pizarra','',GH+'pizarra/',None,[],
        ['Pizarra con modo clase, para dibujar y explicar en vivo.','Доска с режимом урока, чтобы рисовать и объяснять.','Lavagna con modalità lezione, per disegnare e spiegare dal vivo.','A whiteboard with class mode, to draw and explain live.'])
    b.close()

# ── Lecciones LitFader (se copian: teoría y práctica se abren dentro de Educar) ──
shutil.rmtree('learn', ignore_errors=True)
cat = json.loads((L/'litmir/learn/catalog.json').read_text(encoding='utf8')); keep = []
nov = {n['slug']: n for n in json.loads((L/'litmir/novels/catalog.json').read_text(encoding='utf8'))['novels']}
for c in cat['courses']:
    if c['lang'] in HID: continue
    shutil.copytree(L/'litmir/learn'/c['lang'], pathlib.Path('learn')/c['lang'])
    for x in c['units'] + ([c['placement']] if c.get('placement') else []):
        s = x.get('image') or (nov.get(x.get('novel')) or {}).get('cover') or x['cover']
        nm = 'l-' + re.sub(r'[^a-z0-9]+', '-', s.lower())
        x['cover'] = img(L/'litmir'/s, nm, 300) or ''; x.pop('image', None)
        if x.get('novel') in nov: x['nt'] = nov[x['novel']]['title']
    keep.append(c)
miss = set()
for f in pathlib.Path('learn').rglob('*'):
    if f.suffix == '.jpg':
        im = Image.open(f).convert('RGB'); im.thumbnail((720,720)); im.save(f, quality=72)
    if f.suffix in ('.md', '.json'):
        s = f.read_text(encoding='utf8')
        def rep(m):
            q = L/'litmir'/m[0]
            if not q.exists() and 'cover' in m[0]:
                sl = m[0].split('/')[1]; q = L/'litmir'/nov[sl]['cover'] if sl in nov and nov[sl].get('cover') else q
            if not q.exists(): miss.add(m[0]); return m[0]
            return img(q, 'l-' + re.sub(r'[^a-z0-9]+', '-', m[0].lower()), 640).replace('img/', 'learn/img/') if not m[0].startswith('learn/') else m[0]
        s2 = re.sub(r'(?:novels|characters)/[\w./-]+\.(?:jpg|png|webp)', rep, s)
        if s2 != s: f.write_text(s2, encoding='utf8')
pathlib.Path('learn/img').mkdir(exist_ok=True)
for f in set(re.findall(r'learn/img/([\w.-]+)', ' '.join(f.read_text(encoding='utf8') for f in pathlib.Path('learn').rglob('*') if f.suffix in ('.md','.json')))): shutil.copy(OUT/f, 'learn/img/'+f)
print('faltan', miss)
for f in OUT.glob('*.webp'):
    im = Image.open(f).convert('RGB'); im.thumbnail((360, 720)); im.save(f, quality=70, method=6)
json.dump({'materials': M, 'courses': keep}, open('data/catalogo.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
for m in M: print(m['lang'], m['type'], m['id'], '|', m['title'], '|', m['level'], len(m['units']), 'cerradas', sum(1 for x in m['units'] if x.get('closed')))

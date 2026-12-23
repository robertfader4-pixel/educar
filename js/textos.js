/* Textos de la interfaz en los cuatro idiomas del sitio: español, ruso, italiano, inglés */
const LANGS = ["es","ru","it","en"];
const NAMES = { /* idioma que se estudia: [propio, es, ru, it, en] */
  es:["Español","Español","Испанский","Spagnolo","Spanish"], it:["Italiano","Italiano","Итальянский","Italiano","Italian"], en:["English","Inglés","Английский","Inglese","English"],
  ru:["Русский","Ruso","Русский","Russo","Russian"], sr:["Српски","Serbio","Сербский","Serbo","Serbian"], cs:["Čeština","Checo","Чешский","Ceco","Czech"],
  fr:["Français","Francés","Французский","Francese","French"], pt:["Português","Portugués","Португальский","Portoghese","Portuguese"], tr:["Türkçe","Turco","Турецкий","Turco","Turkish"],
  eo:["Esperanto","Esperanto","Эсперанто","Esperanto","Esperanto"], isv:["Medžuslovjansky","Interslavo","Межславянский","Interslavo","Interslavic"]
};
const TX = {
  es:{ sections:"Secciones", home:"Todos los materiales", langsH:"Idiomas", moreH:"Más", readings:"Novelas para estudiar", classes:"Clases sueltas", art:"Dibujo, música y pizarra", mine:"Mis materiales",
    sub:"Mis manuales, cursos, novelas para estudiar y clases, en un solo lugar. Elegí uno y entrá a sus unidades.", search:"Buscar: unidad, tema, manual…", none:"No encontré nada con esas palabras. Probá con otra.",
    byType:"Por tipo", byLang:"Por idioma", manual:"Manuales", curso:"Cursos", lf:"Lecciones con teoría y práctica", lecturaS:"Novela", claseS:"Clase", manualS:"Manual", cursoS:"Curso", herramientaS:"Herramienta",
    units:n=>n===1?"1 unidad":n+" unidades", chapters:n=>n===1?"1 capítulo":n+" capítulos", lessons:n=>n===1?"1 lección":n+" lecciones", contents:"Contenido", extras:"Además", start:"Empezar", cont:"Continuar", enter:"Entrar", open:"Abrir en su sitio ↗", fav:"☆ Guardar", faved:"★ Guardado",
    closed:"Todavía cerrada", test:"Test", all:"← ", prev:"Anterior", next:"Siguiente", done:"Marcar como hecha", undone:"✓ Hecha", single:"Este curso se abre siempre por su portada: ahí se elige la unidad.",
    last:"Seguí donde dejaste", favs:"Guardados", started:"Empezados", emptyMine:"Todavía no hay nada acá. Entrá a un material o guardalo con ☆ y aparece en esta página.", novelBy:"Por Luis Fader", outside:"Se abre en su sitio, en otra pestaña.",
    style:"Estilo", styles:"Color", font:"Letra", size:"Tamaño del texto", view:"Tarjetas", fonts:["Clásica","Moderna","Manuscrita"], views:["Portadas","Lista"], themes:["LitFader","Sepia","Noche","Pizarra","Cuaderno","Vino","Laguna"], close:"Cerrar",
    foot:"Educar · Materiales de Luis Fader, Robert Fader y Roberto Fader", portal:"La casa de Luis Fader", results:n=>n===1?"1 resultado":n+" resultados", lfsub:"Cada lección tiene su teoría y sus ejercicios, y se hacen acá mismo." },
  ru:{ sections:"Разделы", home:"Все материалы", langsH:"Языки", moreH:"Ещё", readings:"Романы для учёбы", classes:"Отдельные уроки", art:"Рисунок, музыка и доска", mine:"Мои материалы",
    sub:"Мои учебники, курсы, романы для учёбы и уроки в одном месте. Выберите материал и откройте нужный урок.", search:"Поиск: урок, тема, учебник…", none:"Ничего не найдено. Попробуйте другое слово.",
    byType:"По типу", byLang:"По языкам", manual:"Учебники", curso:"Курсы", lf:"Уроки с теорией и практикой", lecturaS:"Роман", claseS:"Урок", manualS:"Учебник", cursoS:"Курс", herramientaS:"Инструмент",
    units:n=>n+" "+plural(n,["урок","урока","уроков"]), chapters:n=>n+" "+plural(n,["глава","главы","глав"]), lessons:n=>n+" "+plural(n,["урок","урока","уроков"]), contents:"Содержание", extras:"Дополнительно", start:"Начать", cont:"Продолжить", enter:"Открыть", open:"Открыть на своём сайте ↗", fav:"☆ Сохранить", faved:"★ Сохранено",
    closed:"Пока закрыт", test:"Тест", all:"← ", prev:"Назад", next:"Дальше", done:"Отметить как пройденный", undone:"✓ Пройдено", single:"Этот курс всегда открывается с обложки: урок выбирается там.",
    last:"Продолжить с того же места", favs:"Сохранённые", started:"Начатые", emptyMine:"Здесь пока пусто. Откройте материал или сохраните его кнопкой ☆, и он появится на этой странице.", novelBy:"Автор: Луис Фадер", outside:"Откроется на своём сайте, в новой вкладке.",
    style:"Стиль", styles:"Цвет", font:"Шрифт", size:"Размер текста", view:"Карточки", fonts:["Классический","Современный","Рукописный"], views:["Обложки","Список"], themes:["ЛитФадер","Сепия","Ночь","Доска","Тетрадь","Вино","Лагуна"], close:"Закрыть",
    foot:"Educar · Материалы Луиса Фадера, Роберта Фадера и Роберто Фадера", portal:"Дом Луиса Фадера", results:n=>"Найдено: "+n, lfsub:"В каждом уроке есть теория и упражнения, всё прямо здесь." },
  it:{ sections:"Sezioni", home:"Tutti i materiali", langsH:"Lingue", moreH:"Altro", readings:"Romanzi per studiare", classes:"Lezioni singole", art:"Disegno, musica e lavagna", mine:"I miei materiali",
    sub:"I miei manuali, corsi, romanzi per studiare e lezioni in un solo posto. Scegline uno ed entra nelle sue unità.", search:"Cerca: unità, tema, manuale…", none:"Nessun risultato. Prova con un’altra parola.",
    byType:"Per tipo", byLang:"Per lingua", manual:"Manuali", curso:"Corsi", lf:"Lezioni con teoria e pratica", lecturaS:"Romanzo", claseS:"Lezione", manualS:"Manuale", cursoS:"Corso", herramientaS:"Strumento",
    units:n=>n===1?"1 unità":n+" unità", chapters:n=>n===1?"1 capitolo":n+" capitoli", lessons:n=>n===1?"1 lezione":n+" lezioni", contents:"Contenuto", extras:"Inoltre", start:"Comincia", cont:"Continua", enter:"Entra", open:"Apri nel suo sito ↗", fav:"☆ Salva", faved:"★ Salvato",
    closed:"Ancora chiusa", test:"Test", all:"← ", prev:"Precedente", next:"Successiva", done:"Segna come fatta", undone:"✓ Fatta", single:"Questo corso si apre sempre dalla copertina: l’unità si sceglie lì.",
    last:"Riprendi da dove eri", favs:"Salvati", started:"Iniziati", emptyMine:"Qui non c’è ancora niente. Entra in un materiale o salvalo con ☆ e comparirà in questa pagina.", novelBy:"Di Luis Fader", outside:"Si apre nel suo sito, in un’altra scheda.",
    style:"Stile", styles:"Colore", font:"Carattere", size:"Dimensione del testo", view:"Schede", fonts:["Classico","Moderno","A mano"], views:["Copertine","Elenco"], themes:["LitFader","Seppia","Notte","Lavagna","Quaderno","Vino","Laguna"], close:"Chiudi",
    foot:"Educar · Materiali di Luis Fader, Robert Fader e Roberto Fader", portal:"La casa di Luis Fader", results:n=>n===1?"1 risultato":n+" risultati", lfsub:"Ogni lezione ha la sua teoria e i suoi esercizi, e si fa tutto qui." },
  en:{ sections:"Sections", home:"All materials", langsH:"Languages", moreH:"More", readings:"Novels to study", classes:"Single lessons", art:"Drawing, music and whiteboard", mine:"My materials",
    sub:"My textbooks, courses, novels to study and lessons in one place. Pick one and go into its units.", search:"Search: unit, topic, textbook…", none:"Nothing matches those words. Try another.",
    byType:"By type", byLang:"By language", manual:"Textbooks", curso:"Courses", lf:"Lessons with theory and practice", lecturaS:"Novel", claseS:"Lesson", manualS:"Textbook", cursoS:"Course", herramientaS:"Tool",
    units:n=>n===1?"1 unit":n+" units", chapters:n=>n===1?"1 chapter":n+" chapters", lessons:n=>n===1?"1 lesson":n+" lessons", contents:"Contents", extras:"Also", start:"Start", cont:"Continue", enter:"Open", open:"Open on its own site ↗", fav:"☆ Save", faved:"★ Saved",
    closed:"Not open yet", test:"Test", all:"← ", prev:"Previous", next:"Next", done:"Mark as done", undone:"✓ Done", single:"This course always opens on its cover page: choose the unit there.",
    last:"Pick up where you left off", favs:"Saved", started:"Started", emptyMine:"Nothing here yet. Open a material or save it with ☆ and it will show up on this page.", novelBy:"By Luis Fader", outside:"Opens on its own site, in another tab.",
    style:"Style", styles:"Colour", font:"Lettering", size:"Text size", view:"Cards", fonts:["Classic","Modern","Handwritten"], views:["Covers","List"], themes:["LitFader","Sepia","Night","Chalkboard","Notebook","Wine","Lagoon"], close:"Close",
    foot:"Educar · Materials by Luis Fader, Robert Fader and Roberto Fader", portal:"The house of Luis Fader", results:n=>n===1?"1 result":n+" results", lfsub:"Every lesson has its theory and exercises, all done right here." }
};
const LEARN_T = {
  ru:{help:"Объяснения на языке:", unit:"Урок", theory:"Теория", practice:"Практика", go:"Начать урок", done:"Пройдено", start:"Пройти тест", toPractice:"Перейти к практике →", practiceNote:"Закрепите урок в интерактивных упражнениях: с озвучкой, подсказками и баллами.", novel:"Герои урока из романа"},
  es:{help:"Explicaciones en:", unit:"Unidad", theory:"Teoría", practice:"Práctica", go:"Empezar la unidad", done:"Completada", start:"Hacer la prueba", toPractice:"Ir a la práctica →", practiceNote:"Afianzá la unidad con ejercicios interactivos: con audio, pistas y puntos.", novel:"Personajes de la novela"},
  en:{help:"Explanations in:", unit:"Unit", theory:"Theory", practice:"Practice", go:"Start the unit", done:"Completed", start:"Take the test", toPractice:"Go to practice →", practiceNote:"Reinforce the unit with interactive exercises: audio, hints and points.", novel:"Characters from the novel"}
};
function plural(n,f){const a=n%10,b=n%100;return a===1&&b!==11?f[0]:a>=2&&a<=4&&(b<10||b>=20)?f[1]:f[2]}

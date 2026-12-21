/**
 * Knowledge base for the "Ask Rooted" assistant.
 *
 * No paid AI API is used: each entry lists keywords (English, Russian and Uzbek stems)
 * and a prepared answer in English and Russian. The assistant picks the entry whose
 * keywords match the visitor's question best. Edit answers here to change what it says.
 *
 * Placeholders in {curly braces} are replaced with live numbers from the database:
 * {totalTrees}, {aliveTrees}, {survivalRate}, {totalSpecies}, {totalUpdates}.
 */

export interface AssistantEntry {
  id: string;
  /** Short question shown as a suggestion chip. */
  question: { en: string; ru: string };
  /** Lower-case word stems. A word in the question matches if it starts with a stem. */
  keywords: string[];
  /** Score per matched keyword (default 1). Lower it for very general topics. */
  weight?: number;
  answer: { en: string; ru: string };
}

export const assistantGreeting = {
  en: "Hi! I'm the Rooted assistant. Ask me anything about the project: how tree passports work, how we scale to millions of trees, how we avoid duplicates, or who we are.",
  ru: "Привет! Я помощник Rooted. Спросите что угодно о проекте: как работают паспорта деревьев, как мы масштабируемся на миллионы деревьев, как избегаем дубликатов и кто мы.",
};

export const assistantFallback = {
  en: "I don't have a prepared answer for that yet. Try one of the suggested questions below, or write to the Frozen Horse House team on the Contact page.",
  ru: "На этот вопрос у меня пока нет готового ответа. Попробуйте один из предложенных вопросов ниже или напишите команде Frozen Horse House на странице Contact.",
};

export const assistantEntries: AssistantEntry[] = [
  {
    id: "what",
    question: { en: "What is Rooted?", ru: "Что такое Rooted?" },
    keywords: ["rooted", "about", "idea", "project", "passport", "explain", "такое", "проект", "иде", "паспорт", "объясн", "loyiha", "pasport"],
    weight: 0.6,
    answer: {
      en: "Rooted is a tree passport system built by the student team Frozen Horse House in Tashkent. Every tree we plant or restore gets a permanent ID (like PLAORI-2025-0001), a QR tag and a public page with its full health history. Volunteers update it from a phone during seasonal check-ups, so we measure how many trees actually survive, not just how many were planted.",
      ru: "Rooted — это система паспортов деревьев, которую сделала студенческая команда Frozen Horse House в Ташкенте. Каждое посаженное или восстановленное дерево получает постоянный ID (например, PLAORI-2025-0001), QR-бирку и публичную страницу с полной историей здоровья. Волонтёры обновляют её с телефона во время сезонных проверок, поэтому мы измеряем, сколько деревьев реально выжило, а не только сколько посадили.",
    },
  },
  {
    id: "scale",
    question: { en: "There are billions of trees. How can you scale?", ru: "Деревьев миллиарды. Как вы масштабируетесь?" },
    keywords: ["in the world", "в мире", "billion", "million", "scale", "scaling", "every", "world", "миллиард", "миллион", "масштаб", "весь", "мир", "milliard", "million", "hamma", "dunyo"],
    answer: {
      en: "We don't try to register every tree on Earth by hand. Trees that are already mapped come automatically from OpenStreetMap, an open world database with millions of trees (almost 7,000 in Tashkent alone), and appear on our map as grey 'known' dots. A satellite layer shows tree cover across the whole planet, covering the roughly three trillion trees on Earth at forest level. Our team only registers NEW trees: ones we plant or restore and start monitoring. When a volunteer adds a tree, the system automatically checks if it already exists nearby. One volunteer can register a tree in under a minute from a phone, with GPS filled in automatically, so the work grows with the number of volunteers, schools and mahallas, not with the number of admins.",
      ru: "Мы не пытаемся вручную занести все деревья планеты. Уже известные деревья автоматически подтягиваются из OpenStreetMap — открытой мировой базы, где отмечены миллионы деревьев (почти 7 000 только в Ташкенте), и показываются на нашей карте серыми точками. Спутниковый слой показывает лесной покров всей планеты, где растут около трёх триллионов деревьев. Наша команда регистрирует только НОВЫЕ деревья: те, что мы сажаем или восстанавливаем и берём под наблюдение. Когда волонтёр добавляет дерево, система сама проверяет, нет ли его уже рядом. Один волонтёр регистрирует дерево с телефона меньше чем за минуту, GPS подставляется сам, поэтому работа растёт вместе с числом волонтёров, школ и махаллей, а не админов.",
    },
  },
  {
    id: "duplicates",
    question: { en: "How do you avoid registering the same tree twice?", ru: "Как вы избегаете дубликатов?" },
    keywords: ["duplicate", "twice", "same", "again", "already", "exist", "check", "verify", "new", "дубл", "дважды", "тот же", "повтор", "уже", "существ", "провер", "нов", "takror", "ikki", "tekshir"],
    answer: {
      en: "It's automatic. When a volunteer places a new tree on the map, Rooted instantly searches 25 meters around the pin: in our own passport database and in OpenStreetMap. If a Rooted passport is within 5 meters, the form warns 'this tree probably already has a passport' and links to it, and the server refuses to save a second passport unless the volunteer confirms on site that it's a different tree. If OpenStreetMap already knows a tree there, the volunteer sees that they're giving an existing tree its first passport.",
      ru: "Автоматически. Когда волонтёр ставит новое дерево на карту, Rooted сразу ищет в радиусе 25 метров — в нашей базе паспортов и в OpenStreetMap. Если в пределах 5 метров уже есть паспорт Rooted, форма предупреждает «у этого дерева, вероятно, уже есть паспорт» и даёт ссылку на него, а сервер не сохранит второй паспорт, пока волонтёр не подтвердит на месте, что это другое дерево. Если OpenStreetMap уже знает дерево в этой точке, волонтёр видит, что выдаёт первый паспорт уже известному дереву.",
    },
  },
  {
    id: "government",
    question: { en: "How are you different from the official tree passport program?", ru: "Чем вы отличаетесь от государственной программы паспортов деревьев?" },
    keywords: ["government", "state", "official", "different", "differ", "unique", "competitor", "already", "hokim", "госуд", "государ", "официал", "отлич", "уникал", "конкурент", "хоким", "davlat", "farq", "hokimiyat"],
    answer: {
      en: "We're inspired by Uzbekistan's tree passport initiative and we complement it rather than compete. Our focus is what happens AFTER planting: regular check-ups by volunteers, a transparent health checklist, photos over time, and survival analytics by species, planting method and irrigation. Every tree page is public, so any neighbor can scan the QR tag and see how the tree is doing. Our data can be exported to CSV and shared with official registries and city greening teams.",
      ru: "Мы вдохновлены инициативой паспортизации деревьев в Узбекистане и дополняем её, а не конкурируем. Наш фокус — что происходит ПОСЛЕ посадки: регулярные проверки волонтёрами, прозрачный чек-лист здоровья, фото во времени и аналитика выживаемости по видам, способу посадки и поливу. Каждая страница дерева публичная: любой сосед может отсканировать QR-бирку и увидеть, как дерево себя чувствует. Данные выгружаются в CSV и могут передаваться в официальные реестры и городским службам озеленения.",
    },
  },
  {
    id: "accuracy",
    question: { en: "How do you make sure the data is accurate?", ru: "Как вы проверяете точность данных?" },
    keywords: ["accurate", "accuracy", "trust", "reliable", "fake", "wrong", "quality", "who checks", "data", "точн", "довер", "надёж", "надеж", "фейк", "ошиб", "качеств", "кто провер", "aniq", "ishonch", "sifat"],
    answer: {
      en: "Every update is saved with the date, GPS coordinates, the volunteer who made it, and photos. Health is graded with a transparent checklist (leaves, pests, damage, dieback, soil, water stress) that turns into a score, so two volunteers looking at the same tree get the same grade. Only logged-in team members can edit records, the full history is kept, and the coordinator can review and correct entries. Trees that look unhealthy or haven't been checked for 60+ days are flagged automatically.",
      ru: "Каждое обновление сохраняется с датой, GPS-координатами, автором и фотографиями. Здоровье оценивается по прозрачному чек-листу (листья, вредители, повреждения, усыхание, почва, нехватка воды), который превращается в баллы, поэтому два волонтёра у одного дерева получат одинаковую оценку. Редактировать записи могут только участники команды после входа, вся история сохраняется, координатор может проверять и исправлять записи. Деревья в плохом состоянии или без проверки 60+ дней система отмечает автоматически.",
    },
  },
  {
    id: "health",
    question: { en: "How does the health check work?", ru: "Как работает проверка здоровья?" },
    keywords: ["health", "sick", "disease", "grade", "score", "rubric", "checklist", "good", "poor", "critical", "здоров", "болез", "болеет", "оцен", "балл", "чек", "состоян", "sog", "kasal"],
    answer: {
      en: "Each check-up uses a simple checklist: leaf condition, pests or disease, visible damage, dieback, soil, and water stress. Each problem adds points: 0–1 points is Good, 2–4 Fair, 5–7 Poor, 8+ Critical. Every grade has its own color AND shape (circle, square, diamond, triangle), so it's readable even for color-blind people. The volunteer can override the suggestion if they see something the checklist misses.",
      ru: "Каждая проверка — это простой чек-лист: состояние листьев, вредители или болезни, видимые повреждения, усыхание, почва и нехватка воды. Каждая проблема добавляет баллы: 0–1 — хорошее, 2–4 — среднее, 5–7 — плохое, 8+ — критическое. У каждой оценки свой цвет И своя форма (круг, квадрат, ромб, треугольник), поэтому её видно даже людям с дальтонизмом. Волонтёр может изменить подсказку, если видит то, что чек-лист не учёл.",
    },
  },
  {
    id: "automation",
    question: { en: "What is automated in Rooted?", ru: "Что в Rooted автоматизировано?" },
    keywords: ["automat", "automatic", "auto", "manual", "ai", "smart", "автомат", "авто", "вручную", "умн", "ии", "avtomat"],
    answer: {
      en: "Quite a lot: tree IDs are generated automatically and never reused; QR codes are created for every passport; GPS is filled in from the phone; the health grade is calculated from the checklist; duplicates are detected automatically within 5 meters; already-known trees are pulled from OpenStreetMap; trees with poor health or 60+ days without a check-up are flagged; a watering list is built automatically from water-stress check-ups, neighbors' QR reports and the weather forecast; printable QR tags for all trees are generated in one click; and survival statistics and charts update live.",
      ru: "Многое: ID деревьев генерируются автоматически и никогда не повторяются; QR-код создаётся для каждого паспорта; GPS подставляется с телефона; оценка здоровья считается по чек-листу; дубликаты в радиусе 5 метров определяются автоматически; уже известные деревья подтягиваются из OpenStreetMap; деревья в плохом состоянии или без проверки 60+ дней отмечаются сами; список полива собирается автоматически из проверок, жалоб горожан по QR и прогноза погоды; QR-бирки для всех деревьев печатаются одной кнопкой; статистика выживаемости и графики обновляются в реальном времени.",
    },
  },
  {
    id: "numbers",
    question: { en: "How many trees do you have?", ru: "Сколько у вас деревьев?" },
    keywords: ["how many", "number", "count", "stats", "statistic", "registered", "survival", "rate", "alive", "сколько", "число", "количеств", "статист", "выжива", "живы", "nechta", "soni"],
    answer: {
      en: "Right now Rooted tracks {totalTrees} tree passports across {totalSpecies} species, with {totalUpdates} check-ups recorded. {aliveTrees} of those trees are alive today, a survival rate of {survivalRate}%. These numbers are calculated live from the database.",
      ru: "Сейчас в Rooted {totalTrees} паспортов деревьев {totalSpecies} видов и {totalUpdates} записанных проверок. Живы сегодня {aliveTrees} деревьев — выживаемость {survivalRate}%. Цифры считаются в реальном времени из базы данных.",
    },
  },
  {
    id: "qr",
    question: { en: "What happens when someone scans the QR tag?", ru: "Что будет, если отсканировать QR-бирку?" },
    keywords: ["qr", "scan", "tag", "label", "code", "phone", "бирк", "скан", "код", "метк", "телефон", "skaner", "yorliq"],
    answer: {
      en: "The QR tag opens the tree's public passport page on any phone, with no app needed. It shows the species, the tree ID, when it was planted, its latest health grade, height, photos and a growth chart. Personal data about volunteers is never shown publicly. If a tag gets damaged or stolen, it can be reprinted because the ID and GPS location stay in the database.",
      ru: "QR-бирка открывает публичную страницу паспорта дерева на любом телефоне, без приложения. Там видно вид, ID дерева, дату посадки, последнюю оценку здоровья, высоту, фото и график роста. Личные данные волонтёров никогда не показываются публично. Если бирку повредят или украдут, её можно перепечатать: ID и GPS-координаты остаются в базе.",
    },
  },
  {
    id: "water",
    question: { en: "Tashkent is short of water. How do you keep trees alive?", ru: "В Ташкенте не хватает воды. Как вы сохраняете деревья?" },
    keywords: ["water", "drought", "dry", "irrigat", "aryk", "drip", "shortage", "thirst", "вод", "полив", "засух", "сух", "арык", "капель", "нехват", "дефицит", "suv", "sug'or", "qurg'oq"],
    answer: {
      en: "We treat water as the scarcest resource, so Rooted waters smart, not more. 1) Every check-up records water stress and soil dryness, and the map automatically builds a 'Watering list': volunteers carry water only to trees that need it, with a walking route to each one, instead of watering everything on a fixed schedule; a live weather forecast raises a heat alert or tells them to skip a round before rain. 2) Every tree records its irrigation method (drip, aryk channel, hand watering, rain only), so our survival analytics show which method keeps trees alive with the least water. 3) We prefer drought-tolerant local species such as Zeravshan juniper, Caucasian hackberry and Sogdian ash, and we recommend mulch around the trunk to cut evaporation. 4) Drip lines and aryk channels are better than hoses because water goes straight to the roots.",
      ru: "Мы считаем воду самым дефицитным ресурсом, поэтому Rooted поливает умнее, а не больше. 1) При каждой проверке отмечается нехватка воды и сухость почвы, и карта автоматически собирает «Список полива»: волонтёры несут воду только к деревьям, которым она нужна, с пешим маршрутом к каждому, а не поливают всё подряд по расписанию; прогноз погоды предупреждает о жаре или советует пропустить полив перед дождём. 2) У каждого дерева записан способ полива (капельный, арык, вручную, только дождь), поэтому аналитика выживаемости показывает, какой способ сохраняет деревья с наименьшим расходом воды. 3) Мы выбираем засухоустойчивые местные виды: арчу зеравшанскую, каркас кавказский, ясень согдийский, и советуем мульчировать приствольный круг, чтобы снизить испарение. 4) Капельный полив и арыки лучше шланга: вода идёт прямо к корням.",
    },
  },
  {
    id: "citizens",
    question: { en: "Can ordinary people help without joining?", ru: "Могут ли обычные люди помочь, не вступая в команду?" },
    keywords: ["citizen", "people", "public", "neighbor", "passer", "report", "anyone", "community", "горожан", "люди", "житель", "сосед", "прохож", "сообщ", "жалоб", "любой", "сообществ", "fuqaro", "aholi", "xabar"],
    answer: {
      en: "Yes, that's how Rooted scales. Every QR tag opens the tree's passport with an 'Is this tree in trouble?' button. Anyone can tap 'looks thirsty', 'broken', 'pests', 'tag missing' or 'cut down' without an account. The report appears instantly in the admin panel, and a 'thirsty' report automatically puts the tree on the public watering list. So thousands of neighbors walking past become our sensors, and volunteers go only where help is needed. Reports are rate-limited to block spam, and contact details stay private.",
      ru: "Да, именно так Rooted и масштабируется. Каждая QR-бирка открывает паспорт дерева с кнопкой «Дерево в беде?». Любой человек без регистрации может нажать «сохнет», «сломано», «вредители», «нет бирки» или «срубили». Жалоба сразу появляется в админке, а жалоба «сохнет» автоматически ставит дерево в публичный список полива. Тысячи прохожих становятся нашими «датчиками», а волонтёры идут только туда, где нужна помощь. Жалобы ограничены по частоте от спама, контакты видит только команда.",
    },
  },
  {
    id: "weather",
    question: { en: "Does Rooted use the weather?", ru: "Учитывает ли Rooted погоду?" },
    keywords: ["weather", "forecast", "rain", "heat", "temperature", "hot", "погод", "прогноз", "дожд", "жар", "температур", "зной", "ob-havo", "yomg'ir", "issiq"],
    answer: {
      en: "Yes. The watering list reads a free live 3-day forecast (Open-Meteo). In a heat wave of 35°C or more it raises a heat alert and tells volunteers to water every young tree early in the morning. When rain is expected, it tells them to skip the routine round and save water. Combined with check-ups and neighbors' reports, volunteers always know where water is needed today.",
      ru: "Да. Список полива берёт бесплатный прогноз на 3 дня (Open-Meteo) в реальном времени. При жаре от 35°C он показывает тревогу и советует полить все молодые деревья рано утром. Если ожидается дождь, советует пропустить плановый полив и сэкономить воду. Вместе с проверками и жалобами горожан волонтёры всегда знают, где вода нужна именно сегодня.",
    },
  },
  {
    id: "cities",
    question: { en: "Can this work in other cities?", ru: "Это может работать в других городах?" },
    keywords: ["other cit", "another cit", "region", "country", "expand", "replicate", "samarkand", "bukhara", "других город", "другие город", "другом город", "городах", "регион", "стран", "самарканд", "бухар", "boshqa shahar", "viloyat"],
    answer: {
      en: "Yes. Nothing is tied to Tashkent except the starting map position. Known trees come from OpenStreetMap, which covers every city in the world; the satellite tree-cover layer is global; tree IDs and QR tags work anywhere; and the weather advice uses the local forecast. A school in Samarkand or Bukhara could run its own copy for free, or join as a new team inside the same system.",
      ru: "Да. К Ташкенту привязана только стартовая точка карты. Известные деревья берутся из OpenStreetMap, где есть все города мира, спутниковый слой лесов глобальный, ID и QR-бирки работают где угодно, а советы по поливу используют местный прогноз. Школа в Самарканде или Бухаре может бесплатно запустить свою копию или подключиться как новая команда в той же системе.",
    },
  },
  {
    id: "storage",
    question: { en: "Where is the data stored? What if the server fails?", ru: "Где хранятся данные? Что если сервер упадёт?" },
    keywords: ["store", "storage", "server", "backup", "database", "lost", "fail", "down", "cloud", "хран", "сервер", "бэкап", "резерв", "база", "потер", "упад", "облак", "saqla", "server"],
    answer: {
      en: "For this pilot, data lives in a SQLite database on our hosting, and the full history can be exported to CSV at any time. For production we planned a managed PostgreSQL database with daily automatic backups, and cloud storage for photos, so nothing is lost on restarts. Tree IDs are permanent and printed on the tags, so even in the worst case every tree can be matched back to its record.",
      ru: "В пилоте данные хранятся в базе SQLite на нашем хостинге, а полную историю можно в любой момент выгрузить в CSV. Для рабочей версии запланирована управляемая база PostgreSQL с ежедневными автоматическими бэкапами и облачное хранилище для фото, чтобы ничего не терялось при перезапусках. ID деревьев постоянные и напечатаны на бирках, поэтому даже в худшем случае каждое дерево можно связать с его записью.",
    },
  },
  {
    id: "id",
    question: { en: "How does the tree ID work?", ru: "Как устроен ID дерева?" },
    keywords: ["id", "identifier", "number", "format", "plaori", "номер", "идентиф", "формат", "raqam"],
    answer: {
      en: "The format is SPECIES-YEAR-NUMBER, for example PLAORI-2025-0001. The 6-letter code is the first 3 letters of the genus plus the first 3 letters of the species (Platanus orientalis → PLAORI). Numbers are issued atomically by the database, so an ID is unique and is never reused, even if the tree is later removed.",
      ru: "Формат: ВИД-ГОД-НОМЕР, например PLAORI-2025-0001. Шестибуквенный код — первые 3 буквы рода плюс первые 3 буквы вида (Platanus orientalis → PLAORI). Номера выдаёт база данных атомарно, поэтому ID уникален и никогда не используется повторно, даже если дерево потом удалят.",
    },
  },
  {
    id: "cost",
    question: { en: "How much does it cost? How is it funded?", ru: "Сколько это стоит? Откуда деньги?" },
    keywords: ["сколько стоит", "how much", "стоит", "cost", "price", "money", "fund", "budget", "expensive", "business", "sponsor", "pay", "free", "стоим", "цена", "деньг", "финанс", "бюджет", "дорог", "бизнес", "спонсор", "бесплат", "pul", "narx"],
    answer: {
      en: "The software itself costs almost nothing: it's built only on free, open tools (Next.js, SQLite, OpenStreetMap, Leaflet) with zero paid API keys. The main real costs are weather-proof QR tags, saplings, and watering equipment. We plan to cover them through school and mahalla partnerships, local business sponsorship of tags ('this tree is cared for by…'), and eco-grants. Because the system is cheap to run, every sum goes into trees, not servers.",
      ru: "Само ПО почти ничего не стоит: оно построено только на бесплатных открытых инструментах (Next.js, SQLite, OpenStreetMap, Leaflet) без платных API. Основные реальные расходы — всепогодные QR-бирки, саженцы и инвентарь для полива. Мы планируем покрывать их через партнёрства со школами и махаллями, спонсорство бирок местным бизнесом («за этим деревом ухаживает…») и экологические гранты. Система дешёвая в работе, поэтому деньги идут в деревья, а не в серверы.",
    },
  },
  {
    id: "volunteer",
    question: { en: "How can I join or help?", ru: "Как присоединиться или помочь?" },
    keywords: ["join", "help", "volunteer", "participate", "contribute", "присоедин", "помочь", "помощ", "волонт", "участв", "yordam", "qo'shil", "ko'ngilli"],
    answer: {
      en: "Open the Volunteer page and fill in the short form. No botany knowledge needed: we teach you how to measure height and trunk circumference and read leaf stress in about 10 minutes. We organize weekend planting mornings, summer watering rounds and check-up walks in Tashkent.",
      ru: "Откройте страницу Volunteer и заполните короткую форму. Знания ботаники не нужны: за 10 минут научим измерять высоту и обхват ствола и замечать признаки стресса у листьев. Мы проводим утренние посадки по выходным, летние поливы и обходы с проверками в Ташкенте.",
    },
  },
  {
    id: "privacy",
    question: { en: "What about privacy?", ru: "А что с личными данными?" },
    keywords: ["privacy", "private", "personal", "security", "secure", "safe", "password", "конфиденц", "личн", "безопас", "пароль", "защит", "xavfsiz", "shaxsiy"],
    answer: {
      en: "Public pages and public APIs never show volunteer or admin names, phone numbers or emails. Only logged-in team members can see volunteer applications. Passwords are stored hashed with bcrypt, sessions use secure httpOnly cookies over HTTPS, all forms are validated, and uploaded photos are checked by their file signature (SVGs are rejected because they can contain scripts).",
      ru: "Публичные страницы и публичный API никогда не показывают имена, телефоны или email волонтёров и админов. Заявки волонтёров видят только участники команды после входа. Пароли хранятся в виде bcrypt-хэшей, сессии — в защищённых httpOnly-cookie по HTTPS, все формы проверяются, а загружаемые фото проверяются по сигнатуре файла (SVG запрещены, потому что в них могут быть скрипты).",
    },
  },
  {
    id: "tech",
    question: { en: "What technology did you use?", ru: "На чём сделан сайт?" },
    keywords: ["tech", "technology", "stack", "built", "code", "framework", "database", "next", "react", "технолог", "стек", "сделан", "написан", "код", "база", "texnolog"],
    answer: {
      en: "Next.js 15 with TypeScript and Tailwind CSS, a Prisma database, Leaflet with OpenStreetMap maps, Recharts for charts, and the qrcode library for tags. Known trees are read live from the OpenStreetMap Overpass API. Everything is free and open-source, with no paid API keys, and it works on any phone browser.",
      ru: "Next.js 15 на TypeScript и Tailwind CSS, база данных через Prisma, карты Leaflet + OpenStreetMap, графики Recharts и библиотека qrcode для бирок. Известные деревья читаются в реальном времени через OpenStreetMap Overpass API. Всё бесплатное и с открытым кодом, без платных API, работает в браузере любого телефона.",
    },
  },
  {
    id: "team",
    question: { en: "Who is behind Rooted?", ru: "Кто стоит за Rooted?" },
    keywords: ["who", "team", "student", "frozen", "horse", "house", "you", "author", "кто", "команд", "студент", "вы", "автор", "kim", "jamoa"],
    answer: {
      en: "Rooted is built by Frozen Horse House, a student-led environmental team in Tashkent, Uzbekistan. We started it after noticing that planting a sapling is only half the story: without follow-up watering and monitoring, many young city trees struggle during their first summers.",
      ru: "Rooted делает Frozen Horse House — студенческая экологическая команда из Ташкента. Мы начали проект, когда заметили, что посадка саженца — это только половина дела: без последующего полива и наблюдения многие молодые городские деревья не переживают первые летние сезоны.",
    },
  },
  {
    id: "why",
    question: { en: "Why does this matter for Tashkent?", ru: "Почему это важно для Ташкента?" },
    keywords: ["why", "matter", "important", "heat", "climate", "shade", "tashkent", "problem", "почему", "зачем", "важн", "жара", "климат", "тень", "ташкент", "проблем", "nega", "issiq", "muammo"],
    answer: {
      en: "Tashkent has very hot, dry summers, and young trees are most vulnerable in their first years. Many planting campaigns count trees on planting day but nobody checks whether they survive. Rooted closes that gap: it shows which trees need water or help right now, and which species and watering methods actually work in our climate, so future planting is smarter.",
      ru: "В Ташкенте очень жаркое и сухое лето, а молодые деревья наиболее уязвимы в первые годы. Многие акции считают деревья в день посадки, но никто не проверяет, выжили ли они. Rooted закрывает этот пробел: показывает, каким деревьям прямо сейчас нужен полив или помощь, и какие виды и способы полива реально работают в нашем климате, чтобы следующие посадки были умнее.",
    },
  },
  {
    id: "species",
    question: { en: "Which tree species do you track?", ru: "Какие виды деревьев вы отслеживаете?" },
    keywords: ["species", "kind", "type", "which trees", "chinar", "plane", "mulberry", "juniper", "вид", "порода", "какие деревья", "чинар", "тут", "арча", "daraxt turi"],
    answer: {
      en: "Our demo dataset includes six species suited to Tashkent: oriental plane (chinar, Platanus orientalis), catalpa, white mulberry, Sogdian ash, Caucasian hackberry and Zeravshan juniper. Any new species can be added by the team in the admin panel, and the system generates its code automatically.",
      ru: "В демо-данных шесть видов, подходящих для Ташкента: чинар (Platanus orientalis), катальпа, шелковица белая, ясень согдийский, каркас кавказский и арча зеравшанская. Новые виды команда добавляет в админке, код вида система создаёт сама.",
    },
  },
  {
    id: "future",
    question: { en: "What are your next steps?", ru: "Какие у вас планы?" },
    keywords: ["next", "future", "plan", "roadmap", "goal", "later", "expand", "дальше", "будущ", "план", "цел", "развит", "расшир", "keyingi", "reja"],
    answer: {
      en: "Next we want to: expand from our pilot park to school yards and mahallas across Tashkent; let any passer-by report a problem by scanning a QR tag; print tags in Uzbek, Russian and English; add bulk import of trees from spreadsheets; and share seasonal survival reports with eco-clubs and city greening services.",
      ru: "Дальше мы хотим: выйти из пилотного парка в школьные дворы и махалли по всему Ташкенту; дать любому прохожему сообщить о проблеме, отсканировав QR-бирку; печатать бирки на узбекском, русском и английском; добавить массовый импорт деревьев из таблиц; делиться сезонными отчётами о выживаемости с эко-клубами и службами озеленения.",
    },
  },
  {
    id: "vandalism",
    question: { en: "What if a tag is stolen or a tree is cut down?", ru: "Что если бирку украдут или дерево срубят?" },
    keywords: ["stolen", "steal", "vandal", "cut", "removed", "lost", "damage", "dead", "die", "украд", "вандал", "срубят", "срубил", "спил", "удал", "погиб", "умер", "сломал", "kesil", "o'g'ir"],
    answer: {
      en: "The passport doesn't depend on the physical tag: the ID, GPS location and history stay in the database, so a lost tag is simply reprinted. If a tree dies or is removed, volunteers record that status: the ID is kept forever and never reused, and the loss counts in our survival statistics. That data is valuable: it shows where trees are at risk.",
      ru: "Паспорт не зависит от физической бирки: ID, GPS-координаты и история остаются в базе, потерянную бирку просто перепечатывают. Если дерево погибло или его убрали, волонтёры фиксируют этот статус: ID сохраняется навсегда и не переиспользуется, а потеря учитывается в статистике выживаемости. Эти данные ценны: они показывают, где деревья в опасности.",
    },
  },
];

/** Splits text into lower-case words (Latin, Cyrillic, apostrophes for Uzbek). */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replaceAll("ё", "е")
    .split(/[^a-zа-яўқғҳ0-9'’]+/i)
    .filter(Boolean);
}

export function isRussian(text: string): boolean {
  return /[а-яё]/i.test(text);
}

/** Returns the best-matching entry, or null if nothing matches. */
export function findBestAnswer(question: string): AssistantEntry | null {
  const lower = question.toLowerCase().replaceAll("ё", "е");
  const words = tokenize(question);
  let best: AssistantEntry | null = null;
  let bestScore = 0;

  for (const entry of assistantEntries) {
    const w1 = entry.weight ?? 1;
    let score = 0;
    for (const kw of entry.keywords) {
      if (kw.includes(" ")) {
        if (lower.includes(kw)) score += 2 * w1;
      } else if (kw.length <= 2) {
        // Two-letter keywords (qr, id, ai, вы) must match a whole word.
        if (words.includes(kw)) score += w1;
      } else if (words.some((w) => w.startsWith(kw))) {
        score += w1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return bestScore >= 0.5 ? best : null;
}

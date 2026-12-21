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
  en: "Hi! What would you like to know about Rooted?",
  ru: "Привет! Что вы хотите узнать о Rooted?",
};

export const assistantFallback = {
  en: "I don't have an answer for that yet, but you can try one of the questions below or write to the team on the Contact page.",
  ru: "На этот вопрос у меня пока нет ответа, но можно выбрать один из вопросов ниже или написать команде на странице Contact.",
};

export const assistantEntries: AssistantEntry[] = [
  {
    id: "what",
    question: { en: "What is Rooted?", ru: "Что такое Rooted?" },
    keywords: ["rooted", "about", "idea", "project", "passport", "explain", "такое", "проект", "иде", "паспорт", "объясн", "loyiha", "pasport"],
    weight: 0.6,
    answer: {
      en: "Rooted keeps a passport for every tree that Frozen Horse House, a student team in Tashkent, plants or restores. Each tree gets a permanent ID like PLAORI-2025-0001, a QR tag and a public page with its health history. Volunteers update that page from their phones during seasonal check-ups, so we know which trees are still alive a few years later.",
      ru: "Rooted хранит паспорт каждого дерева, которое посадила или восстановила студенческая команда Frozen Horse House в Ташкенте. У каждого дерева есть постоянный ID, например PLAORI-2025-0001, QR-бирка и публичная страница с историей здоровья. Волонтёры обновляют её с телефона во время сезонных проверок, поэтому мы знаем, какие деревья живы и через несколько лет.",
    },
  },
  {
    id: "scale",
    question: { en: "There are billions of trees. How can you scale?", ru: "Деревьев миллиарды. Как вы масштабируетесь?" },
    keywords: ["in the world", "в мире", "billion", "million", "scale", "scaling", "every", "world", "миллиард", "миллион", "масштаб", "весь", "мир", "milliard", "million", "hamma", "dunyo"],
    answer: {
      en: "We don't register every tree by hand. Trees that are already mapped come from OpenStreetMap, which has millions of them and almost 7,000 in Tashkent, and they show up on our map as small green dots. You can also switch on a satellite layer that shows tree cover around the world. Our team only adds the trees we plant or restore, and it takes a volunteer less than a minute on a phone because the GPS location is filled in for them. If more schools and mahallas join, they can register their own trees the same way.",
      ru: "Мы не заносим все деревья вручную. Уже отмеченные деревья берутся из OpenStreetMap, где их миллионы и почти 7 000 в Ташкенте, и видны на нашей карте маленькими зелёными точками. Ещё можно включить спутниковый слой, который показывает лесной покров по всему миру. Наша команда добавляет только те деревья, которые мы сажаем или восстанавливаем, и у волонтёра это занимает меньше минуты, потому что GPS подставляется сам. Если присоединятся новые школы и махалли, они смогут так же регистрировать свои деревья.",
    },
  },
  {
    id: "duplicates",
    question: { en: "How do you avoid registering the same tree twice?", ru: "Как вы избегаете дубликатов?" },
    keywords: ["duplicate", "twice", "same", "again", "already", "exist", "check", "verify", "new", "дубл", "дважды", "тот же", "повтор", "уже", "существ", "провер", "нов", "takror", "ikki", "tekshir"],
    answer: {
      en: "When a volunteer places a new tree on the map, Rooted searches 25 meters around the pin in our own database and in OpenStreetMap. If there's already a Rooted passport within 5 meters, the form shows a warning with a link to that tree, and it won't save a second passport unless the volunteer confirms on site that it's a different tree. If the tree is only on OpenStreetMap, the volunteer can go ahead and give it a passport.",
      ru: "Когда волонтёр ставит новое дерево на карту, Rooted ищет в радиусе 25 метров в нашей базе и в OpenStreetMap. Если в пределах 5 метров уже есть паспорт Rooted, форма показывает предупреждение со ссылкой на это дерево и не сохранит второй паспорт, пока волонтёр не подтвердит на месте, что это другое дерево. Если дерево есть только в OpenStreetMap, волонтёр может спокойно оформить ему паспорт.",
    },
  },
  {
    id: "government",
    question: { en: "How are you different from the official tree passport program?", ru: "Чем вы отличаетесь от государственной программы паспортов деревьев?" },
    keywords: ["government", "state", "official", "different", "differ", "unique", "competitor", "already", "hokim", "госуд", "государ", "официал", "отлич", "уникал", "конкурент", "хоким", "davlat", "farq", "hokimiyat"],
    answer: {
      en: "Uzbekistan's tree passport initiative is what gave us the idea, and we'd like to work alongside it. We mostly look at what happens after planting, so volunteers come back for regular check-ups, take photos and record whether each tree survived. Every tree page is public, which means any neighbor can scan the tag and see how the tree is doing. Our data can be exported to CSV and shared with official registries and city greening teams.",
      ru: "Идею нам подсказала инициатива паспортизации деревьев в Узбекистане, и мы хотели бы работать вместе с ней. Нас больше всего интересует, что происходит после посадки, поэтому волонтёры регулярно возвращаются к деревьям, фотографируют их и отмечают, какие выжили. Страница каждого дерева открыта для всех, и любой сосед может отсканировать бирку и посмотреть, как оно себя чувствует. Данные можно выгрузить в CSV и передать в официальные реестры и городским службам озеленения.",
    },
  },
  {
    id: "accuracy",
    question: { en: "How do you make sure the data is accurate?", ru: "Как вы проверяете точность данных?" },
    keywords: ["accurate", "accuracy", "trust", "reliable", "fake", "wrong", "quality", "who checks", "data", "точн", "довер", "надёж", "надеж", "фейк", "ошиб", "качеств", "кто провер", "aniq", "ishonch", "sifat"],
    answer: {
      en: "Every update is saved with the date, the GPS location, the volunteer's name and any photos they took. Health is scored with a checklist, so two volunteers looking at the same tree should get about the same result. Only team members who are logged in can edit records, and the coordinator can review and correct them. Trees that look unhealthy or haven't been checked for 60 days are flagged for a visit.",
      ru: "Каждое обновление сохраняется с датой, GPS-координатами, именем волонтёра и фотографиями. Здоровье оценивается по чек-листу, поэтому у двух волонтёров возле одного дерева должна получиться примерно одинаковая оценка. Менять записи могут только участники команды после входа, а координатор может их проверить и исправить. Деревья в плохом состоянии или без проверки больше 60 дней отмечаются для осмотра.",
    },
  },
  {
    id: "health",
    question: { en: "How does the health check work?", ru: "Как работает проверка здоровья?" },
    keywords: ["health", "sick", "disease", "grade", "score", "rubric", "checklist", "good", "poor", "critical", "здоров", "болез", "болеет", "оцен", "балл", "чек", "состоян", "sog", "kasal"],
    answer: {
      en: "The volunteer goes through a checklist covering leaves, pests or disease, damage, dead branches, soil and water stress, and each problem adds points. A tree with 0 or 1 points is Good, 2 to 4 is Fair, 5 to 7 is Poor and 8 or more is Critical. Each grade has its own color and its own shape on the map, so people who are color-blind can read it too. The volunteer can change the grade if they notice something the checklist doesn't cover.",
      ru: "Волонтёр проходит чек-лист, где есть листья, вредители и болезни, повреждения, сухие ветки, почва и нехватка воды, и каждая проблема добавляет баллы. При 0 или 1 балле состояние хорошее, от 2 до 4 среднее, от 5 до 7 плохое, а 8 и больше критическое. У каждой оценки на карте свой цвет и своя форма, чтобы её могли различить и люди с дальтонизмом. Волонтёр может изменить оценку, если заметит то, чего нет в чек-листе.",
    },
  },
  {
    id: "automation",
    question: { en: "What is automated in Rooted?", ru: "Что в Rooted автоматизировано?" },
    keywords: ["automat", "automatic", "auto", "manual", "ai", "smart", "автомат", "авто", "вручную", "умн", "ии", "avtomat"],
    answer: {
      en: "Rooted creates the tree ID and QR code, fills in the GPS location from the phone and works out the health grade from the checklist. It also looks for duplicates, flags trees that haven't been checked for 60 days, and builds the watering list from check-ups, visitor reports and the weather forecast. The tags for all trees can be printed at once from the admin panel.",
      ru: "Rooted сам создаёт ID дерева и QR-код, берёт GPS с телефона и считает оценку здоровья по чек-листу. Он также ищет дубликаты, отмечает деревья без проверки больше 60 дней и собирает список полива из проверок, сообщений прохожих и прогноза погоды. Бирки для всех деревьев можно распечатать сразу из админки.",
    },
  },
  {
    id: "numbers",
    question: { en: "How many trees do you have?", ru: "Сколько у вас деревьев?" },
    keywords: ["how many", "number", "count", "stats", "statistic", "registered", "survival", "rate", "alive", "сколько", "число", "количеств", "статист", "выжива", "живы", "nechta", "soni"],
    answer: {
      en: "We have {totalTrees} trees from {totalSpecies} species right now, with {totalUpdates} check-ups recorded so far. {aliveTrees} of them are alive, which is a survival rate of {survivalRate}%.",
      ru: "Сейчас в Rooted деревьев: {totalTrees}, видов: {totalSpecies}, записанных проверок: {totalUpdates}. Живых деревьев {aliveTrees}, это {survivalRate}% от всех.",
    },
  },
  {
    id: "qr",
    question: { en: "What happens when someone scans the QR tag?", ru: "Что будет, если отсканировать QR-бирку?" },
    keywords: ["qr", "scan", "tag", "label", "code", "phone", "бирк", "скан", "код", "метк", "телефон", "skaner", "yorliq"],
    answer: {
      en: "The tag opens the tree's page in the phone's browser, so there's no app to install. The page shows the species, planting date, latest health grade, height, photos and past check-ups, and you can report a problem from there. If a tag gets damaged or stolen we just print it again.",
      ru: "Бирка открывает страницу дерева в браузере телефона, приложение устанавливать не нужно. На странице есть вид, дата посадки, последняя оценка здоровья, высота, фото и прошлые проверки, и оттуда же можно сообщить о проблеме. Если бирку повредят или украдут, мы просто напечатаем её ещё раз.",
    },
  },
  {
    id: "water",
    question: { en: "Tashkent is short of water. How do you keep trees alive?", ru: "В Ташкенте не хватает воды. Как вы сохраняете деревья?" },
    keywords: ["water", "drought", "dry", "irrigat", "aryk", "drip", "shortage", "thirst", "вод", "полив", "засух", "сух", "арык", "капель", "нехват", "дефицит", "suv", "sug'or", "qurg'oq"],
    answer: {
      en: "Volunteers note water stress and dry soil at every check-up, and the map turns that into a watering list with a walking route to each tree, so water only goes where it's needed. The list also looks at the weather forecast and tells people to skip a round if rain is coming. We record how each tree is watered, which will show us over time which method keeps trees alive with the least water. When we plant, we lean towards local species that handle drought well, like Zeravshan juniper, Caucasian hackberry and Sogdian ash, and we add mulch around the trunk to slow evaporation.",
      ru: "При каждой проверке волонтёры отмечают нехватку воды и сухую почву, и карта собирает из этого список полива с пешим маршрутом к каждому дереву, поэтому вода идёт только туда, где она нужна. Список учитывает и прогноз погоды и советует пропустить полив, если скоро дождь. Мы записываем, как поливают каждое дерево, и со временем увидим, какой способ сохраняет деревья с наименьшим расходом воды. Сажаем мы чаще местные виды, которые хорошо переносят засуху, например арчу зеравшанскую, каркас кавказский и ясень согдийский, и мульчируем почву у ствола, чтобы вода меньше испарялась.",
    },
  },
  {
    id: "citizens",
    question: { en: "Can ordinary people help without joining?", ru: "Могут ли обычные люди помочь, не вступая в команду?" },
    keywords: ["citizen", "people", "public", "neighbor", "passer", "report", "anyone", "community", "горожан", "люди", "житель", "сосед", "прохож", "сообщ", "жалоб", "любой", "сообществ", "fuqaro", "aholi", "xabar"],
    answer: {
      en: "Yes, anyone can scan a tag and tell us if a tree looks thirsty, broken or sick, if its tag is missing or if it has been cut down. You don't need an account. The team sees the report straight away, and if you say the tree is thirsty it goes on the public watering list. If you leave contact details, only the team can see them.",
      ru: "Да, любой человек может отсканировать бирку и сообщить, что дерево сохнет, сломано или болеет, что пропала бирка или что дерево срубили. Регистрироваться не нужно. Команда сразу увидит сообщение, а если дереву не хватает воды, оно попадёт в публичный список полива. Если вы оставите контакты, их увидит только команда.",
    },
  },
  {
    id: "weather",
    question: { en: "Does Rooted use the weather?", ru: "Учитывает ли Rooted погоду?" },
    keywords: ["weather", "forecast", "rain", "heat", "temperature", "hot", "погод", "прогноз", "дожд", "жар", "температур", "зной", "ob-havo", "yomg'ir", "issiq"],
    answer: {
      en: "Yes, the watering list uses a free 3-day forecast from Open-Meteo. If it's going to be 35°C or hotter, it tells volunteers to water every young tree early in the morning or after sunset. If rain is on the way, it tells them to skip the usual round and only visit the trees that really need it.",
      ru: "Да, список полива использует бесплатный прогноз Open-Meteo на 3 дня. Если ожидается 35°C и выше, он советует полить все молодые деревья рано утром или после заката. Если скоро дождь, он советует пропустить обычный обход и зайти только к тем деревьям, которым вода действительно нужна.",
    },
  },
  {
    id: "cities",
    question: { en: "Can this work in other cities?", ru: "Это может работать в других городах?" },
    keywords: ["other cit", "another cit", "region", "country", "expand", "replicate", "samarkand", "bukhara", "других город", "другие город", "другом город", "городах", "регион", "стран", "самарканд", "бухар", "boshqa shahar", "viloyat"],
    answer: {
      en: "Yes, the only thing tied to Tashkent is where the map opens. OpenStreetMap and the satellite layer cover the whole world, and the IDs and QR tags work anywhere. A school in Samarkand or Bukhara could run its own copy for free or join ours as a new team.",
      ru: "Да, к Ташкенту привязано только место, где открывается карта. OpenStreetMap и спутниковый слой охватывают весь мир, а ID и QR-бирки работают где угодно. Школа в Самарканде или Бухаре может бесплатно запустить свою копию или присоединиться к нам как новая команда.",
    },
  },
  {
    id: "storage",
    question: { en: "Where is the data stored? What if the server fails?", ru: "Где хранятся данные? Что если сервер упадёт?" },
    keywords: ["store", "storage", "server", "backup", "database", "lost", "fail", "down", "cloud", "хран", "сервер", "бэкап", "резерв", "база", "потер", "упад", "облак", "saqla", "server"],
    answer: {
      en: "For now everything is in a SQLite database on our hosting, and the full history can be exported to CSV at any time. Before a wider launch we plan to move to PostgreSQL with daily backups and keep photos in cloud storage. The ID is also printed on every tag, so we can match a tree to its record even if something goes wrong.",
      ru: "Пока всё хранится в базе SQLite на нашем хостинге, и всю историю можно в любой момент выгрузить в CSV. До более широкого запуска мы планируем перейти на PostgreSQL с ежедневными копиями, а фото держать в облачном хранилище. ID напечатан и на каждой бирке, поэтому дерево можно связать с его записью, даже если что-то сломается.",
    },
  },
  {
    id: "id",
    question: { en: "How does the tree ID work?", ru: "Как устроен ID дерева?" },
    keywords: ["id", "identifier", "number", "format", "plaori", "номер", "идентиф", "формат", "raqam"],
    answer: {
      en: "An ID is the species, the year and a number, for example PLAORI-2025-0001. The six letters are the first three of each part of the scientific name, so Platanus orientalis becomes PLAORI. An ID is never used twice, even if the tree is removed later.",
      ru: "ID состоит из вида, года и номера, например PLAORI-2025-0001. Шесть букв берутся из научного названия, по три первых из каждого слова, поэтому Platanus orientalis превращается в PLAORI. ID никогда не используется повторно, даже если дерево потом уберут.",
    },
  },
  {
    id: "cost",
    question: { en: "How much does it cost? How is it funded?", ru: "Сколько это стоит? Откуда деньги?" },
    keywords: ["сколько стоит", "how much", "стоит", "cost", "price", "money", "fund", "budget", "expensive", "business", "sponsor", "pay", "free", "стоим", "цена", "деньг", "финанс", "бюджет", "дорог", "бизнес", "спонсор", "бесплат", "pul", "narx"],
    answer: {
      en: "The software costs almost nothing because it's built with free tools and doesn't need any paid services. The real costs are weatherproof tags, saplings and watering equipment. We hope to cover those with help from schools and mahallas, eco-grants, and local businesses that sponsor a tag.",
      ru: "Сам сайт почти ничего не стоит, потому что он сделан на бесплатных инструментах и не использует платные сервисы. Настоящие расходы это прочные бирки, саженцы и инвентарь для полива. Мы надеемся покрыть их с помощью школ и махаллей, экологических грантов и местных компаний, которые возьмут шефство над биркой.",
    },
  },
  {
    id: "volunteer",
    question: { en: "How can I join or help?", ru: "Как присоединиться или помочь?" },
    keywords: ["join", "help", "volunteer", "participate", "contribute", "присоедин", "помочь", "помощ", "волонт", "участв", "yordam", "qo'shil", "ko'ngilli"],
    answer: {
      en: "Fill in the short form on the Volunteer page and a coordinator will contact you. You don't need to know anything about trees, we'll show you how to measure one and check its leaves in about 10 minutes. We plant on weekend mornings, water in the summer and do check-up walks every season.",
      ru: "Заполните короткую форму на странице Volunteer, и координатор свяжется с вами. Разбираться в деревьях не нужно, мы минут за 10 покажем, как измерить дерево и проверить листья. Мы сажаем по утрам в выходные, поливаем летом и каждый сезон обходим деревья с проверкой.",
    },
  },
  {
    id: "privacy",
    question: { en: "What about privacy?", ru: "А что с личными данными?" },
    keywords: ["privacy", "private", "personal", "security", "secure", "safe", "password", "конфиденц", "личн", "безопас", "пароль", "защит", "xavfsiz", "shaxsiy"],
    answer: {
      en: "Names, phone numbers and emails never appear on the public pages, and only team members who are logged in can see volunteer forms. Passwords are stored hashed, and uploaded photos are checked before they're saved.",
      ru: "Имена, телефоны и почта никогда не показываются на публичных страницах, а анкеты волонтёров видят только участники команды после входа. Пароли хранятся в виде хэшей, а загруженные фото проверяются перед сохранением.",
    },
  },
  {
    id: "tech",
    question: { en: "What technology did you use?", ru: "На чём сделан сайт?" },
    keywords: ["tech", "technology", "stack", "built", "code", "framework", "database", "next", "react", "технолог", "стек", "сделан", "написан", "код", "база", "texnolog"],
    answer: {
      en: "It's a Next.js site written in TypeScript with Tailwind CSS and a Prisma database. The maps use Leaflet and OpenStreetMap, the charts use Recharts, and the tags are made with the qrcode library. All of it is free and open source, and it runs in any phone browser.",
      ru: "Это сайт на Next.js, написанный на TypeScript, с Tailwind CSS и базой данных через Prisma. Карты работают на Leaflet и OpenStreetMap, графики на Recharts, а бирки создаёт библиотека qrcode. Всё это бесплатно, с открытым кодом и работает в браузере любого телефона.",
    },
  },
  {
    id: "team",
    question: { en: "Who is behind Rooted?", ru: "Кто стоит за Rooted?" },
    keywords: ["who", "team", "student", "frozen", "horse", "house", "you", "author", "кто", "команд", "студент", "вы", "автор", "kim", "jamoa"],
    answer: {
      en: "Rooted is made by Frozen Horse House, a student environmental team in Tashkent. We started it after seeing how many young trees in the city dry out in their first summers when nobody comes back to water them.",
      ru: "Rooted делает Frozen Horse House, студенческая экологическая команда из Ташкента. Мы начали проект, когда увидели, сколько молодых деревьев в городе засыхает в первые годы, если никто не возвращается их поливать.",
    },
  },
  {
    id: "why",
    question: { en: "Why does this matter for Tashkent?", ru: "Почему это важно для Ташкента?" },
    keywords: ["why", "matter", "important", "heat", "climate", "shade", "tashkent", "problem", "почему", "зачем", "важн", "жара", "климат", "тень", "ташкент", "проблем", "nega", "issiq", "muammo"],
    answer: {
      en: "Summers in Tashkent are very hot and dry, and young trees struggle most in their first few years. A lot of planting campaigns count the trees on planting day, but nobody goes back to see how many survived. With Rooted we can see which trees need water now and which species and watering methods do well in our climate, and that helps us choose better next time.",
      ru: "Лето в Ташкенте очень жаркое и сухое, и тяжелее всего молодым деревьям в первые несколько лет. Во многих акциях деревья считают в день посадки, но потом никто не проверяет, сколько из них выжило. В Rooted видно, каким деревьям сейчас нужна вода и какие виды и способы полива хорошо подходят нашему климату, и это помогает лучше выбирать в следующий раз.",
    },
  },
  {
    id: "species",
    question: { en: "Which tree species do you track?", ru: "Какие виды деревьев вы отслеживаете?" },
    keywords: ["species", "kind", "type", "which trees", "chinar", "plane", "mulberry", "juniper", "вид", "порода", "какие деревья", "чинар", "тут", "арча", "daraxt turi"],
    answer: {
      en: "There are six species at the moment: oriental plane (chinar), southern catalpa, white mulberry, Sogdian ash, Caucasian hackberry and Zeravshan juniper. The team can add new ones in the admin panel.",
      ru: "Сейчас у нас шесть видов: чинар, катальпа, шелковица белая, ясень согдийский, каркас кавказский и арча зеравшанская. Новые виды команда может добавить в админке.",
    },
  },
  {
    id: "future",
    question: { en: "What are your next steps?", ru: "Какие у вас планы?" },
    keywords: ["next", "future", "plan", "roadmap", "goal", "later", "expand", "дальше", "будущ", "план", "цел", "развит", "расшир", "keyingi", "reja"],
    answer: {
      en: "We'd like to go from one park to school yards and mahallas around Tashkent, and print the tags in Uzbek, Russian and English. We also want to import trees from spreadsheets and share a survival report every season with eco-clubs and the city's greening services.",
      ru: "Мы хотим выйти из одного парка в школьные дворы и махалли Ташкента и печатать бирки на узбекском, русском и английском. Ещё мы хотим загружать деревья из таблиц и каждый сезон делиться отчётом о выживаемости с эко-клубами и городскими службами озеленения.",
    },
  },
  {
    id: "vandalism",
    question: { en: "What if a tag is stolen or a tree is cut down?", ru: "Что если бирку украдут или дерево срубят?" },
    keywords: ["stolen", "steal", "vandal", "cut", "removed", "lost", "damage", "dead", "die", "украд", "вандал", "срубят", "срубил", "спил", "удал", "погиб", "умер", "сломал", "kesil", "o'g'ir"],
    answer: {
      en: "If a tag goes missing we print a new one, because the ID, location and history are all saved in the database. If a tree dies or is cut down, volunteers mark it that way and it still counts in our survival numbers. That also helps us see which places are risky for young trees.",
      ru: "Если бирка пропала, мы печатаем новую, потому что ID, место и история сохранены в базе. Если дерево погибло или его срубили, волонтёры это отмечают, и оно всё равно учитывается в статистике выживаемости. Так мы заодно видим, в каких местах молодым деревьям приходится труднее всего.",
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

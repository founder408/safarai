export const SUPPORTED_LANGS = ['uz', 'ru', 'en'];

const shared = {
  tag_history: { uz: 'Tarix', ru: 'История', en: 'History' },
  tag_culture: { uz: 'Madaniyat', ru: 'Культура', en: 'Culture' },
  tag_architecture: { uz: 'Arxitektura', ru: 'Архитектура', en: 'Architecture' },
  tag_nature: { uz: 'Tabiat', ru: 'Природа', en: 'Nature' },
  tag_adventure: { uz: 'Sarguzasht', ru: 'Приключения', en: 'Adventure' },

  country_uzbekistan: { uz: "O'zbekiston", ru: 'Узбекистан', en: 'Uzbekistan' },
  country_kazakhstan: { uz: 'Qozog\'iston', ru: 'Казахстан', en: 'Kazakhstan' },
  country_kyrgyzstan: { uz: 'Qirg\'iziston', ru: 'Кыргызстан', en: 'Kyrgyzstan' },
};

function buildLang(lang) {
  const pick = (key) => shared[key]?.[lang] ?? null;

  return {
    nav_destinations: { uz: 'Yo\'nalishlar', ru: 'Направления', en: 'Destinations' }[lang],
    nav_how: { uz: 'Qanday ishlaydi', ru: 'Как это работает', en: 'How it works' }[lang],
    nav_about: { uz: 'Haqida', ru: 'О нас', en: 'About' }[lang],
    nav_cta: { uz: 'Sayohatni rejalashtirish', ru: 'Спланировать поездку', en: 'Plan Your Trip' }[lang],

    hero_badge: {
      uz: 'AI bilan sayohat rejalashtirish',
      ru: 'Планирование с помощью ИИ',
      en: 'AI-Powered Travel Planning',
    }[lang],
    hero_title_1: {
      uz: 'Markaziy Osiyoni kashf eting',
      ru: 'Откройте Центральную Азию',
      en: 'Discover Central Asia',
    }[lang],
    hero_title_2: {
      uz: 'AI aniqligi bilan',
      ru: 'с точностью ИИ',
      en: 'with AI Precision',
    }[lang],
    hero_subtitle: {
      uz: "O'zbekiston, Qozog'iston, Qirg'iziston va undan tashqari — 30 soniyada shaxsiy marshrut",
      ru: 'Спланируйте идеальное путешествие по Узбекистану, Казахстану, Кыргызстану — персональный маршрут за 30 секунд',
      en: 'Plan your perfect journey across Uzbekistan, Kazakhstan, Kyrgyzstan and beyond — personalized itineraries in 30 seconds',
    }[lang],
    hero_btn_primary: { uz: 'Rejalashtirishni boshlash', ru: 'Начать планирование', en: 'Start Planning' }[lang],
    hero_btn_demo: { uz: 'Jonli demo', ru: 'Живое демо', en: 'Live Demo' }[lang],
    hero_stat_1: { uz: 'Yillik sayyohlar', ru: 'Туристов в год', en: 'Tourists yearly' }[lang],
    hero_stat_2: { uz: 'Mamlakatlar', ru: 'Стран', en: 'Countries' }[lang],
    hero_stat_3: { uz: 'AI javobi', ru: 'Ответ ИИ', en: 'AI Response' }[lang],
    hero_stat_4: { uz: 'Bepul', ru: 'Бесплатно', en: 'Free' }[lang],

    section_explore: { uz: 'Kashf eting', ru: 'Исследуйте', en: 'Explore' }[lang],
    section_explore_title: {
      uz: 'Markaziy Osiyo sizni kutmoqda',
      ru: 'Центральная Азия ждёт',
      en: 'Central Asia Awaits',
    }[lang],
    section_explore_sub: {
      uz: 'Qadimiy Ipak yo\'li shaharlari va tog\' manzaralarigacha',
      ru: 'От древних городов Шёлкового пути до горных пейзажей',
      en: 'From ancient Silk Road cities to mountain landscapes',
    }[lang],
    section_process: { uz: 'Jarayon', ru: 'Процесс', en: 'Process' }[lang],
    section_process_title: {
      uz: 'Mukammal sayohat uchun uch qadam',
      ru: 'Три шага к идеальной поездке',
      en: 'Three steps to your perfect trip',
    }[lang],
    section_cta: {
      uz: 'Markaziy Osiyoni kashf etishga tayyormisiz?',
      ru: 'Готовы исследовать Центральную Азию?',
      en: 'Ready to explore Central Asia?',
    }[lang],
    section_cta_btn: {
      uz: 'Bepul marshrut yaratish',
      ru: 'Создать бесплатный маршрут',
      en: 'Create Free Itinerary',
    }[lang],

    dest_samarkand_desc: {
      uz: 'Ipak yo\'lining marvaridi — ajoyib Registon maydoni va asrlar davomida shakllangan islom me\'morchiligi.',
      ru: 'Жемчужина Шёлкового пути — потрясающая площадь Регистан и вековая исламская архитектура.',
      en: 'The jewel of the Silk Road — home to the stunning Registan Square and centuries of Islamic architecture.',
    }[lang],
    dest_bukhara_desc: {
      uz: '140 dan ortiq me\'moriy yodgorlik va afsonaviy Ark qal\'asi bilan yashovchi muzey shahar.',
      ru: 'Живой музейный город с более чем 140 памятниками и легендарной крепостью Арк.',
      en: 'A living museum city with over 140 architectural monuments and the legendary Ark Fortress.',
    }[lang],
    dest_khiva_desc: {
      uz: 'Ochiq osmon ostidagi muzey — tor ko\'chalar va minoralar orqali vaqtga sayohat.',
      ru: 'Город-музей под открытым небом — узкие улочки и минареты перенесут вас в прошлое.',
      en: 'An open-air museum walled city — step back in time through narrow alleys and minarets.',
    }[lang],
    dest_almaty_desc: {
      uz: 'Tyan-Shan tog\'lariga eshik — zamonaviy shahar hayoti va ajoyib tog\' manzaralari.',
      ru: 'Ворота в Тянь-Шань — современная городская жизнь и потрясающие горные пейзажи.',
      en: 'Gateway to the Tian Shan mountains — modern city life meets breathtaking alpine landscapes.',
    }[lang],

    step_1_title: { uz: 'Yo\'nalishni tanlang', ru: 'Выберите направление', en: 'Choose Your Destination' }[lang],
    step_1_desc: {
      uz: 'Ipak yo\'li shaharlari yoki ko\'p mamlakatli marshrutlardan birini tanlang.',
      ru: 'Выберите культовые города Шёлкового пути или маршруты по нескольким странам.',
      en: 'Pick from iconic Silk Road cities or multi-country routes across Central Asia.',
    }[lang],
    step_2_title: { uz: 'AI reja tuzadi', ru: 'ИИ создаёт план', en: 'AI Builds Your Plan' }[lang],
    step_2_desc: {
      uz: 'AI byudjet va qiziqishlaringizga mos kunlik marshrut tuzadi.',
      ru: 'ИИ составляет персональный маршрут по дням с учётом бюджета и интересов.',
      en: 'Our AI crafts a personalized day-by-day itinerary based on your budget and interests.',
    }[lang],
    step_3_title: { uz: 'Yuklab oling va yo\'lga chiqing', ru: 'Скачайте и в путь', en: 'Download & Go' }[lang],
    step_3_desc: {
      uz: 'To\'liq marshrutni PDF qilib yuklab oling — hatto oflayn ham foydalaning.',
      ru: 'Экспортируйте маршрут в PDF и путешествуйте уверенно — даже офлайн.',
      en: 'Export your complete itinerary as PDF and explore with confidence — even offline.',
    }[lang],

    feat_1_title: { uz: 'Shaxsiy AI', ru: 'Персональный ИИ', en: 'Personalized AI' }[lang],
    feat_1_desc: {
      uz: 'Byudjet, qiziqishlar va sayohat uslubingizga moslashadi',
      ru: 'Адаптируется к бюджету, интересам и стилю путешествия',
      en: 'Adapts to your budget, interests, and travel style',
    }[lang],
    feat_2_title: { uz: 'Ko\'p shaharli marshrutlar', ru: 'Маршруты по городам', en: 'Multi-City Routes' }[lang],
    feat_2_desc: {
      uz: 'Bir nechta mamlakat bo\'ylab uzluksiz rejalashtiring',
      ru: 'Планируйте поездки через несколько стран без усилий',
      en: 'Plan across multiple countries seamlessly',
    }[lang],
    feat_3_title: { uz: 'Byudjet optimizatori', ru: 'Оптимизация бюджета', en: 'Budget Optimizer' }[lang],
    feat_3_desc: {
      uz: 'Markaziy Osiyo uchun haqiqiy narx taxminlari',
      ru: 'Реальные оценки стоимости для Центральной Азии',
      en: 'Real cost estimates for Central Asia',
    }[lang],
    feat_4_title: { uz: 'Mahalliy bilim', ru: 'Местные знания', en: 'Local Knowledge' }[lang],
    feat_4_desc: {
      uz: 'Yashirin joylar, madaniy maslahatlar, eng yaxshi vaqt',
      ru: 'Скрытые места, культурные советы, лучшее время',
      en: 'Hidden gems, cultural tips, best timing',
    }[lang],
    feat_5_title: { uz: 'PDF eksport', ru: 'Экспорт PDF', en: 'PDF Export' }[lang],
    feat_5_desc: {
      uz: 'Oflayn foydalanish uchun yuklab olinadigan marshrut',
      ru: 'Маршрут для скачивания и офлайн-использования',
      en: 'Downloadable itinerary for offline use',
    }[lang],
    feat_6_title: { uz: 'Tez qayta rejalashtirish', ru: 'Мгновенное изменение', en: 'Instant Replanning' }[lang],
    feat_6_desc: {
      uz: 'Istalgan vaqtda qo\'shimcha savollar bering',
      ru: 'Задавайте уточняющие вопросы в любое время',
      en: 'Ask follow-up questions anytime',
    }[lang],

    preview_ready: { uz: '28 soniyada tayyor', ru: 'Готово за 28 сек', en: 'Ready in 28s' }[lang],
    preview_assistant: { uz: 'SafarAI yordamchisi', ru: 'SafarAI Ассистент', en: 'SafarAI Assistant' }[lang],
    preview_online: { uz: 'Onlayn', ru: 'Онлайн', en: 'Online' }[lang],
    preview_user_msg: {
      uz: 'Samarqand va Buxoroda 5 kun, $300 byudjet',
      ru: '5 дней в Самарканде и Бухаре, бюджет $300',
      en: 'Plan 5 days in Samarkand & Bukhara, budget $300',
    }[lang],
    preview_title: {
      uz: 'Markaziy Osiyo marshrutingiz',
      ru: 'Ваш маршрут по Центральной Азии',
      en: 'Your Central Asia Itinerary',
    }[lang],
    preview_download: {
      uz: 'PDF tayyor — Yuklab olish',
      ru: 'PDF готов — Скачать',
      en: 'PDF ready — Download',
    }[lang],
    preview_travel: { uz: 'Sayohat', ru: 'Переезд', en: 'Travel' }[lang],
    preview_d1_act: {
      uz: 'Registon, Shohi Zinda',
      ru: 'Регистан, Шах-i Зинда',
      en: 'Registan, Shah-i-Zinda',
    }[lang],
    preview_d2_act: {
      uz: 'Ulug\'bek, Afrosiyob muzeyi',
      ru: 'Улугбек, музей Афросиаб',
      en: 'Ulugbek, Afrosiyab Museum',
    }[lang],
    preview_d3_act: {
      uz: 'Samarqand → Buxoro (Afrosiyob)',
      ru: 'Самарканд → Бухара (Afrosiyob)',
      en: 'Samarkand → Bukhara (Afrosiyob)',
    }[lang],
    preview_d4_act: {
      uz: 'Ark qal\'asi, Kalon minorasi',
      ru: 'Крепость Арк, минарет Калон',
      en: 'Ark Fortress, Kalon Minaret',
    }[lang],
    preview_d5_act: {
      uz: 'Lyabi Xauz, xarid',
      ru: 'Ляби-Хauz, шопинг',
      en: 'Lyab-i Hauz, Shopping',
    }[lang],

    form_title: { uz: 'Yangi marshrut', ru: 'Новый маршрут', en: 'New Itinerary' }[lang],
    form_where: { uz: 'Qayerga?', ru: 'Куда?', en: 'Where to?' }[lang],
    form_duration: { uz: 'Qancha kun?', ru: 'На сколько дней?', en: 'How long?' }[lang],
    form_budget: { uz: 'Byudjet darajasi', ru: 'Уровень бюджета', en: 'Budget level' }[lang],
    form_travelers: { uz: 'Sayyohlar', ru: 'Туристов', en: 'Travelers' }[lang],
    form_interests: { uz: 'Qiziqishlar', ru: 'Интересы', en: 'Interests' }[lang],
    form_btn: { uz: 'Marshrut yaratish', ru: 'Создать маршрут', en: 'Generate Itinerary' }[lang],
    form_loading: { uz: 'AI reja tuzmoqda...', ru: 'ИИ планирует...', en: 'AI is planning...' }[lang],
    form_or_ask: { uz: 'yoki to\'g\'ridan-to\'g\'ri so\'rang', ru: 'или спросите напрямую', en: 'or ask directly' }[lang],
    budget_low: { uz: 'Tejamkor', ru: 'Эконом', en: 'Budget' }[lang],
    budget_mid: { uz: 'O\'rtacha', ru: 'Стандарт', en: 'Mid-range' }[lang],
    budget_lux: { uz: 'Hashamatli', ru: 'Люкс', en: 'Luxury' }[lang],
    city_more: { uz: 'Ko\'proq shaharlar', ru: 'Больше городов', en: 'More cities' }[lang],
    custom: { uz: 'Boshqa', ru: 'Своё', en: 'Custom' }[lang],

    chat_planning: { uz: 'Rejalashtirish', ru: 'Планирование', en: 'Planning' }[lang],
    chat_empty: { uz: 'Orzu qilgan sayohatingizni tasvirlab bering...', ru: 'Опишите поездку мечты...', en: 'Describe your dream trip...' }[lang],
    chat_empty_sub: {
      uz: 'Formani to\'ldiring yoki pastda savol yozing',
      ru: 'Заполните форму или задайте вопрос ниже',
      en: 'Use the form to generate an itinerary, or type a question below',
    }[lang],
    chat_followup: { uz: 'Qo\'shimcha savol bering...', ru: 'Задайте уточняющий вопрос...', en: 'Ask a follow-up question...' }[lang],
    chat_view_plan: { uz: 'To\'liq marshrutni ko\'rish', ru: 'Открыть полный маршрут', en: 'View full itinerary' }[lang],
    chat_live_demo: { uz: 'Demo', ru: 'Демо', en: 'Live Demo' }[lang],
    chat_error_title: {
      uz: 'Marshrut yaratib bo\'lmadi',
      ru: 'Не удалось создать маршрут',
      en: 'Could not generate itinerary',
    }[lang],
    chat_error_response: {
      uz: 'Javob olishning imkoni bo\'lmadi',
      ru: 'Не удалось получить ответ',
      en: 'Could not get a response',
    }[lang],
    chat_powered_by: { uz: 'AlemLLM · RAGFlow · Langflow asosida', ru: 'На базе AlemLLM · RAGFlow · Langflow', en: 'Powered by AlemLLM · RAGFlow · Langflow' }[lang],
    chat_replanned: { uz: 'Qayta rejalashtirildi', ru: 'Перепланировано', en: 'Re-planned' }[lang],

    plan_share: { uz: 'Ulashish', ru: 'Поделиться', en: 'Share' }[lang],
    plan_export: { uz: 'PDF yuklab olish', ru: 'Скачать PDF', en: 'Export PDF' }[lang],
    plan_days: { uz: 'Kun', ru: 'Дней', en: 'Days' }[lang],
    plan_cost: { uz: 'Taxminiy narx', ru: 'Примерно', en: 'Est. Cost' }[lang],
    plan_travelers: { uz: 'Sayyoh', ru: 'Туристов', en: 'Travelers' }[lang],
    plan_cities: { uz: 'Shahar', ru: 'Городов', en: 'Cities' }[lang],
    plan_itinerary: { uz: 'Marshrut', ru: 'Маршрут', en: 'Itinerary' }[lang],
    plan_hotels: { uz: 'Mehmonxonalar', ru: 'Отели', en: 'Hotels' }[lang],
    plan_restaurants: { uz: 'Ovqat va restoranlar', ru: 'Рестораны', en: 'Food & Restaurants' }[lang],
    plan_tips: { uz: 'Madaniy maslahatlar', ru: 'Культурные советы', en: 'Cultural Tips' }[lang],
    plan_transport: { uz: 'Transport', ru: 'Транспорт', en: 'Transport' }[lang],
    plan_book: { uz: 'Band qilish', ru: 'Забронировать', en: 'Book' }[lang],
    plan_dining: { uz: 'Ovqatlanish', ru: 'Питание', en: 'Dining' }[lang],
    plan_must_try: { uz: 'Sinab ko\'ring', ru: 'Попробуйте', en: 'Must try' }[lang],
    plan_per_night: { uz: '/tun', ru: '/ночь', en: '/night' }[lang],
    plan_ask_ai: { uz: 'AI dan so\'rash', ru: 'Спросить ИИ', en: 'Ask AI' }[lang],
    plan_day_itinerary: { uz: 'kunlik marshrut', ru: 'дневный маршрут', en: 'day itinerary' }[lang],
    plan_share_text: { uz: 'kunlik marshrut (SafarAI)', ru: 'дневный маршрут (SafarAI)', en: 'day itinerary (SafarAI)' }[lang],
    plan_translating: {
      uz: 'Marshrut tarjima qilinmoqda...',
      ru: 'Перевод маршрута...',
      en: 'Translating itinerary...',
    }[lang],
    transport_train: { uz: 'Poyezd', ru: 'Поезд', en: 'Train' }[lang],
    transport_generic: { uz: 'Transport', ru: 'Транспорт', en: 'Transport' }[lang],

    plan_empty_itinerary_title: { uz: 'Marshrut hali yo\'q', ru: 'Маршрут пока пуст', en: 'No itinerary yet' }[lang],
    plan_empty_itinerary_desc: {
      uz: 'Kunlik marshrutni ko\'rish uchun chat sahifasidan yangi reja yarating.',
      ru: 'Создайте план в чате, чтобы увидеть маршрут по дням.',
      en: 'Generate a new plan from the chat page to see your day-by-day route here.',
    }[lang],
    plan_empty_hotels_title: { uz: 'Mehmonxonalar ro\'yxati yo\'q', ru: 'Отели не указаны', en: 'No hotels listed' }[lang],
    plan_empty_hotels_desc: {
      uz: 'Marshrutingizda turar joy bo\'lsa, tavsiyalar paydo bo\'ladi.',
      ru: 'Рекомендации появятся, когда в маршруте будут отели.',
      en: 'Hotel recommendations will appear when your itinerary includes accommodations.',
    }[lang],
    plan_empty_restaurants_title: { uz: 'Restoranlar hali yo\'q', ru: 'Рестораны пока не добавлены', en: 'No restaurants yet' }[lang],
    plan_empty_restaurants_desc: {
      uz: 'Mahalliy ovqatlanish joylari avtomatik qo\'shiladi.',
      ru: 'Местные рестораны будут добавлены автоматически.',
      en: 'Local dining picks will be added to your plan automatically.',
    }[lang],
    plan_empty_tips_title: { uz: 'Maslahatlar mavjud emas', ru: 'Советы недоступны', en: 'No tips available' }[lang],
    plan_empty_tips_desc: {
      uz: 'Madaniy va amaliy maslahatlar reja bilan birga paydo bo\'ladi.',
      ru: 'Культурные и практические советы появятся с вашим маршрутом.',
      en: 'Cultural and practical tips will appear with your generated itinerary.',
    }[lang],
    plan_empty_transport_title: { uz: 'Transport ma\'lumoti yo\'q', ru: 'Нет данных о транспорте', en: 'No transport info' }[lang],
    plan_empty_transport_desc: {
      uz: 'Ko\'p shaharli marshrutlarda yo\'l va transport tafsilotlari qo\'shiladi.',
      ru: 'Маршрут и транспорт будут включены в многогородские поездки.',
      en: 'Route and transport details will be included in multi-city itineraries.',
    }[lang],

    morning: { uz: 'Ertalab', ru: 'Утро', en: 'Morning' }[lang],
    afternoon: { uz: 'Kunduzi', ru: 'День', en: 'Afternoon' }[lang],
    evening: { uz: 'Kechqurun', ru: 'Вечер', en: 'Evening' }[lang],
    dinner: { uz: 'Kechki ovqat', ru: 'Ужин', en: 'Dinner' }[lang],
    day: { uz: 'Kun', ru: 'День', en: 'Day' }[lang],

    interest_history: { uz: 'Tarix', ru: 'История', en: 'History' }[lang],
    interest_food: { uz: 'Ovqat', ru: 'Еда', en: 'Food' }[lang],
    interest_adventure: { uz: 'Sarguzasht', ru: 'Приключения', en: 'Adventure' }[lang],
    interest_photo: { uz: 'Fotosurat', ru: 'Фото', en: 'Photography' }[lang],
    interest_shopping: { uz: 'Xarid', ru: 'Шопинг', en: 'Shopping' }[lang],
    interest_nightlife: { uz: 'Tungi hayot', ru: 'Ночная жизнь', en: 'Nightlife' }[lang],
    interest_nature: { uz: 'Tabiat', ru: 'Природа', en: 'Nature' }[lang],
    interest_architecture: { uz: 'Arxitektura', ru: 'Архитектура', en: 'Architecture' }[lang],
    interest_general: { uz: 'umumiy', ru: 'общие', en: 'general' }[lang],

    footer_tagline: {
      uz: 'Ipak yo\'li qalbida AI bilan sayohat rejalashtirish.',
      ru: 'ИИ-планировщик путешествий по сердцу Шёлкового пути.',
      en: 'AI-powered travel planning for the heart of the Silk Road.',
    }[lang],
    footer_rights: {
      uz: '© 2026 SafarAI. AlemPlus Hackathon uchun yaratilgan',
      ru: '© 2026 SafarAI. Создано на AlemPlus Hackathon',
      en: '© 2026 SafarAI. Built for AlemPlus Hackathon',
    }[lang],

    error_retry: { uz: 'Qayta urinish', ru: 'Попробовать снова', en: 'Try again' }[lang],
    error_pdf: { uz: 'PDF eksport xatosi', ru: 'Ошибка экспорта PDF', en: 'PDF export failed' }[lang],
    error_title: { uz: 'Xatolik yuz berdi', ru: 'Произошла ошибка', en: 'Something went wrong' }[lang],
    error_network: {
      uz: "Server bilan bog'lanishda muammo yuz berdi. Internet aloqangizni tekshiring va qayta urinib ko'ring.",
      ru: 'Не удалось связаться с сервером. Проверьте интернет и попробуйте снова.',
      en: 'Could not reach the server. Check your connection and try again.',
    }[lang],

    loading_1: { uz: 'Shahar ma\'lumotlari yuklanmoqda...', ru: 'Загрузка данных города...', en: 'Loading city data...' }[lang],
    loading_2: { uz: 'Marshrut optimallashtirilmoqda...', ru: 'Оптимизация маршрута...', en: 'Optimizing route...' }[lang],
    loading_3: { uz: 'Mehmonxonalar tanlanmoqda...', ru: 'Подбор отелей...', en: 'Selecting hotels...' }[lang],
    loading_4: { uz: 'AI reja tuzmoqda...', ru: 'ИИ составляет план...', en: 'AI is planning...' }[lang],
    loading_5: { uz: 'Deyarli tayyor...', ru: 'Почти готово...', en: 'Almost ready...' }[lang],
    loading_screen_1: { uz: 'Marshrutingiz yuklanmoqda...', ru: 'Загрузка вашего маршрута...', en: 'Loading your itinerary...' }[lang],
    loading_screen_2: { uz: 'Shahar tafsilotlari olinmoqda...', ru: 'Получение данных о городе...', en: 'Fetching city details...' }[lang],
    loading_screen_3: { uz: 'Tavsiyalar tayyorlanmoqda...', ru: 'Подготовка рекомендаций...', en: 'Preparing recommendations...' }[lang],

    local_badge: { uz: 'Mahalliy ma\'lumot', ru: 'Местные данные', en: 'Local knowledge' }[lang],

    qc_rain_label: { uz: "Yomg'ir yog'yapti", ru: 'Идёт дождь', en: "It's raining" }[lang],
    qc_rain_msg: {
      uz: "Yomg'ir yog'yapti — ichkaridagi alternativ reja kerak",
      ru: 'Идёт дождь — нужен альтернативный план в помещении',
      en: "It's raining — need an indoor alternative plan",
    }[lang],
    qc_budget_label: { uz: 'Byudjet kamaydi', ru: 'Бюджет уменьшился', en: 'Budget reduced' }[lang],
    qc_budget_msg: {
      uz: 'Byudjet kamaydi — arzonroq variantlar kerak',
      ru: 'Бюджет уменьшился — нужны более дешёвые варианты',
      en: 'Budget reduced — need cheaper options',
    }[lang],
    qc_tired_label: { uz: 'Bola charchadi', ru: 'Ребёнок устал', en: 'Child is tired' }[lang],
    qc_tired_msg: {
      uz: 'Bola charchadi — qisqaroq va yengil reja kerak',
      ru: 'Ребёнок устал — нужен более короткий и лёгкий план',
      en: 'Child is tired — need a shorter, lighter plan',
    }[lang],
    qc_time_label: { uz: 'Vaqt qolmadi', ru: 'Мало времени', en: 'Running out of time' }[lang],
    qc_time_msg: {
      uz: 'Vaqt qolmadi — faqat eng muhim joylarni qoldiring',
      ru: 'Мало времени — оставьте только главные места',
      en: 'Running out of time — keep only the must-see spots',
    }[lang],

    qp_1: {
      uz: "O'zbekistonda eng yaxshi 3 kunlik marshrut",
      ru: 'Лучший 3-дневный маршрут по Узбекистану',
      en: 'Best 3-day route in Uzbekistan',
    }[lang],
    qp_2: {
      uz: 'Samarqandga oilaviy sayohat',
      ru: 'Семейная поездка в Самарканд',
      en: 'Family trip to Samarkand',
    }[lang],
    qp_3: {
      uz: 'Tejamkor backpacker marshruti',
      ru: 'Бюджетный маршрут для бэкпекеров',
      en: 'Budget backpacker route',
    }[lang],

    ...Object.fromEntries(
      Object.entries(shared).map(([key, val]) => [key, val[lang]])
    ),
  };
}

export const translations = {
  uz: buildLang('uz'),
  ru: buildLang('ru'),
  en: buildLang('en'),
};

export const LOADING_KEYS = ['loading_1', 'loading_2', 'loading_3', 'loading_4', 'loading_5'];
export const LOADING_SCREEN_KEYS = ['loading_screen_1', 'loading_screen_2', 'loading_screen_3'];
export const QUICK_PROMPT_KEYS = ['qp_1', 'qp_2', 'qp_3'];

export const QUICK_CHANGE_KEYS = [
  { label: 'qc_rain_label', message: 'qc_rain_msg', emoji: '🌧️' },
  { label: 'qc_budget_label', message: 'qc_budget_msg', emoji: '💸' },
  { label: 'qc_tired_label', message: 'qc_tired_msg', emoji: '👶' },
  { label: 'qc_time_label', message: 'qc_time_msg', emoji: '⏰' },
];

export const INTEREST_I18N = {
  history: 'interest_history',
  food: 'interest_food',
  adventure: 'interest_adventure',
  culture: 'interest_photo',
  shopping: 'interest_shopping',
  nightlife: 'interest_nightlife',
  nature: 'interest_nature',
  architecture: 'interest_architecture',
};

export const BUDGET_I18N = {
  budget: 'budget_low',
  mid: 'budget_mid',
  luxury: 'budget_lux',
};

export const COUNTRY_I18N = {
  Uzbekistan: 'country_uzbekistan',
  Kazakhstan: 'country_kazakhstan',
  Kyrgyzstan: 'country_kyrgyzstan',
};

export function buildPlanSummary(plan, lang) {
  const days = plan.total_days || plan.days || plan.itinerary?.length || 0;
  const cost = plan.estimated_total_cost_usd ?? '—';
  const city = plan.city || '';

  if (lang === 'ru') {
    return `${city} — маршрут на ${days} дней готов!\nПримерная стоимость: $${cost}`;
  }
  if (lang === 'uz') {
    return `${city} — ${days} kunlik reja tayyor!\nTaxminiy narx: $${cost}`;
  }
  return `${city} — ${days}-day plan ready!\nEst. cost: $${cost}`;
}

export function buildUserPlanMessage(formData, t, lang, getCityDisplayName) {
  const budgetKey = BUDGET_I18N[formData.budget];
  const budgetLabel = budgetKey ? t(budgetKey) : formData.budget;
  const cityName = getCityDisplayName(formData.city);
  const interestLabels = formData.interests.map((id) => {
    const key = INTEREST_I18N[id];
    return key ? t(key) : id;
  });
  const interests = interestLabels.join(', ') || t('interest_general');
  const travelers = formData.travelers;
  const days = formData.days;
  if (lang === 'ru') {
    const travelerWord = travelers === 1 ? 'турист' : 'туристов';
    return `Спланируй ${days} дней в ${cityName}, бюджет ${budgetLabel}, ${travelers} ${travelerWord}. Интересы: ${interests}.`;
  }
  if (lang === 'en') {
    const travelerWord = travelers === 1 ? 'traveler' : 'travelers';
    return `Plan ${days} days in ${cityName}, ${budgetLabel} budget, ${travelers} ${travelerWord}. Interests: ${interests}.`;
  }
  return `${cityName} shahrida ${days} kunlik reja tuzing, ${budgetLabel} byudjet, ${travelers} kishi. Qiziqishlar: ${interests}.`;
}

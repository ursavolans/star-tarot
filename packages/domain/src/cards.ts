import type { CanonicalCard, CourtRank, Suit } from "./types.ts";

const MAJOR_CARDS: CanonicalCard[] = [
  {
    id: "major_00_fool",
    arcana: "major",
    number: 0,
    roman: "0",
    element: "air",
    name: { ru: "Шут", en: "The Fool" },
    essence: {
      ru: "Чистый шаг в неизвестность без тяжести прежнего сценария.",
      en: "A light first step into the unknown without carrying old scripts.",
    },
    keywords: {
      ru: ["начало", "любопытство", "доверие", "лёгкость"],
      en: ["beginning", "curiosity", "trust", "lightness"],
    },
    light: {
      ru: "Свежий взгляд, смелость пробовать и не знать заранее всего.",
      en: "Fresh eyes, courage to try before having every answer.",
    },
    shadow: {
      ru: "Спешка вслепую или бегство от ответственности под видом спонтанности.",
      en: "Rushing blindly or dodging responsibility under the cover of spontaneity.",
    },
  },
  {
    id: "major_01_magician",
    arcana: "major",
    number: 1,
    roman: "I",
    element: "air",
    name: { ru: "Маг", en: "The Magician" },
    essence: {
      ru: "Всё нужное уже на столе — пора собрать намерение в действие.",
      en: "Everything you need is already on the table — turn intent into action.",
    },
    keywords: {
      ru: ["воля", "инструменты", "фокус", "инициатива"],
      en: ["agency", "tools", "focus", "initiative"],
    },
    light: {
      ru: "Ясное авторство, собранность, первый ощутимый результат.",
      en: "Clear agency, craft, and turning an idea into something real.",
    },
    shadow: {
      ru: "Имитация бурной деятельности, манипуляция или неверие в свои силы.",
      en: "Busywork theater, manipulation, or doubting tools you already hold.",
    },
  },
  {
    id: "major_02_high_priestess",
    arcana: "major",
    number: 2,
    roman: "II",
    element: "water",
    name: { ru: "Верховная Жрица", en: "The High Priestess" },
    essence: {
      ru: "Ответ ещё созревает в тишине — не торопись срывать завесу.",
      en: "The answer is still ripening in quiet — do not force the veil open.",
    },
    keywords: {
      ru: ["интуиция", "пауза", "подтекст", "наблюдение"],
      en: ["intuition", "stillness", "subtext", "listening"],
    },
    light: {
      ru: "Тонкое чутьё, умение слышать паузы и не спешить с выводами.",
      en: "Quiet discernment, reading between the lines, trusting inner signals.",
    },
    shadow: {
      ru: "Замалчивание очевидного или отрыв от реальности в домыслы.",
      en: "Withholding what needs saying, or drifting away from grounded facts.",
    },
  },
  {
    id: "major_03_empress",
    arcana: "major",
    number: 3,
    roman: "III",
    element: "earth",
    name: { ru: "Императрица", en: "The Empress" },
    essence: {
      ru: "Живой рост приходит туда, где есть забота, тепло и телесное удовольствие.",
      en: "Living growth thrives where there is care, warmth, and sensory presence.",
    },
    keywords: {
      ru: ["плодородие", "забота", "красота", "ресурс"],
      en: ["nurture", "abundance", "craft", "warmth"],
    },
    light: {
      ru: "Творческий подъём, щедрость к себе, созревание проекта.",
      en: "Creative bloom, steady self-care, letting ideas ripen organically.",
    },
    shadow: {
      ru: "Гиперопека, выгорание от заботы о других или творческий застой.",
      en: "Over-mothering, neglecting your own tank, or creative stagnation.",
    },
  },
  {
    id: "major_04_emperor",
    arcana: "major",
    number: 4,
    roman: "IV",
    element: "fire",
    name: { ru: "Император", en: "The Emperor" },
    essence: {
      ru: "Опора, границы и понятные правила освобождают внимание от хаоса.",
      en: "Structure, boundaries, and clear rules free your attention from chaos.",
    },
    keywords: {
      ru: ["структура", "границы", "опора", "ответственность"],
      en: ["structure", "boundaries", "anchor", "order"],
    },
    light: {
      ru: "Устойчивый каркас, спокойное лидерство, защита своего времени.",
      en: "Steady footing, calm stewardship, protecting what matters.",
    },
    shadow: {
      ru: "Жёсткий контроль из тревоги, упрямство или потеря опоры.",
      en: "Rigid control driven by anxiety, stubbornness, or collapsing structure.",
    },
  },
  {
    id: "major_05_hierophant",
    arcana: "major",
    number: 5,
    roman: "V",
    element: "earth",
    name: { ru: "Иерофант", en: "The Hierophant" },
    essence: {
      ru: "Проверенная традиция, наставничество и ценности, на которые можно опереться.",
      en: "Tested tradition, mentorship, and shared values worth examining.",
    },
    keywords: {
      ru: ["традиция", "обучение", "смыслы", "правила"],
      en: ["tradition", "study", "lineage", "ethics"],
    },
    light: {
      ru: "Осознанное обучение, верность принципам, опора на проверенный метод.",
      en: "Structured learning, integrity, leaning on wisdom that has endured.",
    },
    shadow: {
      ru: "Слепое «так принято», догматизм или страх отойти от чужих правил.",
      en: "Blind conformity, dogma, or refusing to outgrow borrowed rules.",
    },
  },
  {
    id: "major_06_lovers",
    arcana: "major",
    number: 6,
    roman: "VI",
    element: "air",
    name: { ru: "Влюблённые", en: "The Lovers" },
    essence: {
      ru: "Честный выбор сердцем, в котором ценности совпадают с действием.",
      en: "An honest choice where personal values align with what you commit to.",
    },
    keywords: {
      ru: ["выбор", "созвучие", "близость", "ценности"],
      en: ["choice", "alignment", "connection", "values"],
    },
    light: {
      ru: "Ясное «да», искренний контакт, согласие с собой.",
      en: "Wholehearted yes, genuine resonance, staying true to yourself.",
    },
    shadow: {
      ru: "Разрыв между «хочу» и «надо», отложенный выбор, угодничество.",
      en: "Split loyalties, postponing a decision, or pleasing at your own expense.",
    },
  },
  {
    id: "major_07_chariot",
    arcana: "major",
    number: 7,
    roman: "VII",
    element: "water",
    name: { ru: "Колесница", en: "The Chariot" },
    essence: {
      ru: "Движение вперёд за счёт удержания противоположных импульсов в одной упряжке.",
      en: "Momentum built by steering competing impulses in one direction.",
    },
    keywords: {
      ru: ["рывок", "вектор", "собранность", "курс"],
      en: ["momentum", "direction", "drive", "steering"],
    },
    light: {
      ru: "Уверенный темп, преодоление инерции, ясная цель.",
      en: "Clean forward motion, decisive focus, overcoming inertia.",
    },
    shadow: {
      ru: "Разгон без руля, давление силой там, где нужен поворот.",
      en: "Speed without steering, forcing progress when a pivot is needed.",
    },
  },
  {
    id: "major_08_strength",
    arcana: "major",
    number: 8,
    roman: "VIII",
    element: "fire",
    name: { ru: "Сила", en: "Strength" },
    essence: {
      ru: "Мягкое присутствие и терпение сильнее нажима и борьбы с собой.",
      en: "Gentle steadiness outlasts brute force and self-criticism.",
    },
    keywords: {
      ru: ["мягкая сила", "стойкость", "принятие", "спокойствие"],
      en: ["gentleness", "courage", "patience", "nerve"],
    },
    light: {
      ru: "Внутренняя выдержка, тепло к своей уязвимости, спокойная смелость.",
      en: "Quiet resilience, befriending raw emotion, calm courage.",
    },
    shadow: {
      ru: "Усталость от сдерживания, сомнение в себе или вспышка из истощения.",
      en: "Depletion from holding it together, self-doubt, or snapping under strain.",
    },
  },
  {
    id: "major_09_hermit",
    arcana: "major",
    number: 9,
    roman: "IX",
    element: "earth",
    name: { ru: "Отшельник", en: "The Hermit" },
    essence: {
      ru: "Пауза от внешнего шума, чтобы услышать собственный ответ.",
      en: "Stepping away from the noise to hear your own answer.",
    },
    keywords: {
      ru: ["тишина", "поиск", "автономность", "фонарь"],
      en: ["stillness", "seeking", "autonomy", "lantern"],
    },
    light: {
      ru: "Ясность в одиночестве, зрелое решение без спешки.",
      en: "Clarity in solitude, a mature decision without rushing.",
    },
    shadow: {
      ru: "Изоляция из страха, зависание в анализе вместо шага.",
      en: "Isolation out of fear, overthinking instead of acting.",
    },
  },
  {
    id: "major_10_wheel_of_fortune",
    arcana: "major",
    number: 10,
    roman: "X",
    element: "fire",
    name: { ru: "Колесо Фортуны", en: "Wheel of Fortune" },
    essence: {
      ru: "Смена цикла: не всё в твоих руках, но можно поймать удачный поворот.",
      en: "A turning cycle: not everything is controllable, yet you can catch the turn.",
    },
    keywords: {
      ru: ["цикл", "поворот", "случай", "перемена"],
      en: ["cycle", "turning point", "timing", "shift"],
    },
    light: {
      ru: "Своевременная перемена, гибкость, выход из заевшей колеи.",
      en: "Welcome shift, adapting smoothly, stepping out of a loop.",
    },
    shadow: {
      ru: "Сопротивление неизбежному или повторение старого сценария по кругу.",
      en: "Resisting change or replaying the exact same loop.",
    },
  },
  {
    id: "major_11_justice",
    arcana: "major",
    number: 11,
    roman: "XI",
    element: "air",
    name: { ru: "Справедливость", en: "Justice" },
    essence: {
      ru: "Трезвый взгляд на причины и следствия без прикрас и самообмана.",
      en: "Clear-eyed cause and effect without spin or self-deception.",
    },
    keywords: {
      ru: ["честность", "баланс", "факты", "последствия"],
      en: ["clarity", "balance", "accountability", "truth"],
    },
    light: {
      ru: "Взвешенное решение, честный договор, возвращение равновесия.",
      en: "Fair judgment, clean agreements, restoring honest balance.",
    },
    shadow: {
      ru: "Предвзятость, уход от неудобного факта или чрезмерная строгость к себе.",
      en: "Bias, dodging an uncomfortable fact, or harsh self-judgment.",
    },
  },
  {
    id: "major_12_hanged_man",
    arcana: "major",
    number: 12,
    roman: "XII",
    element: "water",
    name: { ru: "Повешенный", en: "The Hanged Man" },
    essence: {
      ru: "Добровольная пауза, чтобы увидеть знакомую задачу под другим углом.",
      en: "A deliberate pause to see a familiar problem upside down.",
    },
    keywords: {
      ru: ["ракурс", "пауза", "отпускание", "переосмысление"],
      en: ["perspective", "pause", "surrender", "reframe"],
    },
    light: {
      ru: "Неожиданное озарение через остановку, освобождение от лишней спешки.",
      en: "Insight gained by pausing, loosening a grip that stopped helping.",
    },
    shadow: {
      ru: "Застревание в ожидании или позиция жертвы вместо решения.",
      en: "Stalling indefinitely or mistaking martyrdom for patience.",
    },
  },
  {
    id: "major_13_death",
    arcana: "major",
    number: 13,
    roman: "XIII",
    element: "water",
    name: { ru: "Смерть", en: "Death" },
    essence: {
      ru: "Естественное завершение этапа освобождает место для живого продолжения.",
      en: "An honest ending clears room for what is ready to grow next.",
    },
    keywords: {
      ru: ["завершение", "переход", "обновление", "отпускание"],
      en: ["ending", "transition", "shedding", "renewal"],
    },
    light: {
      ru: "Чистая точка, прощание с отжившим, облегчение после перемен.",
      en: "Clean closure, shedding old skin, relief once the chapter closes.",
    },
    shadow: {
      ru: "Цепляние за законченный сюжет и страх закрыть дверь.",
      en: "Clinging to a finished chapter and delaying inevitable closure.",
    },
  },
  {
    id: "major_14_temperance",
    arcana: "major",
    number: 14,
    roman: "XIV",
    element: "fire",
    name: { ru: "Умеренность", en: "Temperance" },
    essence: {
      ru: "Тонкая настройка меры: соединяй разное постепенно, без крайностей.",
      en: "Careful blending: combine contrasts patiently instead of swinging to extremes.",
    },
    keywords: {
      ru: ["мера", "синтез", "ритм", "восстановление"],
      en: ["measure", "blending", "pacing", "healing"],
    },
    light: {
      ru: "Ровный темп, примирение противоречий, спокойное восстановление.",
      en: "Sustainable rhythm, integrating opposites, steady recovery.",
    },
    shadow: {
      ru: "Перекос в крайности, нетерпение или потеря внутреннего ритма.",
      en: "All-or-nothing swings, impatience, or losing your steady pace.",
    },
  },
  {
    id: "major_15_devil",
    arcana: "major",
    number: 15,
    roman: "XV",
    element: "earth",
    name: { ru: "Дьявол", en: "The Devil" },
    essence: {
      ru: "Привязанность, соблазн или привычная клетка, замок на которой открыт.",
      en: "An attachment, craving, or familiar cage whose latch is looser than it looks.",
    },
    keywords: {
      ru: ["привязанность", "соблазн", "тень", "импульс"],
      en: ["attachment", "temptation", "shadow", "habit"],
    },
    light: {
      ru: "Честное признание своих желаний и границ; юмор над собственными крючками.",
      en: "Honest look at cravings and hooks; reclaiming agency with humor.",
    },
    shadow: {
      ru: "Автопилот, токсичная привычка или страх снять удобные цепи.",
      en: "Autopilot loops, draining habits, or staying bound out of comfort.",
    },
  },
  {
    id: "major_16_tower",
    arcana: "major",
    number: 16,
    roman: "XVI",
    element: "fire",
    name: { ru: "Башня", en: "The Tower" },
    essence: {
      ru: "Внезапная правда рушит хрупкую конструкцию, которая и так держалась на честном слове.",
      en: "Sudden truth breaks a brittle structure that could not hold much longer.",
    },
    keywords: {
      ru: ["встряска", "прояснение", "слом", "освобождение"],
      en: ["upheaval", "truth", "breakthrough", "release"],
    },
    light: {
      ru: "Момент отрезвления, быстрый выход из иллюзии, чистый воздух после грозы.",
      en: "Sharp wake-up call, cutting through illusion, clear air after the storm.",
    },
    shadow: {
      ru: "Оттягивание неизбежного разговора или паника вместо разбора завалов.",
      en: "Bracing against a needed shake-up or freezing instead of rebuilding.",
    },
  },
  {
    id: "major_17_star",
    arcana: "major",
    number: 17,
    roman: "XVII",
    element: "air",
    name: { ru: "Звезда", en: "The Star" },
    essence: {
      ru: "Тихая надежда, ясность и возвращение доверия после шторма.",
      en: "Quiet hope, open sky, and steady renewal after a storm.",
    },
    keywords: {
      ru: ["надежда", "ясность", "вдохновение", "доверие"],
      en: ["hope", "clarity", "renewal", "openness"],
    },
    light: {
      ru: "Спокойный ориентир, искренность, мягкое восстановление веры в путь.",
      en: "A calm guiding light, openness, gentle trust returning.",
    },
    shadow: {
      ru: "Цинизм из усталости или потеря контакта с тем, что тебя вдохновляет.",
      en: "Weariness turning cynical, or losing sight of what quietly inspires you.",
    },
  },
  {
    id: "major_18_moon",
    arcana: "major",
    number: 18,
    roman: "XVIII",
    element: "water",
    name: { ru: "Луна", en: "The Moon" },
    essence: {
      ru: "Сумерки и туман: не все тени — враги, но шагать лучше внимательно.",
      en: "Twilight and fog: not every shadow is a threat, yet walk with care.",
    },
    keywords: {
      ru: ["туман", "сны", "тревога", "воображение"],
      en: ["fog", "dreams", "uncertainty", "imagination"],
    },
    light: {
      ru: "Богатое воображение, внимание к снам и тонким эмоциональным сигналам.",
      en: "Rich imagination, noticing subtle moods without forcing false certainty.",
    },
    shadow: {
      ru: "Додумывание страхов вместо фактов, путаница и самообман.",
      en: "Projecting fears onto blank spaces, confusion, or spiralling guesses.",
    },
  },
  {
    id: "major_19_sun",
    arcana: "major",
    number: 19,
    roman: "XIX",
    element: "fire",
    name: { ru: "Солнце", en: "The Sun" },
    essence: {
      ru: "Простая радость, тёплая ясность и право быть заметным без защиты.",
      en: "Simple joy, warm clarity, and being openly yourself without armor.",
    },
    keywords: {
      ru: ["радость", "ясность", "тепло", "витальность"],
      en: ["joy", "warmth", "clarity", "vitality"],
    },
    light: {
      ru: "Лёгкость, удачный день, открытость и живая энергия.",
      en: "Uncomplicated lightness, clear outcomes, generous energy.",
    },
    shadow: {
      ru: "Усталость от «обязательного позитива» или временная тучка на ясном небе.",
      en: "Performative cheerfulness, burnout from overexposure, or dimmed optimism.",
    },
  },
  {
    id: "major_20_judgement",
    arcana: "major",
    number: 20,
    roman: "XX",
    element: "fire",
    name: { ru: "Суд", en: "Judgement" },
    essence: {
      ru: "Зов проснуться, подвести честный итог и ответить на своё призвание.",
      en: "A wake-up call to take honest stock and answer what is calling you.",
    },
    keywords: {
      ru: ["пробуждение", "итог", "зов", "переход"],
      en: ["awakening", "reckoning", "calling", "renewal"],
    },
    light: {
      ru: "Освобождение от старой вины, ясный переход на новый уровень.",
      en: "Releasing old guilt, stepping cleanly into a new chapter.",
    },
    shadow: {
      ru: "Самокритика по кругу или игнорирование явного внутреннего зова.",
      en: "Harsh self-criticism or snoozing an unmistakable wake-up call.",
    },
  },
  {
    id: "major_21_world",
    arcana: "major",
    number: 21,
    roman: "XXI",
    element: "earth",
    name: { ru: "Мир", en: "The World" },
    essence: {
      ru: "Целостность и красивое завершение большого круга перед новым горизонтом.",
      en: "Wholeness and satisfying completion of a full cycle before the next horizon.",
    },
    keywords: {
      ru: ["целостность", "финал", "интеграция", "простор"],
      en: ["completion", "wholeness", "integration", "horizon"],
    },
    light: {
      ru: "Ощущение «всё сложилось», зрелый результат, готовность к большему.",
      en: "Pieces clicking together, earned closure, readiness for what opens next.",
    },
    shadow: {
      ru: "Незакрытый хвост в шаге от финиша или страх признать свой успех.",
      en: "Leaving the final 5% unfinished or hesitating to celebrate completion.",
    },
  },
];

export interface SuitMeta {
  suit: Suit;
  element: "water" | "earth" | "air" | "fire";
  ruNom: string;
  ruGen: string;
  en: string;
  domainRu: string;
  domainEn: string;
}

export const WAITE_SUITS: readonly SuitMeta[] = [
  {
    suit: "cups",
    element: "water",
    ruNom: "Кубки",
    ruGen: "Кубков",
    en: "Cups",
    domainRu: "чувств и близости",
    domainEn: "feeling and connection",
  },
  {
    suit: "pentacles",
    element: "earth",
    ruNom: "Пентакли",
    ruGen: "Пентаклей",
    en: "Pentacles",
    domainRu: "дела, тела и опоры",
    domainEn: "craft, body, and resources",
  },
  {
    suit: "swords",
    element: "air",
    ruNom: "Мечи",
    ruGen: "Мечей",
    en: "Swords",
    domainRu: "мысли, правды и границ",
    domainEn: "thought, truth, and boundaries",
  },
  {
    suit: "wands",
    element: "fire",
    ruNom: "Жезлы",
    ruGen: "Жезлов",
    en: "Wands",
    domainRu: "импульса, желания и действия",
    domainEn: "spark, desire, and momentum",
  },
];

export interface RankTemplate {
  number: number;
  courtRank?: CourtRank;
  ru: string;
  en: string;
  essenceRu: (domain: string) => string;
  essenceEn: (domain: string) => string;
  kwRu: string[];
  kwEn: string[];
  lightRu: string;
  lightEn: string;
  shadowRu: string;
  shadowEn: string;
}

export const WAITE_RANKS: readonly RankTemplate[] = [
  {
    number: 1,
    ru: "Туз",
    en: "Ace",
    essenceRu: (d) => `Чистый импульс и свежий росток в сфере ${d}.`,
    essenceEn: (d) => `A clean seed and fresh opening in ${d}.`,
    kwRu: ["искра", "потенциал", "начало", "шанс"],
    kwEn: ["seed", "spark", "opening", "potential"],
    lightRu: "Ясный старт, живой интерес, открытая дверь.",
    lightEn: "Fresh energy, clear opening, a gift worth picking up.",
    shadowRu: "Упущенный импульс или сомнение перед первым шагом.",
    shadowEn: "Hesitation at the doorway or scattered initial energy.",
  },
  {
    number: 2,
    ru: "Двойка",
    en: "Two",
    essenceRu: (d) => `Встреча двух сил, диалог или точка выбора в теме ${d}.`,
    essenceEn: (d) => `A meeting of two forces, balance, or a choice in ${d}.`,
    kwRu: ["диалог", "выбор", "баланс", "пара"],
    kwEn: ["dialogue", "choice", "balance", "pairing"],
    lightRu: "Согласование, взаимность, спокойное взвешивание.",
    lightEn: "Mutual resonance, calm weighing of two paths.",
    shadowRu: "Зависание между двумя стульями или глухой дисбаланс.",
    shadowEn: "Stalemate between options or quiet misalignment.",
  },
  {
    number: 3,
    ru: "Тройка",
    en: "Three",
    essenceRu: (d) => `Первое расширение, совместность и видимый отклик в сфере ${d}.`,
    essenceEn: (d) => `First expansion, collaboration, and visible resonance in ${d}.`,
    kwRu: ["рост", "созвучие", "форма", "отклик"],
    kwEn: ["growth", "collaboration", "expression", "first fruit"],
    lightRu: "Совместный импульс, живая обратная связь, первые плоды.",
    lightEn: "Shared momentum, constructive feedback, early results.",
    shadowRu: "Разлад в группе, боль от расхождения ожиданий или расфокус.",
    shadowEn: "Friction with others, unmet expectations, or scattered effort.",
  },
  {
    number: 4,
    ru: "Четвёрка",
    en: "Four",
    essenceRu: (d) => `Стабилизация, пауза и проверка границ в области ${d}.`,
    essenceEn: (d) => `Stabilization, rest, and boundary check in ${d}.`,
    kwRu: ["пауза", "опора", "границы", "покой"],
    kwEn: ["rest", "stability", "containment", "pause"],
    lightRu: "Передышка, сохранение ресурса, надёжная точка опоры.",
    lightEn: "Needed breather, solid footing, protecting your energy.",
    shadowRu: "Застой, скука или чрезмерная закрытость от нового.",
    shadowEn: "Stagnation, restlessness, or guarding too tightly.",
  },
  {
    number: 5,
    ru: "Пятёрка",
    en: "Five",
    essenceRu: (d) => `Трение, кризис роста и честная проверка на прочность в сфере ${d}.`,
    essenceEn: (d) => `Friction, growing pains, and an honest stress test in ${d}.`,
    kwRu: ["трение", "перелом", "вызов", "проверка"],
    kwEn: ["friction", "tension", "challenge", "turning"],
    lightRu: "Закалка, обнаружение слабого места, стимул перестроиться.",
    lightEn: "Honest feedback from friction, catalyst to adapt.",
    shadowRu: "Застревание в обиде, борьбе ради борьбы или чувстве нехватки.",
    shadowEn: "Dwelling on loss, fighting the wrong battle, or scarcity mindset.",
  },
  {
    number: 6,
    ru: "Шестёрка",
    en: "Six",
    essenceRu: (d) => `Восстановление равновесия, обмен и движение из шторма в теме ${d}.`,
    essenceEn: (d) => `Restoring equilibrium, exchange, and moving past tension in ${d}.`,
    kwRu: ["обмен", "переход", "поддержка", "гармония"],
    kwEn: ["exchange", "passage", "support", "harmony"],
    lightRu: "Честный взаимообмен, заслуженное признание, мягкий переход.",
    lightEn: "Balanced give-and-take, gentle transition, earned recognition.",
    shadowRu: "Перекос в долге, ностальгия вместо настоящего или усталость отдавать.",
    shadowEn: "Uneven exchange, clinging to nostalgia, or over-giving.",
  },
  {
    number: 7,
    ru: "Семёрка",
    en: "Seven",
    essenceRu: (d) => `Личная проверка, стратегия и отсев лишнего в области ${d}.`,
    essenceEn: (d) => `Personal discernment, strategy, and sorting signal from noise in ${d}.`,
    kwRu: ["отбор", "стратегия", "терпение", "позиция"],
    kwEn: ["discernment", "strategy", "patience", "stance"],
    lightRu: "Умение отстоять своё, трезвый отбор вариантов, выдержка.",
    lightEn: "Holding your ground, selective focus, patient refinement.",
    shadowRu: "Распыление на иллюзии, хитрость против себя или оборона без угрозы.",
    shadowEn: "Chasing mirages, defensive tension, or cutting corners.",
  },
  {
    number: 8,
    ru: "Восьмёрка",
    en: "Eight",
    essenceRu: (d) => `Ускорение, мастерство или выход из тесных рамок в сфере ${d}.`,
    essenceEn: (d) => `Momentum, dedicated craft, or stepping beyond old limits in ${d}.`,
    kwRu: ["мастерство", "движение", "фокус", "сдвиг"],
    kwEn: ["craft", "movement", "focus", "shift"],
    lightRu: "Ритмичный прогресс, глубокое погружение, ясный шаг дальше.",
    lightEn: "Clean progress, steady skill-building, decisive movement.",
    shadowRu: "Самоограничение, суета без цели или выгорание в рутине.",
    shadowEn: "Self-imposed limits, frantic haste, or autopilot repetition.",
  },
  {
    number: 9,
    ru: "Девятка",
    en: "Nine",
    essenceRu: (d) => `Личная зрелость и предельный фокус на своём состоянии в теме ${d}.`,
    essenceEn: (d) => `Solo maturity and heightened self-awareness in ${d}.`,
    kwRu: ["зрелость", "автономность", "предел", "насыщенность"],
    kwEn: ["maturity", "autonomy", "threshold", "intensity"],
    lightRu: "Самодостаточность, уверенность в пройденном пути, стойкость.",
    lightEn: "Self-sufficiency, quiet confidence, standing firm near the finish.",
    shadowRu: "Накопленная тревога, настороженность или усталость тащить всё в одиночку.",
    shadowEn: "Spiral of worry, hyper-vigilance, or carrying too much alone.",
  },
  {
    number: 10,
    ru: "Десятка",
    en: "Ten",
    essenceRu: (d) => `Полнота цикла, итог накопленного и порог перемен в сфере ${d}.`,
    essenceEn: (d) => `Fullness of a cycle, culmination, and the threshold of renewal in ${d}.`,
    kwRu: ["итог", "полнота", "порог", "наследие"],
    kwEn: ["culmination", "fullness", "threshold", "legacy"],
    lightRu: "Ощутимое завершение, устойчивый результат, точка, после которой легче.",
    lightEn: "Tangible completion, shared abundance, turning the page cleanly.",
    shadowRu: "Перегруз чужой ношей, усталость от «конца пути» или страх отпустить.",
    shadowEn: "Overload, carrying too many obligations, or resisting a fresh cycle.",
  },
  {
    number: 11,
    courtRank: "page",
    ru: "Паж",
    en: "Page",
    essenceRu: (d) => `Живое любопытство, ученик и первая весточка в теме ${d}.`,
    essenceEn: (d) => `Fresh curiosity, beginner's eyes, and an early signal in ${d}.`,
    kwRu: ["любопытство", "вестник", "проба", "ученик"],
    kwEn: ["curiosity", "messenger", "experiment", "student"],
    lightRu: "Открытость новому, тонкая наблюдательность, смелость учиться.",
    lightEn: "Playful openness, sharp noticing, eager experimentation.",
    shadowRu: "Неуверенность новичка, колкость из защиты или разброс внимания.",
    shadowEn: "Restless distraction, defensive snark, or hesitating to commit.",
  },
  {
    number: 12,
    courtRank: "knight",
    ru: "Рыцарь",
    en: "Knight",
    essenceRu: (d) => `Направленное движение, азарт и проверка действием в сфере ${d}.`,
    essenceEn: (d) => `Committed motion, pursuit, and testing ideas in action around ${d}.`,
    kwRu: ["движение", "порыв", "действие", "поиск"],
    kwEn: ["pursuit", "motion", "commitment", "quest"],
    lightRu: "Смелый шаг, верность задаче, живая динамика.",
    lightEn: "Decisive motion, devotion to the quest, lively follow-through.",
    shadowRu: "Резкость, нетерпение, перегиб или движение без оглядки на других.",
    shadowEn: "Impulsiveness, tunnel vision, or burning past important cues.",
  },
  {
    number: 13,
    courtRank: "queen",
    ru: "Королева",
    en: "Queen",
    essenceRu: (d) => `Внутреннее мастерство, тонкое чувствование и зрелая опора в теме ${d}.`,
    essenceEn: (d) => `Inward mastery, receptive clarity, and grounded fluency in ${d}.`,
    kwRu: ["глубина", "чуткость", "мастерство", "присутствие"],
    kwEn: ["depth", "attunement", "fluency", "presence"],
    lightRu: "Спокойная уверенность, ясные границы, тёплая мудрость.",
    lightEn: "Composed fluency, honest boundaries, warm self-possession.",
    shadowRu: "Эмоциональное истощение, холодность из защиты или растворение в чужом.",
    shadowEn: "Emotional fatigue, icy detachment, or over-absorbing others' moods.",
  },
  {
    number: 14,
    courtRank: "king",
    ru: "Король",
    en: "King",
    essenceRu: (d) => `Зрелое управление, ответственность и устойчивый масштаб в сфере ${d}.`,
    essenceEn: (d) => `Mature stewardship, steady leadership, and clear ownership in ${d}.`,
    kwRu: ["масштаб", "зрелость", "управление", "устойчивость"],
    kwEn: ["stewardship", "mastery", "stability", "leadership"],
    lightRu: "Спокойный авторитет, системный взгляд, надёжная опора для других.",
    lightEn: "Calm authority, long-view judgment, dependable follow-through.",
    shadowRu: "Жёсткость, контроль вместо доверия или усталость держать всё на себе.",
    shadowEn: "Rigidity, over-control, or shutting down warmth to stay in charge.",
  },
];

export function buildMinorCards(
  suits: readonly SuitMeta[],
  ranks: readonly RankTemplate[],
): CanonicalCard[] {
  const result: CanonicalCard[] = [];
  for (const s of suits) {
    for (const r of ranks) {
      result.push({
        id: `${s.suit}_${String(r.number).padStart(2, "0")}`,
        arcana: "minor",
        number: r.number,
        suit: s.suit,
        courtRank: r.courtRank,
        element: s.element,
        name: {
          ru: `${r.ru} ${s.ruGen}`,
          en: `${r.en} of ${s.en}`,
        },
        essence: {
          ru: r.essenceRu(s.domainRu),
          en: r.essenceEn(s.domainEn),
        },
        keywords: {
          ru: [...r.kwRu],
          en: [...r.kwEn],
        },
        light: { ru: r.lightRu, en: r.lightEn },
        shadow: { ru: r.shadowRu, en: r.shadowEn },
      });
    }
  }
  return result;
}

/** The Waite–Smith deck. Its card ids stand for the same archetype in every tarot system. */
export const CANONICAL_CARDS: readonly CanonicalCard[] = [
  ...MAJOR_CARDS,
  ...buildMinorCards(WAITE_SUITS, WAITE_RANKS),
];

export const CARDS_BY_ID: ReadonlyMap<string, CanonicalCard> = new Map(
  CANONICAL_CARDS.map((card) => [card.id, card]),
);

export function getCardById(cardId: string): CanonicalCard | undefined {
  return CARDS_BY_ID.get(cardId);
}

import type { RankTemplate, SuitMeta } from "./cards.ts";
import type { CanonicalCard, LocalizedText, Suit } from "./types.ts";

/**
 * Thoth tarot (FR-08.7). Names and titles are facts of the deck. The explanations are the
 * project's own words: neither the artwork nor the text of its authors is used here.
 */
export const THOTH_MAJORS: Record<string, Partial<CanonicalCard>> = {
  major_00_fool: {
    name: { ru: "Дурак", en: "The Fool" },
    essence: {
      ru: "Ноль до всякого счёта: пустота, из которой может появиться что угодно.",
      en: "Zero before any count: an emptiness from which anything can appear.",
    },
  },
  major_01_magician: {
    name: { ru: "Маг", en: "The Magus" },
    essence: {
      ru: "Слово в движении: связь, ловкость и знание, которое сразу идёт в дело.",
      en: "The word in motion: connection, skill, and knowledge put straight to use.",
    },
  },
  major_02_high_priestess: { name: { ru: "Жрица", en: "The Priestess" } },
  major_06_lovers: {
    essence: {
      ru: "Союз противоположностей: сначала различить две стороны, потом соединить.",
      en: "A marriage of opposites: first tell the two sides apart, then join them.",
    },
  },
  major_08_strength: {
    number: 11,
    roman: "XI",
    name: { ru: "Вожделение", en: "Lust" },
    essence: {
      ru: "Радость от собственной силы: страсть, которую не укрощают, а ведут.",
      en: "Joy in one's own strength: passion that is ridden, not tamed.",
    },
    keywords: {
      ru: ["страсть", "смелость", "творческая сила", "восторг"],
      en: ["passion", "courage", "creative force", "rapture"],
    },
    light: {
      ru: "Полная включённость, смелость хотеть, щедрая энергия.",
      en: "Full involvement, the courage to want, generous energy.",
    },
    shadow: {
      ru: "Упоение собой и сила, которой всё равно, куда литься.",
      en: "Being drunk on oneself, and force that does not care where it goes.",
    },
  },
  major_10_wheel_of_fortune: {
    name: { ru: "Фортуна", en: "Fortune" },
    essence: {
      ru: "Всё вращается, и только центр неподвижен: перемена как постоянный закон.",
      en: "Everything turns and only the hub is still: change as the lasting law.",
    },
  },
  major_11_justice: {
    number: 8,
    roman: "VIII",
    name: { ru: "Урегулирование", en: "Adjustment" },
    essence: {
      ru: "Природа не судит, она выравнивает: каждое действие находит свой ответ.",
      en: "Nature does not judge, it levels out: every action finds its answer.",
    },
    keywords: {
      ru: ["равновесие", "точность", "ответ", "поправка"],
      en: ["balance", "precision", "response", "correction"],
    },
    light: {
      ru: "Точная поправка, честный счёт, равновесие в движении.",
      en: "An exact correction, a fair count, balance while moving.",
    },
    shadow: {
      ru: "Взвешивать без конца и ничего не решить.",
      en: "Weighing without end and deciding nothing.",
    },
  },
  major_14_temperance: {
    name: { ru: "Искусство", en: "Art" },
    essence: {
      ru: "Огонь и вода в одном котле: из несовместимого получается третье.",
      en: "Fire and water in one cauldron: the incompatible turns into a third thing.",
    },
    keywords: {
      ru: ["сплав", "алхимия", "соединение", "проба"],
      en: ["alloy", "alchemy", "combination", "experiment"],
    },
    light: {
      ru: "Удачная смесь, творческое решение, терпение мастера.",
      en: "A mixture that works, a creative answer, a maker's patience.",
    },
    shadow: {
      ru: "Смешать всё сразу и потерять вкус каждой части.",
      en: "Mixing everything at once and losing the taste of each part.",
    },
  },
  major_20_judgement: {
    name: { ru: "Эон", en: "The Aeon" },
    essence: {
      ru: "Начинается другая эпоха: на прошлое смотрят уже по новым правилам.",
      en: "Another age begins: the past is now seen by new rules.",
    },
    keywords: {
      ru: ["новая эпоха", "решение", "пересмотр", "рождение"],
      en: ["new age", "decision", "revision", "birth"],
    },
    light: {
      ru: "Ясный рубеж, право начать по-своему.",
      en: "A clear turning point, the right to begin in one's own way.",
    },
    shadow: {
      ru: "Объявить новое время и нести в него старые обиды.",
      en: "Announcing a new era while carrying old grudges into it.",
    },
  },
  major_21_world: {
    name: { ru: "Вселенная", en: "The Universe" },
    essence: {
      ru: "Работа завершена и стала частью большего: всё нашло своё место.",
      en: "The work is done and part of something larger: everything has found its place.",
    },
  },
};

export const THOTH_SUITS: readonly SuitMeta[] = [
  {
    suit: "cups",
    element: "water",
    ruNom: "Кубки",
    ruGen: "Кубков",
    en: "Cups",
    domainRu: "чувства и любви",
    domainEn: "feeling and love",
  },
  {
    suit: "pentacles",
    element: "earth",
    ruNom: "Диски",
    ruGen: "Дисков",
    en: "Disks",
    domainRu: "тела, труда и вещей",
    domainEn: "body, work, and things",
  },
  {
    suit: "swords",
    element: "air",
    ruNom: "Мечи",
    ruGen: "Мечей",
    en: "Swords",
    domainRu: "ума и анализа",
    domainEn: "mind and analysis",
  },
  {
    suit: "wands",
    element: "fire",
    ruNom: "Жезлы",
    ruGen: "Жезлов",
    en: "Wands",
    domainRu: "воли и огня",
    domainEn: "will and fire",
  },
];

export const THOTH_ACES: Record<Suit, LocalizedText> = {
  wands: { ru: "Корень сил Огня", en: "The Root of the Powers of Fire" },
  cups: { ru: "Корень сил Воды", en: "The Root of the Powers of Water" },
  swords: { ru: "Корень сил Воздуха", en: "The Root of the Powers of Air" },
  pentacles: { ru: "Корень сил Земли", en: "The Root of the Powers of Earth" },
};

/** Aces and the court. The Thoth Knight stands in the place of a King, the Prince in a Knight's. */
export const THOTH_RANKS: Record<number, Partial<RankTemplate>> = {
  1: {
    essenceRu: (d) => `Корень: сила ${d} до того, как у неё появилась форма.`,
    essenceEn: (d) => `The root: the force of ${d} before it takes any form.`,
    lightRu: "Чистая энергия, которую ещё можно направить куда угодно.",
    lightEn: "Pure energy that can still go anywhere.",
    shadowRu: "Принять корень за готовый плод.",
    shadowEn: "Taking the root for the ripe fruit.",
  },
  11: {
    ru: "Принцесса",
    en: "Princess",
    essenceRu: (d) => `Сила ${d} становится телом: замысел можно потрогать.`,
    essenceEn: (d) => `The force of ${d} takes on a body: the idea can be touched.`,
    lightRu: "Воплощение, независимость, начало нового круга.",
    lightEn: "Embodiment, independence, the start of a new round.",
    shadowRu: "Упрямство и капризная тяжесть.",
    shadowEn: "Stubbornness and a moody weight.",
  },
  12: {
    ru: "Принц",
    en: "Prince",
    essenceRu: (d) => `Ум, который разгоняет силу ${d} и даёт ей направление.`,
    essenceEn: (d) => `The mind that sets the force of ${d} moving and gives it a direction.`,
    lightRu: "Замысел в действии, изобретательность, скорость.",
    lightEn: "A design in action, inventiveness, speed.",
    shadowRu: "Идей больше, чем опоры под ними.",
    shadowEn: "More ideas than ground beneath them.",
  },
  13: {
    essenceRu: (d) => `Принимает силу ${d}, вынашивает её и передаёт дальше.`,
    essenceEn: (d) => `Receives the force of ${d}, carries it, and passes it on.`,
    lightRu: "Восприимчивость, терпение, тихое влияние.",
    lightEn: "Receptiveness, patience, quiet influence.",
    shadowRu: "Отражать чужое и потерять своё.",
    shadowEn: "Reflecting others and losing oneself.",
  },
  14: {
    ru: "Рыцарь",
    en: "Knight",
    essenceRu: (d) => `Первый удар силы ${d}: вспыхивает мощно и долго не держится.`,
    essenceEn: (d) => `The first strike of ${d}: it flares up strongly and does not last.`,
    lightRu: "Решимость, натиск, способность начать.",
    lightEn: "Resolve, impact, the ability to begin.",
    shadowRu: "Загореться и не дождаться второго шага.",
    shadowEn: "Catching fire and not waiting for the second step.",
  },
};

type Pair = readonly [ru: string, en: string];
export interface ThothPip {
  title: Pair;
  essence: Pair;
  light: Pair;
  shadow: Pair;
}

const pip = (title: Pair, essence: Pair, light: Pair, shadow: Pair): ThothPip => ({
  title,
  essence,
  light,
  shadow,
});

/** Cards Two to Ten of each suit, each with its own title. */
export const THOTH_PIPS: Record<Suit, readonly ThothPip[]> = {
  wands: [
    pip(
      ["Владычество", "Dominion"],
      [
        "Воля впервые берёт власть и задаёт правила.",
        "Will takes charge for the first time and sets the rules.",
      ],
      ["Смелое начало, ясное «я решаю».", "A bold start, a clear “I decide”."],
      ["Ломать, чтобы доказать, что можешь.", "Breaking things to prove you can."],
    ),
    pip(
      ["Добродетель", "Virtue"],
      [
        "Сила в согласии с собой: действие честно и просто.",
        "Strength at one with itself: the act is honest and simple.",
      ],
      ["Прямота, весна, доверие к своему пути.", "Directness, spring, trust in one's way."],
      ["Гордость собственной правотой.", "Pride in being right."],
    ),
    pip(
      ["Завершение", "Completion"],
      [
        "Начатое закрыло свой круг и держит порядок.",
        "What was begun has closed its circle and holds its order.",
      ],
      ["Готовая работа, согласие, передышка.", "Finished work, accord, a rest."],
      ["Порядок, который боится следующего шага.", "An order that fears the next step."],
    ),
    pip(
      ["Борьба", "Strife"],
      [
        "Огонь сдавлен и ищет выхода: спор, трение, напряжение.",
        "Fire is pressed down and looks for a way out: argument, friction, strain.",
      ],
      ["Конфликт, который называет проблему вслух.", "A conflict that names the problem out loud."],
      ["Спорить ради самого спора.", "Fighting for the sake of the fight."],
    ),
    pip(
      ["Победа", "Victory"],
      [
        "Сила нашла равновесие, и победа пришла по праву.",
        "Strength has found its balance and the win is earned.",
      ],
      ["Признание, щедрость, твёрдая радость.", "Recognition, generosity, solid joy."],
      ["Верить, что так теперь будет всегда.", "Believing it will now always be so."],
    ),
    pip(
      ["Доблесть", "Valour"],
      [
        "Порядок распался, остаётся личная смелость.",
        "The ranks have broken and only personal courage is left.",
      ],
      ["Стоять за своё без поддержки.", "Standing up for something without support."],
      ["Геройство там, где хватило бы разговора.", "Heroics where a talk would do."],
    ),
    pip(
      ["Стремительность", "Swiftness"],
      [
        "Энергия стала светом и речью: всё решает скорость.",
        "Energy has turned into light and speech: speed decides.",
      ],
      ["Быстрая весть, ясная мысль, лёгкий ход.", "Quick news, a clear thought, an easy pace."],
      ["Проскочить мимо главного.", "Rushing past what matters."],
    ),
    pip(
      ["Сила", "Strength"],
      [
        "Опора в самой перемене: гибкость и есть прочность.",
        "Support in change itself: being flexible is being strong.",
      ],
      ["Стойкость, запас сил, точный выпад.", "Endurance, reserves, a precise strike."],
      ["Держать оборону, когда уже можно отдохнуть.", "Staying on guard when rest is allowed."],
    ),
    pip(
      ["Угнетение", "Oppression"],
      [
        "Воля оторвалась от смысла и давит всех, включая хозяина.",
        "Will has lost touch with meaning and weighs on everyone, its owner included.",
      ],
      ["Увидеть, что ноша давно чужая.", "Seeing that the load has long been someone else's."],
      ["Тащить и заставлять тащить других.", "Hauling on and making others haul."],
    ),
  ],
  cups: [
    pip(
      ["Любовь", "Love"],
      [
        "Две воли встретились и признали друг друга.",
        "Two wills have met and recognised each other.",
      ],
      ["Взаимность, радость, общий тон.", "Mutuality, joy, a shared tone."],
      [
        "Раствориться вдвоём и забыть остальной мир.",
        "Dissolving into two and forgetting the world.",
      ],
    ),
    pip(
      ["Изобилие", "Abundance"],
      [
        "Любовь приносит плоды, и их хватает на всех.",
        "Love bears fruit and there is enough for everyone.",
      ],
      ["Щедрость, праздник, благодарность.", "Generosity, celebration, gratitude."],
      ["Брать, не замечая, что это подарок.", "Taking without noticing it is a gift."],
    ),
    pip(
      ["Роскошь", "Luxury"],
      [
        "Удовольствие устроилось удобно и уже привыкает к себе.",
        "Pleasure has settled in comfortably and is getting used to itself.",
      ],
      ["Забота, уют, умение принимать.", "Care, comfort, the ability to receive."],
      ["Сладость, за которой не видно усталости.", "Sweetness that hides the weariness."],
    ),
    pip(
      ["Разочарование", "Disappointment"],
      [
        "Ждали одного, пришло другое: чувство осталось без воды.",
        "One thing was expected and another came: feeling is left without water.",
      ],
      ["Честно увидеть, чего на самом деле ждали.", "Seeing honestly what was really expected."],
      ["Жить внутри несбывшегося.", "Living inside what never happened."],
    ),
    pip(
      ["Наслаждение", "Pleasure"],
      [
        "Чувство течёт легко, без усилия и без вины.",
        "Feeling flows easily, without effort or guilt.",
      ],
      ["Гармония, тепло, живой обмен.", "Harmony, warmth, a living exchange."],
      ["Требовать, чтобы так было каждый день.", "Demanding that every day be like this."],
    ),
    pip(
      ["Разврат", "Debauch"],
      ["Удовольствие без меры превращается в туман.", "Pleasure without measure turns into fog."],
      ["Заметить, что сладкое уже не радует.", "Noticing that the sweet no longer pleases."],
      [
        "Убегать в иллюзию и называть это чувством.",
        "Escaping into illusion and calling it feeling.",
      ],
    ),
    pip(
      ["Леность", "Indolence"],
      [
        "Сил на чувство не осталось, вода стоит.",
        "There is no strength left to feel, the water stands still.",
      ],
      ["Право остановиться и уйти от пустого.", "The right to stop and leave what is empty."],
      [
        "Отдавать там, где давно ничего не возвращается.",
        "Giving where nothing has come back for a long time.",
      ],
    ),
    pip(
      ["Счастье", "Happiness"],
      [
        "Всё на своих местах, и этого достаточно.",
        "Everything is in its place and that is enough.",
      ],
      ["Полнота, доброта, спокойная вера.", "Fullness, kindness, calm faith."],
      ["Самодовольство вместо благодарности.", "Smugness in place of gratitude."],
    ),
    pip(
      ["Пресыщенность", "Satiety"],
      [
        "Желание сбылось до конца, и хочется другого.",
        "The wish has come true to the last drop, and something else is wanted.",
      ],
      ["Понять, что эта чаша уже полна.", "Understanding that this cup is already full."],
      ["Добавлять ещё, чтобы не смотреть внутрь.", "Pouring more so as not to look inside."],
    ),
  ],
  swords: [
    pip(
      ["Мир", "Peace"],
      [
        "Две мысли перестали спорить и держат тишину.",
        "Two thoughts have stopped arguing and keep the silence.",
      ],
      ["Перемирие с собой, ясное молчание.", "Peace with oneself, clear silence."],
      [
        "Покой, купленный тем, что о главном молчат.",
        "A calm bought by not naming the main thing.",
      ],
    ),
    pip(
      ["Печаль", "Sorrow"],
      [
        "Мысль дошла до боли, которую нельзя объяснить.",
        "Thought has reached a pain that cannot be explained.",
      ],
      ["Горе, которому дали место.", "Grief that is given its place."],
      [
        "Разбирать боль на части вместо того, чтобы её прожить.",
        "Taking pain apart instead of living it.",
      ],
    ),
    pip(
      ["Перемирие", "Truce"],
      [
        "Спор остановлен правилом, а не согласием.",
        "The dispute is stopped by a rule, not by agreement.",
      ],
      ["Передышка, порядок, время подумать.", "A breather, order, time to think."],
      ["Компромисс, который никого не устраивает.", "A compromise that suits no one."],
    ),
    pip(
      ["Поражение", "Defeat"],
      [
        "Мысль ослабла: спор проигран ещё до слов.",
        "Thought has weakened: the argument is lost before a word is said.",
      ],
      ["Признать проигрыш и сберечь силы.", "Admitting the loss and saving strength."],
      ["Искать виноватого и мстить себе.", "Looking for someone to blame and turning on oneself."],
    ),
    pip(
      ["Наука", "Science"],
      [
        "Ум в равновесии: вопрос поставлен точно, ответ можно проверить.",
        "The mind in balance: the question is exact and the answer can be tested.",
      ],
      ["Ясность, метод, честный опыт.", "Clarity, method, a fair experiment."],
      ["Знать про жизнь всё, кроме неё самой.", "Knowing all about life except life itself."],
    ),
    pip(
      ["Тщетность", "Futility"],
      [
        "Много мелких доводов тянут мысль в разные стороны.",
        "Many small arguments pull the thought apart.",
      ],
      ["Увидеть, что способ не подходит.", "Seeing that the method does not fit."],
      ["Сдаться раньше, чем началось.", "Giving up before it has begun."],
    ),
    pip(
      ["Вмешательство", "Interference"],
      [
        "Случайные помехи сбивают ясную мысль.",
        "Chance interruptions knock a clear thought off course.",
      ],
      ["Терпение к мелочам, которые мешают.", "Patience with the small things in the way."],
      ["Застрять в деталях и потерять дорогу.", "Getting stuck in details and losing the road."],
    ),
    pip(
      ["Жестокость", "Cruelty"],
      [
        "Ум без сердца режет, и чаще всего себя.",
        "Mind without heart cuts, and most often itself.",
      ],
      ["Услышать, каким голосом говоришь с собой.", "Hearing the voice you use with yourself."],
      ["Ночные мысли, которые принимают за правду.", "Night thoughts taken for the truth."],
    ),
    pip(
      ["Крушение", "Ruin"],
      [
        "Мысль дошла до края и рассыпалась: дальше так думать нельзя.",
        "Thought has reached the edge and fallen apart: this way of thinking is over.",
      ],
      ["Конец ложной идеи, место для другой.", "The end of a false idea, room for another."],
      ["Принять один провал за приговор.", "Taking one failure for a verdict."],
    ),
  ],
  pentacles: [
    pip(
      ["Перемена", "Change"],
      [
        "Одно перетекает в другое, и так сохраняется устойчивость.",
        "One thing flows into another, and that is how stability is kept.",
      ],
      ["Гибкость, ритм, полезный оборот.", "Flexibility, rhythm, a useful turn."],
      ["Менять всё, чтобы ничего не менять.", "Changing everything so that nothing changes."],
    ),
    pip(
      ["Работа", "Works"],
      [
        "Замысел встал на землю: детали соединяются в дело.",
        "The design is on the ground: parts join into a work.",
      ],
      ["Ремесло, участие, видимый ход.", "Craft, involvement, visible progress."],
      ["Трудиться, забыв зачем.", "Labouring and forgetting what for."],
    ),
    pip(
      ["Власть", "Power"],
      [
        "Прочные стены: у вещей есть хозяин, порядок и охрана.",
        "Solid walls: things have an owner, an order, and a guard.",
      ],
      ["Надёжность, защита, твёрдая основа.", "Reliability, protection, a firm base."],
      ["Сторожить то, чем уже не пользуешься.", "Guarding what is no longer used."],
    ),
    pip(
      ["Беспокойство", "Worry"],
      [
        "Под основанием что-то сдвинулось, и мысль ходит по кругу.",
        "Something has shifted under the base, and the mind goes in circles.",
      ],
      ["Тревога как сигнал проверить опору.", "Worry as a signal to check the ground."],
      ["Переживать вместо того, чтобы чинить.", "Fretting instead of fixing."],
    ),
    pip(
      ["Успех", "Success"],
      [
        "Труд и удача сошлись: вещи складываются сами.",
        "Work and luck have met: things fall into place.",
      ],
      ["Благоприятный час, щедрый обмен.", "A favourable hour, a generous exchange."],
      ["Забыть, что этот час проходит.", "Forgetting that the hour will pass."],
    ),
    pip(
      ["Неудача", "Failure"],
      [
        "Посаженное не растёт: силы вложены не туда.",
        "What was planted does not grow: the effort went to the wrong place.",
      ],
      ["Вовремя перестать поливать камень.", "Stopping in time to water a stone."],
      ["Опустить руки там, где нужен другой способ.", "Giving up where another way is needed."],
    ),
    pip(
      ["Благоразумие", "Prudence"],
      [
        "Забота о мелочах и терпение: дерево растёт в тени.",
        "Care for small things and patience: the tree grows in the shade.",
      ],
      ["Бережность, мастерство, долгий срок.", "Thrift, craft, the long term."],
      ["Осторожность, за которой прячется страх.", "Caution that hides a fear."],
    ),
    pip(
      ["Прибыль", "Gain"],
      ["Вложенное возвращается с добавкой.", "What was put in comes back with interest."],
      ["Заслуженный доход, радость от сделанного.", "Earned income, pleasure in what is done."],
      ["Считать только то, что можно пересчитать.", "Counting only what can be counted."],
    ),
    pip(
      ["Богатство", "Wealth"],
      [
        "Накоплено всё, что можно: пора вернуть это в жизнь.",
        "All that can be gathered is gathered: time to put it back into life.",
      ],
      ["Наследство, польза для других, полный дом.", "A legacy, benefit to others, a full house."],
      ["Склад, в котором никто не живёт.", "A warehouse where no one lives."],
    ),
  ],
};

import type { LocalizedText, ReferenceCard } from "./types.ts";

interface Row {
  slug: string;
  name: LocalizedText;
  aliases: string;
  essence: LocalizedText;
  ru: string;
  en: string;
}

const t = (ru: string, en: string): LocalizedText => ({ ru, en });

/** The 36 cards in their fixed order, with keywords per language (FR-08.5). The explanations are the project's own words. */
const ROWS: readonly Row[] = [
  {
    slug: "rider",
    name: t("Всадник", "Rider"),
    aliases: "вестник cavalier horseman",
    essence: t(
      "Кто-то или что-то уже в пути: весть, гость, новость.",
      "Someone or something is on the way: news, a guest, a message.",
    ),
    ru: "весть, приход, скорость",
    en: "news, arrival, speed",
  },
  {
    slug: "clover",
    name: t("Клевер", "Clover"),
    aliases: "трефы trefle",
    essence: t(
      "Маленькая удача, которая длится недолго.",
      "A small piece of luck that does not last long.",
    ),
    ru: "удача, шанс, лёгкость",
    en: "luck, chance, lightness",
  },
  {
    slug: "ship",
    name: t("Корабль", "Ship"),
    aliases: "парусник vaisseau",
    essence: t("Путь далеко от привычного берега.", "A voyage far from the usual shore."),
    ru: "поездка, расстояние, тоска",
    en: "journey, distance, longing",
  },
  {
    slug: "house",
    name: t("Дом", "House"),
    aliases: "maison",
    essence: t(
      "Свои стены, семья и то, что даёт опору.",
      "One's own walls, family, and what gives support.",
    ),
    ru: "дом, семья, безопасность",
    en: "home, family, safety",
  },
  {
    slug: "tree",
    name: t("Дерево", "Tree"),
    aliases: "деревья trees arbres",
    essence: t(
      "Здоровье, корни и всё, что растёт медленно.",
      "Health, roots, and everything that grows slowly.",
    ),
    ru: "здоровье, корни, время",
    en: "health, roots, time",
  },
  {
    slug: "clouds",
    name: t("Тучи", "Clouds"),
    aliases: "облака облако nuages",
    essence: t(
      "Ясности пока нет: видно только часть.",
      "There is no clarity yet: only a part can be seen.",
    ),
    ru: "туман, сомнение, путаница",
    en: "fog, doubt, confusion",
  },
  {
    slug: "snake",
    name: t("Змея", "Snake"),
    aliases: "serpent",
    essence: t(
      "Дорога в обход: сложность, хитрость, чужой интерес.",
      "The roundabout way: complication, cunning, someone's interest.",
    ),
    ru: "изгиб, соблазн, осложнение",
    en: "detour, temptation, complication",
  },
  {
    slug: "coffin",
    name: t("Гроб", "Coffin"),
    aliases: "cercueil",
    essence: t("Конец, после которого становится тихо.", "An ending after which it is quiet."),
    ru: "конец, пауза, отпускание",
    en: "ending, pause, letting go",
  },
  {
    slug: "bouquet",
    name: t("Букет", "Bouquet"),
    aliases: "цветы flowers",
    essence: t(
      "Подарок, приглашение, приятный жест.",
      "A gift, an invitation, a pleasant gesture.",
    ),
    ru: "подарок, красота, внимание",
    en: "gift, beauty, attention",
  },
  {
    slug: "scythe",
    name: t("Коса", "Scythe"),
    aliases: "faux faulx",
    essence: t(
      "Быстро и резко: срез, решение, риск.",
      "Fast and sharp: a cut, a decision, a risk.",
    ),
    ru: "разрыв, решение, внезапность",
    en: "cut, decision, suddenness",
  },
  {
    slug: "whip",
    name: t("Метла", "Whip"),
    aliases: "плеть розги прут веник broom rod birch verge",
    essence: t(
      "То, что повторяется: спор, привычка, упражнение.",
      "What repeats: an argument, a habit, an exercise.",
    ),
    ru: "спор, повтор, тренировка",
    en: "argument, repetition, practice",
  },
  {
    slug: "birds",
    name: t("Птицы", "Birds"),
    aliases: "совы сова owls owl oiseaux",
    essence: t("Разговоры, звонки и суета вокруг них.", "Talk, calls, and the bustle around them."),
    ru: "разговор, волнение, пара",
    en: "talk, nerves, a couple",
  },
  {
    slug: "child",
    name: t("Ребёнок", "Child"),
    aliases: "дитя enfant",
    essence: t("Новое, маленькое и доверчивое.", "Something new, small, and trusting."),
    ru: "начало, простота, доверие",
    en: "beginning, simplicity, trust",
  },
  {
    slug: "fox",
    name: t("Лиса", "Fox"),
    aliases: "лис renard",
    essence: t(
      "Смотреть в оба: здесь что-то не так или кто-то хитрит.",
      "Keep your eyes open: something is off or someone is being sly.",
    ),
    ru: "хитрость, осторожность, расчёт",
    en: "cunning, caution, self-interest",
  },
  {
    slug: "bear",
    name: t("Медведь", "Bear"),
    aliases: "ours",
    essence: t(
      "Большая сила: защита, власть, деньги.",
      "Great strength: protection, power, money.",
    ),
    ru: "сила, покровитель, власть",
    en: "strength, protector, power",
  },
  {
    slug: "stars",
    name: t("Звёзды", "Stars"),
    aliases: "звезда star etoile",
    essence: t(
      "Ориентир на тёмном небе: надежда и план.",
      "A bearing in the dark sky: hope and a plan.",
    ),
    ru: "надежда, направление, ясность",
    en: "hope, direction, clarity",
  },
  {
    slug: "stork",
    name: t("Аист", "Stork"),
    aliases: "cigogne",
    essence: t(
      "Перемена, часто к лучшему: переезд, новый порядок.",
      "A change, often for the better: a move, a new order.",
    ),
    ru: "перемена, переезд, обновление",
    en: "change, relocation, renewal",
  },
  {
    slug: "dog",
    name: t("Собака", "Dog"),
    aliases: "пёс chien",
    essence: t("Друг, на которого можно положиться.", "A friend you can rely on."),
    ru: "дружба, верность, поддержка",
    en: "friendship, loyalty, support",
  },
  {
    slug: "tower",
    name: t("Башня", "Tower"),
    aliases: "haute tour",
    essence: t(
      "Стоит отдельно: учреждение, граница, взгляд сверху.",
      "Stands apart: an institution, a boundary, a view from above.",
    ),
    ru: "граница, система, одиночество",
    en: "boundary, system, solitude",
  },
  {
    slug: "garden",
    name: t("Сад", "Garden"),
    aliases: "парк park jardin",
    essence: t("Место, где встречаются люди.", "The place where people meet."),
    ru: "общество, встреча, публичность",
    en: "society, meeting, public life",
  },
  {
    slug: "mountain",
    name: t("Гора", "Mountain"),
    aliases: "горы mountains montagne",
    essence: t(
      "Препятствие, которое требует времени и сил.",
      "An obstacle that takes time and strength.",
    ),
    ru: "преграда, задержка, вызов",
    en: "obstacle, delay, challenge",
  },
  {
    slug: "crossroads",
    name: t("Развилка", "Crossroads"),
    aliases: "дорога дороги перекрёсток пути выбор paths path roads ways chemins",
    essence: t(
      "Несколько дорог: выбор остаётся за тобой.",
      "Several roads: the choice is yours to make.",
    ),
    ru: "выбор, варианты, решение",
    en: "choice, options, decision",
  },
  {
    slug: "mice",
    name: t("Крысы", "Mice"),
    aliases: "мыши мышь крыса rats mouse souris",
    essence: t(
      "Что-то понемногу убывает: силы, деньги, покой.",
      "Something is wearing away: strength, money, peace of mind.",
    ),
    ru: "потеря, тревога, износ",
    en: "loss, worry, wear",
  },
  {
    slug: "heart",
    name: t("Сердце", "Heart"),
    aliases: "coeur",
    essence: t(
      "Любовь, радость и то, что делается от души.",
      "Love, joy, and what is done wholeheartedly.",
    ),
    ru: "любовь, радость, прощение",
    en: "love, joy, forgiveness",
  },
  {
    slug: "ring",
    name: t("Кольцо", "Ring"),
    aliases: "anneau bague",
    essence: t(
      "Договор, союз, обещание, которое связывает.",
      "A contract, a union, a promise that binds.",
    ),
    ru: "договор, связь, обязательство",
    en: "contract, bond, commitment",
  },
  {
    slug: "book",
    name: t("Книга", "Book"),
    aliases: "livre",
    essence: t(
      "Знание или тайна: что-то ещё не прочитано.",
      "Knowledge or a secret: something has not been read yet.",
    ),
    ru: "тайна, учёба, знание",
    en: "secret, study, knowledge",
  },
  {
    slug: "letter",
    name: t("Письмо", "Letter"),
    aliases: "lettre конверт",
    essence: t("Сообщение, документ, слова на бумаге.", "A message, a document, words on paper."),
    ru: "сообщение, документ, ответ",
    en: "message, document, reply",
  },
  {
    slug: "man",
    name: t("Мужчина", "Man"),
    aliases: "господин кавалер gentleman monsieur",
    essence: t(
      "Человек, о котором речь: ты или кто-то важный.",
      "The person in question: you or someone who matters.",
    ),
    ru: "человек, личность, роль",
    en: "person, character, role",
  },
  {
    slug: "woman",
    name: t("Женщина", "Woman"),
    aliases: "дама госпожа lady dame",
    essence: t(
      "Человек, о котором речь: ты или кто-то важный.",
      "The person in question: you or someone who matters.",
    ),
    ru: "человек, личность, роль",
    en: "person, character, role",
  },
  {
    slug: "lilies",
    name: t("Лилии", "Lilies"),
    aliases: "лилия lily lis",
    essence: t(
      "Зрелость, спокойствие и опыт прожитых лет.",
      "Maturity, calm, and the experience of years.",
    ),
    ru: "покой, опыт, достоинство",
    en: "calm, experience, dignity",
  },
  {
    slug: "sun",
    name: t("Солнце", "Sun"),
    aliases: "soleil",
    essence: t("Успех, тепло и много сил.", "Success, warmth, and plenty of energy."),
    ru: "успех, энергия, ясность",
    en: "success, energy, clarity",
  },
  {
    slug: "moon",
    name: t("Луна", "Moon"),
    aliases: "lune",
    essence: t(
      "Чувства, признание, работа воображения.",
      "Feelings, recognition, the work of imagination.",
    ),
    ru: "чувства, признание, цикл",
    en: "feelings, recognition, cycle",
  },
  {
    slug: "key",
    name: t("Ключ", "Key"),
    aliases: "clef cle",
    essence: t("Решение найдено, дверь открывается.", "The answer is found and the door opens."),
    ru: "решение, уверенность, доступ",
    en: "solution, certainty, access",
  },
  {
    slug: "fish",
    name: t("Рыбы", "Fish"),
    aliases: "рыба fishes poissons",
    essence: t("Деньги, дела и всё, что течёт.", "Money, business, and everything that flows."),
    ru: "деньги, поток, изобилие",
    en: "money, flow, abundance",
  },
  {
    slug: "anchor",
    name: t("Якорь", "Anchor"),
    aliases: "ancre",
    essence: t(
      "Надёжность: здесь можно остановиться надолго.",
      "Reliability: a place to stay for long.",
    ),
    ru: "стабильность, работа, упорство",
    en: "stability, work, persistence",
  },
  {
    slug: "cross",
    name: t("Крест", "Cross"),
    aliases: "croix",
    essence: t(
      "Ноша, которую несут, и смысл, который в ней находят.",
      "A burden carried, and the meaning found in it.",
    ),
    ru: "ноша, судьба, испытание",
    en: "burden, fate, trial",
  },
];

export const LENORMAND_CARDS: readonly ReferenceCard[] = ROWS.map(
  ({ slug, name, aliases, essence, ru, en }, index) => ({
    id: `lenormand_${String(index + 1).padStart(2, "0")}_${slug}`,
    number: index + 1,
    name,
    aliases: aliases.split(" "),
    essence,
    keywords: { ru: ru.split(", "), en: en.split(", ") },
  }),
);

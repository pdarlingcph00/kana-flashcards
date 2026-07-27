// Flashcard data for hiragana, katakana, and the top 50 most common kanji.
// Each card: { id, front, back, reading (romaji), meaning (kanji only), category }

function kanaSet(prefix, rows) {
  const cards = [];
  for (const [kana, romaji] of rows) {
    cards.push({ id: `${prefix}-${romaji}-${kana}`, front: kana, romaji, category: prefix });
  }
  return cards;
}

const HIRAGANA_BASIC = [
  ["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"],
  ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
  ["さ", "sa"], ["し", "shi"], ["す", "su"], ["せ", "se"], ["そ", "so"],
  ["た", "ta"], ["ち", "chi"], ["つ", "tsu"], ["て", "te"], ["と", "to"],
  ["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"],
  ["は", "ha"], ["ひ", "hi"], ["ふ", "fu"], ["へ", "he"], ["ほ", "ho"],
  ["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"],
  ["や", "ya"], ["ゆ", "yu"], ["よ", "yo"],
  ["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"],
  ["わ", "wa"], ["を", "wo"], ["ん", "n"],
];

const HIRAGANA_DAKUTEN = [
  ["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"],
  ["ざ", "za"], ["じ", "ji"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"],
  ["だ", "da"], ["ぢ", "ji"], ["づ", "zu"], ["で", "de"], ["ど", "do"],
  ["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"],
  ["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぺ", "pe"], ["ぽ", "po"],
];

const KATAKANA_BASIC = [
  ["ア", "a"], ["イ", "i"], ["ウ", "u"], ["エ", "e"], ["オ", "o"],
  ["カ", "ka"], ["キ", "ki"], ["ク", "ku"], ["ケ", "ke"], ["コ", "ko"],
  ["サ", "sa"], ["シ", "shi"], ["ス", "su"], ["セ", "se"], ["ソ", "so"],
  ["タ", "ta"], ["チ", "chi"], ["ツ", "tsu"], ["テ", "te"], ["ト", "to"],
  ["ナ", "na"], ["ニ", "ni"], ["ヌ", "nu"], ["ネ", "ne"], ["ノ", "no"],
  ["ハ", "ha"], ["ヒ", "hi"], ["フ", "fu"], ["ヘ", "he"], ["ホ", "ho"],
  ["マ", "ma"], ["ミ", "mi"], ["ム", "mu"], ["メ", "me"], ["モ", "mo"],
  ["ヤ", "ya"], ["ユ", "yu"], ["ヨ", "yo"],
  ["ラ", "ra"], ["リ", "ri"], ["ル", "ru"], ["レ", "re"], ["ロ", "ro"],
  ["ワ", "wa"], ["ヲ", "wo"], ["ン", "n"],
];

const KATAKANA_DAKUTEN = [
  ["ガ", "ga"], ["ギ", "gi"], ["グ", "gu"], ["ゲ", "ge"], ["ゴ", "go"],
  ["ザ", "za"], ["ジ", "ji"], ["ズ", "zu"], ["ゼ", "ze"], ["ゾ", "zo"],
  ["ダ", "da"], ["ヂ", "ji"], ["ヅ", "zu"], ["デ", "de"], ["ド", "do"],
  ["バ", "ba"], ["ビ", "bi"], ["ブ", "bu"], ["ベ", "be"], ["ボ", "bo"],
  ["パ", "pa"], ["ピ", "pi"], ["プ", "pu"], ["ペ", "pe"], ["ポ", "po"],
];

const KANJI_TOP_50 = [
  ["日", "day / sun", "nichi, jitsu", "hi, -bi, ka"],
  ["一", "one", "ichi, itsu", "hito-"],
  ["国", "country", "koku", "kuni"],
  ["人", "person", "jin, nin", "hito"],
  ["年", "year", "nen", "toshi"],
  ["大", "big", "dai, tai", "oo-"],
  ["十", "ten", "juu, jittou", "too"],
  ["二", "two", "ni", "futa"],
  ["本", "book / origin", "hon", "moto"],
  ["中", "middle / inside", "chuu", "naka"],
  ["長", "long / chief", "chou", "naga-i"],
  ["出", "exit / go out", "shutsu, sui", "de-ru, da-su"],
  ["三", "three", "san", "mit-tsu"],
  ["時", "time", "ji", "toki"],
  ["行", "go / line", "kou, gyou", "i-ku, okona-u"],
  ["見", "see", "ken", "mi-ru"],
  ["月", "month / moon", "getsu, gatsu", "tsuki"],
  ["分", "minute / part / understand", "bun, fun, bu", "wa-keru"],
  ["後", "after / behind", "go, kou", "ato, ushi-ro"],
  ["前", "before / front", "zen", "mae"],
  ["生", "life / birth", "sei, shou", "i-kiru, u-mareru, nama"],
  ["五", "five", "go", "itsu-tsu"],
  ["間", "interval / between", "kan, ken", "aida, ma"],
  ["上", "up / above", "jou", "ue, a-garu"],
  ["東", "east", "tou", "higashi"],
  ["四", "four", "shi", "yon, yot-tsu"],
  ["今", "now", "kon", "ima"],
  ["金", "money / gold", "kin, kon", "kane"],
  ["九", "nine", "kyuu, ku", "kokono-tsu"],
  ["入", "enter", "nyuu", "i-ru, hai-ru"],
  ["学", "study / learning", "gaku", "mana-bu"],
  ["高", "high / expensive", "kou", "taka-i"],
  ["円", "yen / circle", "en", "maru-i"],
  ["子", "child", "shi, su", "ko"],
  ["外", "outside", "gai, ge", "soto, hoka"],
  ["八", "eight", "hachi", "yat-tsu"],
  ["六", "six", "roku", "mut-tsu"],
  ["下", "down / below", "ka, ge", "shita, sa-garu"],
  ["来", "come", "rai", "ku-ru"],
  ["気", "spirit / energy", "ki, ke", "—"],
  ["小", "small", "shou", "chii-sai"],
  ["七", "seven", "shichi", "nana-tsu"],
  ["山", "mountain", "san", "yama"],
  ["話", "talk / story", "wa", "hana-su"],
  ["女", "woman", "jo, nyo", "onna"],
  ["北", "north", "hoku", "kita"],
  ["電", "electricity", "den", "—"],
  ["校", "school", "kou", "—"],
  ["語", "language", "go", "kata-ru"],
  ["千", "thousand", "sen", "chi"],
];

function buildDeck() {
  const cards = [
    ...kanaSet("hiragana", HIRAGANA_BASIC),
    ...kanaSet("hiragana", HIRAGANA_DAKUTEN),
    ...kanaSet("katakana", KATAKANA_BASIC),
    ...kanaSet("katakana", KATAKANA_DAKUTEN),
  ];
  KANJI_TOP_50.forEach(([kanji, meaning, on, kun], i) => {
    cards.push({
      id: `kanji-${i}-${kanji}`,
      front: kanji,
      meaning,
      onyomi: on,
      kunyomi: kun,
      category: "kanji",
    });
  });
  return cards;
}

const DECK = buildDeck();

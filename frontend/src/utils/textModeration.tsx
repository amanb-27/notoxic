export const INAPPROPRIATE_WORDS: string[] = [
  "nude",
  "naked",
  "porn",
  "xxx",
  "sex",
  "sexvideo",
  "explicit",
  "obscene",
  "nsfw",
  "adult",
  "adultvideo",
  "adultcontent",
  "dirty",
  "dirtychat",
  "dirtytalk",
  "horny",
  "lust",
  "sexual",
  "sensual",
  "fetish",
  "kinky",
  "bdsm",
  "erotic",
  "makeout",
  "hookup",
  "one night stand",
  "quickie",
  "bedroom",
  "foreplay",
  "intimate",
  "seduce",
  "seduction",
  "turn on",
  "turnoff",
  "aroused",
  "orgasm",
  "moan",
  "pleasure",
  "fantasy",
  "roleplay",
  "dominant",
  "submissive",

  "private parts",
  "body parts",
  "show body",
  "show yourself",
  "send pic",
  "send nudes",
  "nudes",
  "nude pic",
  "nude pics",
  "private photo",
  "private video",
  "leaked video",
  "leaked pic",

  "onlyfans",
  "camgirl",
  "camboy",
  "webcam",
  "live cam",
  "cam show",
  "strip",
  "stripper",
  "stripping",
  "strip show",

  "escort",
  "call girl",
  "paid girl",
  "paid boy",
  "escort service",

  "dating for fun",
  "casual fun",
  "fun night",
  "night fun",
  "adult chat",
  "18+",
  "21+",
  "mature content",
  "not safe for work",

  "touch me",
  "kiss me",
  "come to bed",
  "sleep with me",
  "do it with me",
  "come closer",
  "come tonight",
  "stay night",
  "spend night",

  "hot body",
  "sexy body",
  "hot pics",
  "sexy pics",
  "sexy video",
  "hot video",
  "spicy pic",
  "spicy video",
  "spicy chat",

  "body show",
  "show chest",
  "show legs",
  "show more",
  "remove clothes",
  "take it off",
  "undress",
  "half naked",

  "flirt dirty",
  "naughty",
  "naughty chat",
  "naughty talk",
  "wild night",
  "wild fun",
  "wild chat",
];

export const BANNED_WORDS: string[] = [
  ...INAPPROPRIATE_WORDS,
  // insults
  "idiot",
  "stupid",
  "dumb",
  "fool",
  "loser",
  "moron",
  "jerk",
  "trash",
  "nonsense",
  "useless",
  "worthless",
  "pathetic",
  "lame",
  "annoying",
  "brainless",
  "clown",
  "garbage",
  "fake",
  "noob",
  "failure",
  "imbecile",
  "retard",
  "slow",
  "ignorant",
  "childish",
  "immature",
  "disgusting",
  "gross",
  "weirdo",
  "creep",
  "psycho",

  // commands / harassment
  "shut up",
  "go away",
  "leave me alone",
  "get lost",
  "stay away",
  "nobody likes you",
  "no one cares",
  "stop talking",
  "mind your business",
  "you don't matter",
  "who asked",
  "just disappear",

  // violence / hurting
  "kill",
  "die",
  "hurt",
  "slap",
  "punch",
  "beat",
  "destroy",
  "attack",
  "harm",
  "threat",
  "stab",
  "shoot",
  "murder",
  "strangle",
  "burn",
  "crush",
  "eliminate",
  "fight me",
  "i will hurt you",
  "i will kill you",
  "drop dead",

  // adulterous / cheating
  "adultery",
  "affair",
  "cheating",
  "mistress",
  "extramarital",
  "infidelity",
  "two timing",
  "secret relationship",
  "side chick",
  "homewrecker",
  "illicit affair",
  "love affair",
  "cheat on",

  // inappropriate / explicit
  "nude",
  "naked",
  "porn",
  "xxx",
  "sexvideo",
  "explicit",
  "obscene",
  "dirty chat",
  "adult video",
  "nsfw",
  "horny",
  "sexual",
  "fetish",
  "make out",
  "hookup",
  "one night stand",
  "bedroom talk",

  // bullying phrases
  "you suck",
  "you are dumb",
  "you are ugly",
  "you smell",
  "you are poor",
  "you are broke",
  "you are nothing",
  "you are trash",
  "you are useless",

  // threats / intimidation
  "watch yourself",
  "you will regret",
  "just wait",
  "i'm coming for you",
  "you better run",
  "last warning",
  "final warning",

  // toxic relationship phrases
  "you belong to me",
  "you can't leave",
  "i own you",
  "don't talk to anyone",
  "only mine",
  "you are mine forever",
];

const bannedRegex = new RegExp(
  `\\b(${BANNED_WORDS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(
    "|",
  )})\\b`,
  "gi",
);

export function detectBannedWordsStrict(text: string) {
  const matches = text.match(bannedRegex) || [];

  return {
    contains: matches.length > 0,
    words: [...new Set(matches.map((w) => w.toLowerCase()))],
  };
}


// export function detectBannedWordsStrict(text: string) {
//   if (!text) {
//     return { contains: false, words: [] };
//   }

//   const found: string[] = [];

//   for (const word of BANNED_WORDS) {
//     // escape regex special chars
//     const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

//     const regex = new RegExp(`\\b${escaped}\\b`, "i");

//     if (regex.test(text)) {
//       found.push(word);
//     }
//   }

//   return {
//     contains: found.length > 0,
//     words: found,
//   };
// }

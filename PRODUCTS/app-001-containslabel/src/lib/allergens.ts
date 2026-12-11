// The nine major food allergens (FALCPA + FASTER Act), as named on US labels.
// NY Agriculture & Markets Law §199-g / Public Health Law §1357 refer to these.

export const ALLERGENS = [
  { id: "milk", label: "Milk" },
  { id: "eggs", label: "Eggs" },
  { id: "fish", label: "Fish" },
  { id: "shellfish", label: "Crustacean shellfish" },
  { id: "tree_nuts", label: "Tree nuts" },
  { id: "peanuts", label: "Peanuts" },
  { id: "wheat", label: "Wheat" },
  { id: "soy", label: "Soy" },
  { id: "sesame", label: "Sesame" },
] as const;

export type AllergenId = (typeof ALLERGENS)[number]["id"];

export const ALLERGEN_IDS = ALLERGENS.map((a) => a.id) as AllergenId[];

export function isAllergenId(v: string): v is AllergenId {
  return (ALLERGEN_IDS as string[]).includes(v);
}

// Ingredient words that usually mean an allergen is present. Suggestions only:
// the owner confirms every allergen before printing. Word-boundary match, lower case.
const KEYWORDS: Record<AllergenId, string[]> = {
  milk: [
    "milk", "butter", "buttermilk", "cream", "cheese", "cheddar", "mozzarella", "parmesan", "ricotta",
    "feta", "brie", "gouda", "provolone", "swiss cheese", "american cheese", "cream cheese", "mascarpone",
    "yogurt", "yoghurt", "whey", "casein", "caseinate", "ghee", "lactose", "half and half", "half & half",
    "sour cream", "custard", "ice cream", "gelato", "condensed milk", "evaporated milk", "milk chocolate",
    "white chocolate", "paneer", "kefir", "creme fraiche", "crème fraîche", "alfredo", "tzatziki", "ranch",
  ],
  eggs: [
    "egg", "eggs", "egg white", "egg yolk", "mayo", "mayonnaise", "aioli", "meringue", "albumin",
    "custard", "hollandaise", "brioche", "challah", "frittata", "quiche", "eggnog", "caesar dressing",
  ],
  fish: [
    "fish", "salmon", "tuna", "cod", "haddock", "halibut", "tilapia", "trout", "anchovy", "anchovies",
    "sardine", "sardines", "mackerel", "bass", "pollock", "catfish", "swordfish", "lox", "whitefish",
    "worcestershire", "fish sauce", "caesar dressing", "herring", "snapper", "mahi",
  ],
  shellfish: [
    "shrimp", "prawn", "prawns", "crab", "lobster", "crawfish", "crayfish", "langoustine", "krill", "scampi",
  ],
  tree_nuts: [
    "almond", "almonds", "walnut", "walnuts", "pecan", "pecans", "cashew", "cashews", "pistachio",
    "pistachios", "hazelnut", "hazelnuts", "macadamia", "brazil nut", "pine nut", "pine nuts", "praline",
    "marzipan", "frangipane", "nutella", "pesto", "almond flour", "almond milk", "gianduja",
  ],
  peanuts: ["peanut", "peanuts", "peanut butter", "groundnut", "arachis", "satay"],
  wheat: [
    "wheat", "flour", "bread", "bun", "roll", "bagel", "croissant", "pastry", "pasta", "noodle", "noodles",
    "couscous", "semolina", "durum", "spelt", "farro", "bulgur", "seitan", "breadcrumbs", "panko",
    "crouton", "croutons", "tortilla", "pita", "wrap", "cracker", "crackers", "cake", "cookie", "muffin",
    "biscuit", "graham", "soy sauce", "focaccia", "ciabatta", "baguette", "sourdough", "rye bread", "brioche",
    "challah", "pie crust", "dumpling",
  ],
  soy: [
    "soy", "soya", "soybean", "soybeans", "tofu", "edamame", "miso", "tempeh", "soy sauce", "tamari",
    "soy lecithin", "shoyu", "teriyaki",
  ],
  sesame: ["sesame", "tahini", "hummus", "halva", "halvah", "za'atar", "zaatar", "benne", "gomasio", "everything bagel"],
};

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const MATCHERS = Object.fromEntries(
  Object.entries(KEYWORDS).map(([id, words]) => [
    id,
    new RegExp(`(^|[^a-z])(${words.map(escapeRe).join("|")})(?=$|[^a-z])`, "i"),
  ]),
) as Record<AllergenId, RegExp>;

// Phrases that mean the opposite ("dairy-free", "no nuts") are stripped before matching.
const NEGATIONS = /\b(non[- ]?dairy|dairy[- ]free|egg[- ]free|nut[- ]free|gluten[- ]free|vegan butter|oat milk|soy[- ]free|coconut milk)\b/gi;

/** Suggests allergens from a free-text ingredient list. Owner must confirm. */
export function suggestAllergens(ingredients: string): AllergenId[] {
  const text = ingredients.toLowerCase().replace(NEGATIONS, " ");
  return ALLERGEN_IDS.filter((id) => MATCHERS[id].test(text));
}

/** "Contains: Milk, Wheat, Eggs" in canonical order, or a no-allergen line. */
export function containsLine(allergens: readonly string[]) {
  const names = ALLERGENS.filter((a) => allergens.includes(a.id)).map((a) => a.label);
  return names.length ? `Contains: ${names.join(", ")}` : "Contains none of the 9 major allergens";
}

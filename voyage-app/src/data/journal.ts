import type { PhotoId } from "./photos";
export type Block = { h?: string; p?: string; photo?: PhotoId; list?: string[]; quote?: string };
export type Article = { id: string; title: string; kind: "Destination guide" | "Practical advice" | "Travel story" | "Inspiration"; photo: PhotoId; date: string; standfirst: string; dests: string[]; body: Block[] };

export const articles: Article[] = [
  {
    id: "light-that-stays", title: "The light that stays", kind: "Travel story", photo: "lofoten-reine", date: "2026-12-12", dests: ["lofoten", "skye"],
    standfirst: "In Lofoten, June has no nights and December has hardly any days. Choosing when to go means choosing which of the two you want.",
    body: [
      { p: "At one in the morning in Reine, in the middle of June, somebody is painting a fence. The sun is sitting on the ridge to the north, not setting, just resting there, and the whole village is the colour of weak tea. Nobody seems to find this strange." },
      { p: "Travel advice tends to rank seasons, as though one were correct. Above the Arctic Circle it makes more sense to think of two different places that happen to share a map." },
      { h: "June: the long day" },
      { p: "From late May to mid-July the sun stays up. The practical result is that you can stop planning around it. Climb Reinebringen at ten in the evening and the steps are nearly empty. Drive the length of the islands after dinner. The difficulty is sleep, so pack an eye mask and be firm with yourself." },
      { photo: "lofoten-nusfjord" },
      { h: "February: the blue hour" },
      { p: "By February the sun is back for a few hours each day, low and theatrical, with a long blue hour at each end. The cod have arrived, the racks are filling, and the harbours smell of work. On clear nights there may be aurora. There may also be three days of horizontal sleet." },
      { quote: "Two different places that happen to share a map." },
      { h: "If you have to choose" },
      { list: ["For walking, camping and white beaches, go in June or the first half of July.", "For northern lights with bearable temperatures, go in September or March.", "For photographs, go in February, and stay at least five nights to outlast the weather."] },
      { p: "The fence, for the record, was finished by two." },
    ],
  },
  {
    id: "seville-standing-up", title: "Seville, standing up", kind: "Destination guide", photo: "seville", date: "2026-11-28", dests: ["seville"],
    standfirst: "The best dinner in the city has no table, no booking and at least four addresses.",
    body: [
      { p: "The mistake is to sit down. In Seville an evening moves: one bar for something fried, one for something in a stew, one for the thing the place next door told you about. A plate, a small beer, and on." },
      { h: "Before you start" },
      { p: "Kitchens open again around half past eight, and the good bars are full by half past nine. Go early in the week if you can. Portions come in three sizes: the tapa, the media ración and the ración. Order tapas, and order them two at a time." },
      { h: "What to ask for" },
      { list: ["Espinacas con garbanzos: spinach and chickpeas with cumin, the city's most quietly brilliant dish.", "Pringá: slow-cooked meats crushed into a small toasted roll.", "Cazón en adobo: marinated dogfish, fried crisp.", "Solomillo al whisky: pork with garlic, and more sauce than you expect. Keep the bread."] },
      { photo: "seville-cathedral" },
      { h: "Where to walk" },
      { p: "Begin around the Alfalfa, cross towards the cathedral once the day visitors have gone, and finish over the bridge in Triana, where the riverside bars look back at the lit towers. The whole route is under three kilometres." },
      { p: "In older bars the waiter chalks your bill on the counter in front of you. When you are finished he adds it up and wipes the evening away with a cloth." },
    ],
  },
  {
    id: "three-kyotos", title: "Three Kyotos before breakfast", kind: "Destination guide", photo: "kyoto-inari", date: "2026-11-14", dests: ["kyoto"],
    standfirst: "The most visited city in Japan is still very quiet for a few hours each day. You only have to get up.",
    body: [
      { p: "Kyoto's crowds keep office hours. They arrive after nine, thicken at eleven and are gone by dinner. The city in between belongs to people sweeping leaves, and to anyone prepared to set an alarm." },
      { h: "The mountain of gates" },
      { p: "Fushimi Inari never closes. Reach the first gates by half past six and climb. Most visitors turn back at the lower loop, so by the Yotsutsuji junction, half an hour up, you may have the view of the city to yourself." },
      { h: "The bamboo" },
      { p: "The grove at Arashiyama is much shorter than photographs suggest, which is exactly why it matters when you come. At seven you can hear it creak. Then go straight into Tenryu-ji when it opens, for a garden whose layout goes back to the 14th century." },
      { photo: "kyoto-bamboo" },
      { h: "The eastern lanes" },
      { p: "Kiyomizu-dera opens at six. Walk up while the shops below are shuttered, stand on the great stage, then come down through Sannenzaka as the lights go on. By nine, when the coaches pull in, you will be somewhere nearby eating grilled fish and rice." },
      { h: "Good manners, briefly" },
      { list: ["Private lanes in Gion are signed. Do not enter them, and do not photograph people there.", "Bamboo scars. Leave it alone.", "Some gardens ask for silence. Give them silence."] },
    ],
  },
  {
    id: "shoulder-season", title: "In praise of the wrong month", kind: "Practical advice", photo: "santorini", date: "2026-10-30", dests: ["santorini", "positano", "kotor", "banff"],
    standfirst: "The weeks on either side of high season are cheaper, calmer and often better. Here is how to pick them.",
    body: [
      { p: "Peak season is set by school holidays, not by weather. That leaves a gap, usually three to six weeks long, in which a place is close to its best and nobody has noticed." },
      { h: "Three questions" },
      { list: ["Is the sea still warm? Around the Mediterranean it lags the air by about a month, which makes late September warmer for swimming than early June.", "Is everything open? Check ferries, lifts and mountain huts, because they close on fixed dates that no forecast can change.", "What is the worst likely day? If rain would ruin the trip, move closer to the peak. If it would only mean a longer lunch, go early."] },
      { h: "Where it works best" },
      { p: "The Greek islands and the Amalfi Coast are at their most generous in the last ten days of September. The Bay of Kotor is excellent in May. In the Rockies the larches turn gold in the second half of September, which is a high point in every sense but the price." },
      { photo: "banff" },
      { h: "Where it does not" },
      { p: "Be careful with monsoon and hurricane belts, where the shoulder can fall off a cliff. Hoi An in late October often floods. In the Serengeti, long rains in April can close whole camps." },
      { p: "Each destination on VOYAGE shows its best months as a line of twelve marks. The interesting trips are usually at the ends of the line." },
    ],
  },
  {
    id: "one-bag", title: "One bag, ten days", kind: "Practical advice", photo: "wadirum-jeep", date: "2026-10-09", dests: ["wadirum", "patagonia"],
    standfirst: "Packing light is not about discipline. It is mostly about colour, wool and doing laundry on day five.",
    body: [
      { p: "Most people pack for the trip they fear: the storm, the gala, the sudden cold. Pack for the most likely day instead, and carry one layer for the unlikely ones." },
      { h: "The list" },
      { list: ["Four tops, three of them merino or another quick-drying knit.", "Two pairs of trousers, one of which can go to dinner.", "One warm layer and one waterproof shell, both of which fold small.", "Five sets of underwear and socks. Wash on day five.", "One pair of shoes on your feet and one light pair in the bag.", "A scarf. It is a blanket, a pillow, sun cover and a way into most temples."] },
      { h: "The rules" },
      { p: "Choose three colours that go together, so that everything matches everything. Put liquids in containers for ten days, not for a year. Weigh the bag, then remove whatever you packed last, because it is always the least certain item." },
      { photo: "wadirum" },
      { h: "Exceptions" },
      { p: "Deserts and mountains ask for warmth even when the days are hot. In Wadi Rum in November the temperature can drop twenty degrees after sunset. In Patagonia the shell is not optional. Light aircraft in East Africa limit you to about fifteen kilograms in soft luggage, which settles the argument for you." },
    ],
  },
  {
    id: "volcano-lunch", title: "Lunch from the ground", kind: "Inspiration", photo: "azores", date: "2026-09-18", dests: ["azores"],
    standfirst: "On São Miguel the kitchen is a field that steams, and the recipe has one instruction: wait.",
    body: [
      { p: "At six in the morning a van pulls up beside the lake at Furnas and two men lower a metal pot into the earth. They cover it with a wooden lid, heap soil on top and push in a small sign with a name on it. Then they drive away." },
      { p: "The ground here is hot enough to cook with, so people do. Cozido das Furnas is a stew of beef, pork, chicken, sausage, cabbage, carrots and yam, layered with nothing but salt, and left for around six hours." },
      { photo: "azores-furnas" },
      { h: "The unveiling" },
      { p: "Come back towards noon. The pots are hauled up on hooks, streaming, and carried off to the village restaurants. Follow one. The meat falls apart and the cabbage tastes faintly of minerals. It is not a delicate lunch, and it needs a walk afterwards." },
      { h: "The rest of the day" },
      { p: "Furnas has more than twenty mineral springs in and around the village, some of them drinkable, a few of them delicious. The warm pool at Terra Nostra is the colour of strong tea and feels like it too. In the late afternoon the crater fills with cloud, and it is time to go." },
      { list: ["Order the cozido a day ahead. Restaurants cook only what is reserved.", "Wear a swimsuit you do not love, since the iron stains.", "The lakeside fumaroles are a ten-minute drive from the village, and the wooden walkways are there for a reason."] },
    ],
  },
];
export const articleById = Object.fromEntries(articles.map((a) => [a.id, a])) as Record<string, Article>;
export const readingTime = (a: Article) =>
  Math.max(2, Math.round(a.body.reduce((n, b) => n + `${b.p ?? ""} ${b.h ?? ""} ${b.quote ?? ""} ${(b.list ?? []).join(" ")}`.split(/\s+/).length, a.standfirst.split(" ").length) / 200));

export const relatedArticles = (id: string, dests: string[]) =>
  articles.filter((a) => a.id !== id).sort((a, b) => Number(b.dests.some((d) => dests.includes(d))) - Number(a.dests.some((d) => dests.includes(d))));

import type { PhotoId } from "./photos";

export const STYLES = {
  beach: "Beach escapes",
  culture: "Cultural journeys",
  mountain: "Mountain retreats",
  city: "City breaks",
  adventure: "Adventure travel",
  romance: "Romantic escapes",
  nature: "Nature and wildlife",
} as const;
export type Style = keyof typeof STYLES;

export const CLIMATES = {
  mediterranean: "Mediterranean",
  oceanic: "Cool and oceanic",
  alpine: "Alpine",
  subtropical: "Humid subtropical",
  tropical: "Tropical",
  desert: "Desert",
  highland: "Highland",
} as const;
export type Climate = keyof typeof CLIMATES;

export type Continent = "Europe" | "Asia" | "Africa" | "North America" | "South America" | "Oceania";

export type Destination = {
  id: string;
  name: string;
  region: string;
  country: string;
  continent: Continent;
  lat: number;
  lng: number;
  airport: string;
  photo: PhotoId;
  gallery: PhotoId[];
  styles: Style[];
  climate: Climate;
  /** Best months, 1 to 12 */
  months: number[];
  /** Approximate average daytime high in °C, January to December */
  highs: number[];
  days: [number, number];
  /** Estimated mid-range spend per person per day in EUR, without flights */
  perDay: number;
  currency: string;
  line: string;
  intro: string;
  overview: string;
  season: string;
  sights: [string, string][];
  tips: string[];
  related: string[];
};

export const destinations: Destination[] = [
  {
    id: "santorini", name: "Santorini", region: "Cyclades", country: "Greece", continent: "Europe", lat: 36.4618, lng: 25.3753, airport: "JTR",
    photo: "santorini", gallery: ["santorini-harbour", "santorini-sunset"], styles: ["beach", "romance", "culture"], climate: "mediterranean",
    months: [5, 6, 9, 10], highs: [14, 14, 16, 19, 23, 27, 29, 29, 26, 23, 19, 16], days: [3, 5], perDay: 230, currency: "EUR",
    line: "White villages on the rim of a drowned volcano.",
    intro: "Santorini is what remained when a volcano blew out its own middle. The villages sit along the broken edge, three hundred metres above a sea so deep that cruise ships cannot anchor in it.",
    overview: "Most visitors see Oia at sunset and leave. Stay a few nights and the island opens up: a Bronze Age town preserved under ash at Akrotiri, vines trained into low baskets against the wind, and a cliff path that links the caldera villages before the day gets hot.",
    season: "May, June and late September give warm sea and room to walk. July and August are hot, windy and very full, and many hotels close from November to March.",
    sights: [["Oia", "The northern village, best before nine in the morning."], ["Akrotiri", "A Minoan-era town buried around 1600 BC, now under a protective roof."], ["Fira to Oia path", "About ten kilometres along the caldera edge, three to four hours."], ["Ammoudi", "A small harbour of fish tavernas, 200-odd steps below Oia."], ["Pyrgos", "The old inland capital, quieter and with the widest views."]],
    tips: ["Book a caldera view for one or two nights, then move inland where rooms cost far less.", "Buses all route through Fira, so staying there saves time without a car.", "Ferries are cancelled in high wind. Keep a spare day before an onward flight."],
    related: ["positano", "kotor", "borabora"],
  },
  {
    id: "positano", name: "Positano", region: "Amalfi Coast", country: "Italy", continent: "Europe", lat: 40.6281, lng: 14.485, airport: "NAP",
    photo: "positano", gallery: ["positano-path", "positano-ravello"], styles: ["beach", "romance"], climate: "mediterranean",
    months: [5, 6, 9, 10], highs: [12, 13, 15, 18, 22, 26, 29, 30, 26, 22, 17, 14], days: [3, 5], perDay: 260, currency: "EUR",
    line: "A vertical town where every street is a staircase.",
    intro: "Positano falls down its ravine to a grey pebble beach. There is one road, a great many steps, and lemon terraces wherever the rock allows them.",
    overview: "It makes a glamorous base, but the coast is the reason to come. Boats connect Positano with Amalfi and Capri from spring to autumn, Ravello waits in the hills above, and the Path of the Gods runs along the cliffs between Bomerano and Nocelle.",
    season: "The ferries and hotels run from about Easter to October. May and late September are the best balance; in August the coast road can stop moving altogether.",
    sights: [["Path of the Gods", "A cliff walk of six to seven kilometres with the sea far below."], ["Villa Rufolo, Ravello", "Terraced gardens that host a summer music festival."], ["Amalfi Cathedral", "Striped arches and a cloister of the 13th century."], ["Fornillo beach", "A ten-minute coastal walk from the busy main beach."], ["Li Galli", "Small private islands, seen by boat from the bay."]],
    tips: ["Arrive by ferry from Naples or Salerno when you can. It is faster and far prettier than the road.", "Pack light. Porters exist because luggage and stairs do not mix.", "Praiano, one village along, has similar views and gentler prices."],
    related: ["santorini", "kotor", "lisbon"],
  },
  {
    id: "lisbon", name: "Lisbon", region: "Lisbon District", country: "Portugal", continent: "Europe", lat: 38.7223, lng: -9.1393, airport: "LIS",
    photo: "lisbon", gallery: ["lisbon-tram", "lisbon-jeronimos", "lisbon-nata"], styles: ["city", "culture"], climate: "mediterranean",
    months: [3, 4, 5, 6, 9, 10], highs: [15, 16, 19, 20, 22, 26, 28, 28, 27, 23, 18, 15], days: [3, 5], perDay: 140, currency: "EUR",
    line: "Tiled facades, steep hills and Atlantic light.",
    intro: "Lisbon is built on slopes, so it keeps handing you views: a tram grinding round a corner, laundry over a stairway, then the whole Tagus at the end of a street.",
    overview: "Alfama survived the 1755 earthquake and still follows its medieval plan. Below it the rebuilt centre is all straight lines, and west along the river Belém holds the monuments of the age of navigation. Sintra and the beaches at Cascais are each under an hour by train.",
    season: "Spring and early autumn are mild and bright. Summer is dry and tempered by the ocean, June brings the street festivals, and winter is rainy but rarely cold.",
    sights: [["Jerónimos Monastery", "A 16th-century cloister carved like lace."], ["Alfama", "Lanes, viewpoints and fado houses beneath the castle."], ["National Tile Museum", "Five centuries of azulejos in a former convent."], ["Miradouro da Graça", "The evening viewpoint locals actually use."], ["Sintra", "Palaces in wooded hills, 40 minutes by train."]],
    tips: ["Ride tram 28 early or late. In the middle of the day it is standing room only.", "Wear shoes with grip, because the polished limestone paving is slick when wet.", "Restaurant bread and olives are charged if you eat them. Send them back if you would rather not."],
    related: ["seville", "azores", "paris"],
  },
  {
    id: "kotor", name: "Bay of Kotor", region: "Boka Kotorska", country: "Montenegro", continent: "Europe", lat: 42.4247, lng: 18.7712, airport: "TIV",
    photo: "kotor", gallery: ["kotor-perast", "kotor-walls"], styles: ["culture", "romance", "adventure"], climate: "mediterranean",
    months: [5, 6, 9, 10], highs: [12, 13, 16, 19, 24, 28, 31, 31, 27, 22, 17, 13], days: [3, 5], perDay: 110, currency: "EUR",
    line: "A walled town at the end of a mountain-ringed bay.",
    intro: "The Adriatic pushes twenty-eight kilometres inland here, between mountains that rise straight from the water. At the innermost point sits Kotor, a Venetian town with walls that climb the cliff behind it.",
    overview: "The bay rewards slow movement. Drive or cycle the shore road to Perast, take a boat to its two islets, and leave the climb to the fortress for early morning. Above it all, the hairpins to Lovćen National Park give the view that explains the geography.",
    season: "Late spring and September are ideal. In July and August cruise calls crowd the old town by day, and winter is mild but very wet.",
    sights: [["Kotor fortifications", "About 1,350 steps to the fortress of San Giovanni."], ["Perast", "A single street of baroque palaces facing two islets."], ["Our Lady of the Rocks", "An island built by hand from stones and sunken ships."], ["Lovćen National Park", "The mountain road and mausoleum above the bay."], ["Cathedral of Saint Tryphon", "Consecrated in 1166, with a small treasury."]],
    tips: ["Check the cruise schedule before choosing your day for the old town.", "The car ferry between Kamenari and Lepetane saves driving the whole inner bay.", "Dubrovnik airport is close too, but allow time for the border in summer."],
    related: ["positano", "bled", "santorini"],
  },
  {
    id: "dolomites", name: "The Dolomites", region: "South Tyrol", country: "Italy", continent: "Europe", lat: 46.6437, lng: 11.7223, airport: "INN",
    photo: "dolomites", gallery: ["dolomites-braies", "dolomites-trecime"], styles: ["mountain", "adventure", "nature"], climate: "alpine",
    months: [1, 2, 6, 7, 9, 10], highs: [2, 4, 8, 12, 17, 21, 23, 23, 18, 13, 6, 2], days: [4, 7], perDay: 170, currency: "EUR",
    line: "Pale towers that turn pink at the end of the day.",
    intro: "The Dolomites were once a coral reef. Now they stand as walls and spires above hay meadows, and in low sun the pale rock turns the colour of embers.",
    overview: "Villages here speak Italian, German and Ladin, and the cooking follows suit. In summer the lifts carry walkers up to a web of paths and mountain huts; in winter the same lifts link one of the largest ski areas in the world.",
    season: "Walk from mid-June to early October, when the huts are open. Larches turn gold in October. Ski from December to March. Many lifts and hotels close in between.",
    sights: [["Tre Cime di Lavaredo", "A ten-kilometre loop around the range's best-known peaks."], ["Val di Funes", "Churches and meadows below the Odle group."], ["Lago di Braies", "A green lake with a shore path of about four kilometres."], ["Seceda", "A ridge that breaks off like a wave, reached by cable car."], ["Alpe di Siusi", "Europe's largest high-altitude meadow."]],
    tips: ["Reserve mountain huts months ahead for July and August.", "Several valleys and car parks limit private cars in high summer. Check access before you drive.", "Guests at many hotels receive a free regional transport pass."],
    related: ["bled", "banff", "queenstown"],
  },
  {
    id: "lofoten", name: "Lofoten Islands", region: "Nordland", country: "Norway", continent: "Europe", lat: 67.9324, lng: 13.0887, airport: "SVJ",
    photo: "lofoten", gallery: ["lofoten-aurora", "lofoten-nusfjord", "lofoten-reine"], styles: ["nature", "adventure", "mountain"], climate: "oceanic",
    months: [2, 3, 6, 7, 8, 9], highs: [2, 2, 3, 6, 10, 13, 15, 15, 12, 8, 5, 3], days: [4, 7], perDay: 210, currency: "NOK",
    line: "Fishing villages below peaks that rise from the sea.",
    intro: "North of the Arctic Circle, a chain of mountains wades out into the Norwegian Sea. Between the rock and the water there is just room for a road, a harbour and rows of red cabins on stilts.",
    overview: "Lofoten has lived on winter cod for a thousand years, and the drying racks are still filled every spring. Come in June for a sun that does not set, or between September and March for dark skies and a fair chance of aurora.",
    season: "The midnight sun lasts from late May to mid-July. Northern lights are possible from September to early April. Weather changes by the hour in every season.",
    sights: [["Reine", "The view from the bridge is the one on every postcard."], ["Reinebringen", "Nearly 2,000 stone steps to a view over the fjord."], ["Nusfjord", "One of Norway's best-kept old fishing villages."], ["Haukland and Uttakleiv", "White beaches linked by an old coastal path."], ["Lofotr Viking Museum", "A reconstructed chieftain's longhouse at Borg."]],
    tips: ["Hire a car. Buses are few, and the best light rarely matches the timetable.", "A rorbu, the traditional fisherman's cabin, is the most characterful place to sleep.", "Follow local signs about parking and camping, which are strictly managed in summer."],
    related: ["skye", "azores", "patagonia"],
  },
  {
    id: "skye", name: "Isle of Skye", region: "Inner Hebrides", country: "United Kingdom", continent: "Europe", lat: 57.4129, lng: -6.1942, airport: "INV",
    photo: "skye", gallery: ["skye-storr", "skye-neist"], styles: ["nature", "adventure", "mountain"], climate: "oceanic",
    months: [4, 5, 6, 9], highs: [7, 7, 8, 10, 13, 15, 16, 16, 14, 12, 9, 7], days: [3, 5], perDay: 150, currency: "GBP",
    line: "Landslips, sea cliffs and weather worth waiting out.",
    intro: "Skye is still moving. The Quiraing is a landslip that shifts a little every year, and the road below it needs constant repair. The result is a landscape of green terraces and black pinnacles.",
    overview: "The Trotternish peninsula holds the famous walks, the Cuillin the serious climbing. In between are sea lochs, single-track roads, a harbour of painted houses at Portree and some of the best shellfish in Scotland.",
    season: "April to June is the driest stretch, with long days and few midges. July and August are busy, and September brings colour and calmer roads.",
    sights: [["Old Man of Storr", "A steep walk to a pinnacle above the Sound of Raasay."], ["The Quiraing", "A circuit of about seven kilometres along the landslip."], ["Neist Point", "A lighthouse at the island's western edge, good for whales."], ["Fairy Pools", "Clear pools under the Black Cuillin."], ["Dunvegan Castle", "Seat of the chiefs of MacLeod for 800 years."]],
    tips: ["Book beds and dinners early. The island fills up from May to September.", "On single-track roads, passing places are for passing, never for parking.", "Carry waterproofs even on a clear morning."],
    related: ["lofoten", "azores", "banff"],
  },
  {
    id: "paris", name: "Paris", region: "Île-de-France", country: "France", continent: "Europe", lat: 48.8566, lng: 2.3522, airport: "CDG",
    photo: "paris", gallery: ["paris-orsay", "paris-chapelle"], styles: ["city", "culture", "romance"], climate: "oceanic",
    months: [4, 5, 6, 9, 10], highs: [7, 8, 12, 16, 20, 23, 26, 25, 21, 16, 11, 8], days: [3, 6], perDay: 220, currency: "EUR",
    line: "A capital that is best measured on foot.",
    intro: "Paris is smaller than its reputation. You can cross the centre in an afternoon, and the walk between two famous places is usually better than either of them.",
    overview: "Choose one large museum a day and leave the rest to the streets. The Marais and Canal Saint-Martin suit wandering, the Left Bank keeps its bookshops, and the river quays, closed to traffic in long stretches, belong to walkers.",
    season: "April to June and September to October bring mild days and full cultural calendars. August is quieter as residents leave, and some small restaurants close.",
    sights: [["Musée d'Orsay", "Impressionists inside a railway station of 1900."], ["Sainte-Chapelle", "Fifteen windows of 13th-century glass, brightest at midday."], ["The Louvre", "Vast. Pick two departments and stop there."], ["Le Marais", "Mansions, galleries and the arcades of Place des Vosges."], ["Père Lachaise", "A hillside cemetery to get pleasantly lost in."]],
    tips: ["Reserve timed tickets for the Louvre, Orsay and Sainte-Chapelle before you travel.", "Lunch menus at serious restaurants often cost half the evening price.", "Many museums close on Monday or Tuesday, so plan the week around that."],
    related: ["lisbon", "seville", "kyoto"],
  },
  {
    id: "azores", name: "São Miguel", region: "Azores", country: "Portugal", continent: "Europe", lat: 37.7804, lng: -25.497, airport: "PDL",
    photo: "azores", gallery: ["azores-fogo", "azores-furnas"], styles: ["nature", "adventure"], climate: "oceanic",
    months: [5, 6, 7, 8, 9], highs: [17, 17, 17, 18, 20, 22, 25, 26, 25, 22, 19, 18], days: [4, 7], perDay: 120, currency: "EUR",
    line: "Crater lakes and hot springs in the mid-Atlantic.",
    intro: "Two hours west of Lisbon there is an island where dinner cooks in volcanic ground and the lakes sit inside old craters. Everything between them is hedged with hydrangeas.",
    overview: "São Miguel is the largest island of the Azores and easy to drive end to end. Mornings suit the viewpoints before cloud gathers, afternoons the thermal pools at Furnas or a boat out to the whales, which pass here all year.",
    season: "May to September is warmest and driest, with hydrangeas from late June. Blue whales pass in spring. Rain is possible on any day of the year.",
    sights: [["Sete Cidades", "Twin lakes seen from Vista do Rei or the crater rim path."], ["Lagoa do Fogo", "The wildest crater lake, with a steep path to the shore."], ["Furnas", "Fumaroles, iron-rich pools and cozido cooked underground."], ["Gorreana", "Tea grown and rolled here since 1883."], ["Ponta da Ferraria", "A sea cove warmed by a hot spring at low tide."]],
    tips: ["Look at the island's webcams in the morning and drive to whichever crater is clear.", "Wear an old, dark swimsuit in the iron-rich pools, because the water stains.", "Order cozido das Furnas the day before."],
    related: ["lisbon", "skye", "queenstown"],
  },
  {
    id: "seville", name: "Seville", region: "Andalusia", country: "Spain", continent: "Europe", lat: 37.3891, lng: -5.9845, airport: "SVQ",
    photo: "seville", gallery: ["seville-flamenco", "seville-cathedral"], styles: ["city", "culture", "romance"], climate: "mediterranean",
    months: [3, 4, 5, 10, 11], highs: [16, 18, 22, 24, 28, 33, 36, 36, 32, 26, 20, 17], days: [2, 4], perDay: 130, currency: "EUR",
    line: "Orange trees, tilework and very late dinners.",
    intro: "In March the whole of Seville smells of orange blossom. The city is flat, shady where it needs to be, and at its best after nine in the evening, when people finally come out to eat.",
    overview: "The Alcázar and the cathedral stand side by side and take a full morning. After that, cross the river to Triana for ceramics and flamenco, and eat standing up, moving from bar to bar, one or two plates at each.",
    season: "March to May and October to November are the comfortable months. Holy Week and the April Fair are spectacular and need booking far ahead. Summer regularly passes 38 °C.",
    sights: [["Real Alcázar", "A palace of courtyards, still used by the royal family."], ["Cathedral and Giralda", "The largest Gothic cathedral, with a minaret for a bell tower."], ["Plaza de España", "A tiled half-circle built for the 1929 exposition."], ["Triana", "The potters' quarter across the river."], ["Metropol Parasol", "A timber canopy with a rooftop walk."]],
    tips: ["Book Alcázar tickets online and take the first entry of the day.", "Kitchens reopen around half past eight. Earlier usually means a tourist menu.", "Hire a bicycle. The city has more than 180 kilometres of flat lanes."],
    related: ["lisbon", "marrakech", "paris"],
  },
  {
    id: "bled", name: "Lake Bled", region: "Upper Carniola", country: "Slovenia", continent: "Europe", lat: 46.3683, lng: 14.1146, airport: "LJU",
    photo: "bled", gallery: ["bled-vintgar", "bled-bohinj"], styles: ["mountain", "romance", "nature"], climate: "alpine",
    months: [5, 6, 7, 9, 10], highs: [3, 5, 10, 14, 19, 23, 25, 25, 20, 14, 8, 3], days: [2, 4], perDay: 115, currency: "EUR",
    line: "An island church, a cliff-top castle and the Julian Alps.",
    intro: "Lake Bled looks arranged: one island, one church, one castle on a cliff. Walk the six-kilometre shore at breakfast time and you will share it mostly with rowers in training.",
    overview: "Bled is also the doorway to Triglav National Park. Bohinj, half an hour on, is larger, wilder and quieter; the Vintgar Gorge is a short bus ride; and Ljubljana is under an hour away.",
    season: "June to September is swimming season. October brings colour in the forests, and winter dusts everything with snow, though the lake seldom freezes now.",
    sights: [["Bled Island", "Reached in a pletna, a flat-bottomed boat rowed standing up."], ["Vintgar Gorge", "A wooden walkway above clear green rapids."], ["Mala Osojnica", "A short, steep climb to the classic view."], ["Lake Bohinj", "The largest natural lake wholly in Slovenia."], ["Bled Castle", "First mentioned in 1011, on a cliff 130 metres up."]],
    tips: ["Reserve the Vintgar Gorge online in summer, when entry is timed.", "Try kremna rezina, the custard slice, at a lakeside café.", "Trains and buses from Ljubljana make a car optional."],
    related: ["dolomites", "kotor", "banff"],
  },
  {
    id: "kyoto", name: "Kyoto", region: "Kansai", country: "Japan", continent: "Asia", lat: 35.0116, lng: 135.7681, airport: "KIX",
    photo: "kyoto", gallery: ["kyoto-inari", "kyoto-bamboo"], styles: ["culture", "city", "romance"], climate: "subtropical",
    months: [3, 4, 5, 10, 11], highs: [9, 10, 14, 20, 25, 28, 32, 33, 29, 23, 17, 11], days: [4, 6], perDay: 160, currency: "JPY",
    line: "A thousand years of craft, garden by garden.",
    intro: "Kyoto was Japan's capital for more than a thousand years and kept the habits of one. Gardens are raked at dawn, sweets change with the season, and the best rooms are often behind the plainest doors.",
    overview: "The famous temples lie around the edges of the city, so group them by side: Higashiyama in the east, Arashiyama in the west, Fushimi in the south. Leave whole hours for smaller places, where you may be alone with the moss.",
    season: "Cherry blossom peaks around early April and maples in the second half of November. Both are beautiful and crowded. May and late October are easier. Summer is hot and humid.",
    sights: [["Fushimi Inari", "Thousands of gates up a wooded mountain. Open all night."], ["Kiyomizu-dera", "A wooden stage built without nails above the maples."], ["Arashiyama", "Bamboo, river and temple gardens in the west."], ["Ryoan-ji", "Fifteen stones in raked gravel, never all visible at once."], ["Nishiki Market", "Five blocks of pickles, knives and seafood."]],
    tips: ["Start before seven. By ten the main sites belong to groups.", "Do not photograph geiko or maiko on private lanes in Gion. It is prohibited.", "Send luggage ahead by courier between hotels and travel with a small bag."],
    related: ["hoian", "singapore", "paris"],
  },
  {
    id: "bali", name: "Bali", region: "Lesser Sunda Islands", country: "Indonesia", continent: "Asia", lat: -8.5069, lng: 115.2625, airport: "DPS",
    photo: "bali", gallery: ["bali-bratan", "bali-tanahlot"], styles: ["beach", "culture", "romance", "nature"], climate: "tropical",
    months: [5, 6, 7, 8, 9], highs: [30, 30, 31, 31, 31, 30, 30, 30, 31, 32, 32, 31], days: [7, 12], perDay: 85, currency: "IDR",
    line: "Rice terraces, sea temples and daily offerings.",
    intro: "Every morning small baskets of flowers appear on Bali's doorsteps, dashboards and shop counters. The island takes ceremony seriously, and visitors are usually welcome to watch with respect.",
    overview: "Ubud and the hills have the terraces, craft villages and cooler nights. The south has surf and nightlife, along with the traffic. For the island of thirty years ago, go east to Sidemen or north to Munduk.",
    season: "April to October is dry, with the lowest humidity from June to September. The rainy season brings short, heavy afternoons and greener fields. On Nyepi, in March, the whole island shuts for a day of silence.",
    sights: [["Jatiluwih", "Terraces run by the subak water system, protected by UNESCO."], ["Tanah Lot", "A temple on a rock that becomes an island at high tide."], ["Pura Ulun Danu Bratan", "A lake temple at 1,200 metres. Bring a layer."], ["Mount Batur", "A pre-dawn climb for sunrise over the caldera."], ["Sidemen", "Weaving villages and views of Mount Agung."]],
    tips: ["Carry a sarong and sash for temples, though many lend them.", "Hire a car with a driver for the day. It costs less than most people expect.", "Check that your e-visa and the tourist levy are paid on official sites only."],
    related: ["hoian", "borabora", "singapore"],
  },
  {
    id: "hoian", name: "Hoi An", region: "Quang Nam", country: "Vietnam", continent: "Asia", lat: 15.8801, lng: 108.338, airport: "DAD",
    photo: "hoian", gallery: ["hoian-river", "hoian-caolau"], styles: ["culture", "beach"], climate: "tropical",
    months: [2, 3, 4, 5, 6], highs: [25, 26, 28, 31, 33, 34, 34, 34, 32, 30, 28, 25], days: [3, 5], perDay: 65, currency: "VND",
    line: "A lantern-lit trading port that time walked around.",
    intro: "When the river silted up, Hoi An's trade moved to Da Nang and its merchants' houses were simply left standing. Japanese, Chinese and Vietnamese roofs share the same few streets, all painted the same warm yellow.",
    overview: "The old town is closed to cars and small enough to learn in a day. Beyond it are rice paddies, vegetable villages and An Bang beach, all within a flat bicycle ride. Tailors work fast, but allow time for a second fitting.",
    season: "February to May is dry and warm. It gets hot from June to August. The river regularly floods the old town in October and November.",
    sights: [["Japanese Covered Bridge", "Built in the 1590s, with a small temple inside."], ["Fujian Assembly Hall", "The most ornate of the merchants' halls."], ["Tra Que", "A herb village where cooking classes begin in the beds."], ["My Son", "Cham temples of the 4th to 13th centuries, an hour inland."], ["An Bang beach", "Sand and simple seafood, four kilometres away."]],
    tips: ["Lanterns are lit nightly, but on the 14th day of the lunar month the old town switches off its electric light.", "Eat cao lau here. The noodles are traditionally made with water from a local well.", "Go to My Son for opening time to beat both the heat and the buses."],
    related: ["kyoto", "bali", "singapore"],
  },
  {
    id: "wadirum", name: "Wadi Rum", region: "Aqaba", country: "Jordan", continent: "Asia", lat: 29.5321, lng: 35.4211, airport: "AQJ",
    photo: "wadirum", gallery: ["wadirum-jeep", "wadirum-petra"], styles: ["adventure", "nature", "culture"], climate: "desert",
    months: [3, 4, 5, 10, 11], highs: [15, 17, 21, 26, 31, 34, 36, 36, 33, 28, 22, 16], days: [2, 4], perDay: 130, currency: "JOD",
    line: "Red sand, sandstone towers and total quiet.",
    intro: "At night in Wadi Rum there is no sound at all. By day the desert turns from rose to rust, with sandstone mountains standing in it like ships.",
    overview: "Bedouin families run the camps and the jeeps, and the good ones will slow down for the inscriptions, narrow canyons and rock arches. Two days here pair naturally with two at Petra, less than two hours north.",
    season: "March to May and October to November have warm days and cool nights. Summer afternoons are fierce, and winter nights fall close to freezing.",
    sights: [["Petra", "The Nabataean city, two hours away. Allow two days."], ["Khazali Canyon", "A cleft with Thamudic and Nabataean carvings."], ["Um Fruth", "A rock arch you can scramble up without ropes."], ["Burdah Bridge", "A higher arch that needs a guide and a head for heights."], ["Red Sand Dune", "The classic place to end the day."]],
    tips: ["Buy the Jordan Pass before arrival. It covers the visa fee and Petra if you stay long enough.", "Choose a camp inside the protected area rather than on the road in.", "Bring a warm layer. The temperature drops as soon as the sun does."],
    related: ["marrakech", "serengeti", "patagonia"],
  },
  {
    id: "singapore", name: "Singapore", region: "Singapore", country: "Singapore", continent: "Asia", lat: 1.3521, lng: 103.8198, airport: "SIN",
    photo: "singapore", gallery: ["singapore-supertrees"], styles: ["city", "culture"], climate: "tropical",
    months: [2, 3, 6, 7, 8], highs: [30, 32, 32, 32, 32, 32, 31, 31, 31, 32, 31, 30], days: [2, 4], perDay: 170, currency: "SGD",
    line: "Hawker stalls and rainforest between the towers.",
    intro: "Singapore is a city that plants things on its roofs. It also takes lunch more seriously than almost anywhere, usually at a plastic table and for a few dollars.",
    overview: "Divide the days by appetite: Tiong Bahru for breakfast, Chinatown or Maxwell for lunch, Little India at dusk. In between there is a UNESCO-listed botanic garden, shophouses in Joo Chiat, and one of the world's better evening walks around Marina Bay.",
    season: "It is around 31 °C all year. February to April is usually the driest stretch, and November to January the wettest, in short heavy bursts.",
    sights: [["Gardens by the Bay", "Two cooled conservatories and the Supertree Grove."], ["Singapore Botanic Gardens", "Open from five in the morning, with an orchid garden."], ["National Gallery", "Southeast Asian art in the former Supreme Court."], ["Kampong Gelam", "The Sultan Mosque and the streets around it."], ["Pulau Ubin", "A ten-minute boat ride to the island before the towers."]],
    tips: ["At hawker centres, a packet of tissues on a table means the seat is taken.", "Pay for the metro with any contactless card.", "Indoors is heavily air-conditioned. Carry a light layer."],
    related: ["bali", "hoian", "kyoto"],
  },
  {
    id: "marrakech", name: "Marrakech", region: "Marrakesh-Safi", country: "Morocco", continent: "Africa", lat: 31.6295, lng: -7.9811, airport: "RAK",
    photo: "marrakech", gallery: ["marrakech-majorelle", "marrakech-souk", "marrakech-square"], styles: ["culture", "city", "romance"], climate: "desert",
    months: [3, 4, 5, 10, 11], highs: [18, 20, 23, 25, 29, 33, 37, 37, 32, 28, 23, 19], days: [3, 5], perDay: 105, currency: "MAD",
    line: "A red-walled city that hides its gardens.",
    intro: "From the street a riad is a blank wall and a studded door. Inside there is a courtyard, a fountain and complete silence. Marrakech works like that in general: the noise is outside, the pleasure is within.",
    overview: "The medina is a knot of trades, with dyers, metalworkers and tanners each on their own street. Give yourself permission to be lost for a morning, then climb to a roof terrace. The Atlas Mountains are an hour away and make the best second half of a trip.",
    season: "March to May and October to November are warm and clear. Summer is very hot. During Ramadan many cafés close by day and the evenings are lively.",
    sights: [["Bahia Palace", "Painted cedar ceilings and a vast marble court."], ["Jardin Majorelle", "Cobalt walls, cacti and the villa Yves Saint Laurent saved."], ["Ben Youssef Madrasa", "The finest carved plaster in the city."], ["Jemaa el-Fna", "The main square, transformed at sunset by food stalls."], ["Ourika Valley", "Berber villages and waterfalls in the foothills."]],
    tips: ["Agree a price before a taxi moves or a guide starts walking.", "Book Jardin Majorelle online. Walk-up tickets are no longer reliable.", "Ask your riad to meet you at the nearest gate on the first night."],
    related: ["seville", "wadirum", "lisbon"],
  },
  {
    id: "serengeti", name: "Serengeti", region: "Mara and Simiyu", country: "Tanzania", continent: "Africa", lat: -2.3333, lng: 34.8333, airport: "JRO",
    photo: "serengeti", gallery: ["serengeti-balloon", "serengeti-crater", "serengeti-gazelle"], styles: ["nature", "adventure"], climate: "highland",
    months: [1, 2, 6, 7, 8, 9, 10], highs: [28, 28, 28, 27, 26, 26, 26, 27, 28, 29, 28, 28], days: [4, 7], perDay: 480, currency: "TZS",
    line: "Grassland to the horizon, and everything that lives on it.",
    intro: "The name comes from a Maasai word for a place where the land runs on for ever. More than a million wildebeest move through it in a slow circle each year, following the rain.",
    overview: "Where you should stay depends on the month. Calves are born on the southern plains in February, and the herds reach the Mara River in the north between July and September. Ngorongoro Crater breaks the long drive from Arusha.",
    season: "June to October is dry, with animals gathered at water. January and February are calving season in the south. The long rains fall from March to May, when some camps close.",
    sights: [["Mara River", "Crossings happen between July and September, on no fixed day."], ["Ngorongoro Crater", "A collapsed volcano, 19 kilometres across, full of game."], ["Seronera Valley", "The best area for leopard and big cats all year."], ["Moru Kopjes", "Granite outcrops where lions rest above the grass."], ["Olduvai Gorge", "Where some of the earliest human ancestors were found."]],
    tips: ["Prices are mostly park fees and fuel, so staying longer lowers the cost per day.", "Light aircraft limit bags to about 15 kilograms, in soft luggage.", "Ask a travel clinic about yellow fever and malaria well before you leave."],
    related: ["capetown", "wadirum", "patagonia"],
  },
  {
    id: "capetown", name: "Cape Town", region: "Western Cape", country: "South Africa", continent: "Africa", lat: -33.9249, lng: 18.4241, airport: "CPT",
    photo: "capetown", gallery: ["capetown-penguins", "capetown-bokaap"], styles: ["city", "beach", "nature", "adventure"], climate: "mediterranean",
    months: [1, 2, 3, 4, 11, 12], highs: [27, 27, 26, 23, 20, 18, 18, 18, 19, 22, 24, 26], days: [4, 7], perDay: 115, currency: "ZAR",
    line: "A city wrapped around a flat-topped mountain.",
    intro: "Table Mountain decides the day in Cape Town. When its cloud rolls off you go up, whatever else was planned. When it settles, there are vineyards, two oceans' worth of coast and a very good lunch.",
    overview: "The peninsula drive to Cape Point takes a full day, with penguins on the way. Constantia is the oldest wine region in the country and only twenty minutes out. Robben Island and the District Six Museum belong in any visit.",
    season: "November to April is dry and warm, with a strong south-easterly wind in high summer. Southern right whales come close to shore between about July and November.",
    sights: [["Table Mountain", "Two hours up by Platteklip Gorge, or five minutes by cable car."], ["Boulders Beach", "A colony of African penguins beside a swimming cove."], ["Bo-Kaap", "Painted houses in the historic Cape Malay quarter."], ["Kirstenbosch", "A botanical garden on the mountain's eastern slope."], ["Robben Island", "Tours led by former political prisoners."]],
    tips: ["Go up Table Mountain on your first clear morning. It may not come again.", "Use ride-hailing after dark and ask locally about walking routes.", "The Atlantic beaches are beautiful and very cold. Swim on the False Bay side."],
    related: ["serengeti", "queenstown", "lisbon"],
  },
  {
    id: "patagonia", name: "Torres del Paine", region: "Chilean Patagonia", country: "Chile", continent: "South America", lat: -50.9423, lng: -73.4068, airport: "PNT",
    photo: "patagonia", gallery: ["patagonia-towers", "patagonia-grey"], styles: ["adventure", "mountain", "nature"], climate: "alpine",
    months: [1, 2, 3, 10, 11, 12], highs: [15, 15, 13, 10, 6, 4, 3, 5, 8, 11, 13, 14], days: [5, 8], perDay: 220, currency: "CLP",
    line: "Granite, ice and wind at the end of the continent.",
    intro: "The weather in Torres del Paine arrives sideways. Then it stops, the lakes go flat, and a wall of granite two and a half kilometres high turns orange in the first light.",
    overview: "The W trek links the three great valleys in four or five days, sleeping in refugios or tents. Those who prefer a bed can see almost as much on day walks from a lodge. Guanacos are everywhere, and pumas are watching them.",
    season: "October to April is the season, with the longest days and strongest wind in December and January. March is calmer, and the beech forests turn red in April.",
    sights: [["Base of the Towers", "A full day, 20 kilometres return, to the lake below them."], ["Grey Glacier", "Reached by boat or on foot along the lake."], ["French Valley", "Hanging glaciers that crack and fall in the afternoon."], ["Cuernos viewpoint", "An hour's easy walk past Salto Grande."], ["Laguna Azul", "A quieter corner, good for guanaco and puma."]],
    tips: ["Refugios and campsites on the W must be booked before you enter the park.", "Leave the umbrella at home. Bring a windproof shell instead.", "Fires and camp stoves are banned outside marked places."],
    related: ["queenstown", "lofoten", "machupicchu"],
  },
  {
    id: "machupicchu", name: "Machu Picchu and Cusco", region: "Cusco", country: "Peru", continent: "South America", lat: -13.1631, lng: -72.545, airport: "CUZ",
    photo: "machupicchu", gallery: ["machupicchu-maras", "machupicchu-cusco"], styles: ["culture", "adventure", "mountain"], climate: "highland",
    months: [4, 5, 6, 7, 8, 9], highs: [20, 20, 20, 21, 21, 21, 20, 21, 21, 22, 22, 21], days: [5, 8], perDay: 125, currency: "PEN",
    line: "Inca stonework where the Andes meet the cloud forest.",
    intro: "The blocks at Machu Picchu were cut to fit without mortar, and five centuries of earthquakes have not moved them. The bigger surprise is the setting, a ridge with a river looping round it far below.",
    overview: "Cusco deserves as much time as the citadel. Spend the first nights lower down, in the Sacred Valley, then work back up through Ollantaytambo, the salt pans of Maras and the terraces at Moray.",
    season: "May to September is dry, with cold clear nights. The rains peak in January and February, and the classic Inca Trail closes every February.",
    sights: [["Machu Picchu", "Entry is by timed ticket on a fixed circuit."], ["Ollantaytambo", "An Inca town still lived in, below its fortress."], ["Salt pans of Maras", "Thousands of pools fed by one salty spring."], ["Sacsayhuamán", "Zigzag walls of enormous stones above Cusco."], ["San Blas", "Cusco's steep quarter of workshops."]],
    tips: ["Buy Machu Picchu tickets months ahead for the dry season, and only from the official site.", "Sleep in the Sacred Valley first. It is about 600 metres lower than Cusco.", "Take altitude seriously: rest on day one, drink water, and ask a doctor if you have a condition."],
    related: ["patagonia", "wadirum", "kyoto"],
  },
  {
    id: "banff", name: "Banff and Lake Louise", region: "Alberta", country: "Canada", continent: "North America", lat: 51.4254, lng: -116.1773, airport: "YYC",
    photo: "banff", gallery: ["banff-peyto", "banff-louise"], styles: ["mountain", "nature", "adventure"], climate: "alpine",
    months: [1, 2, 6, 7, 8, 9], highs: [-5, 0, 4, 9, 14, 18, 22, 22, 16, 10, 1, -5], days: [4, 7], perDay: 210, currency: "CAD",
    line: "Lakes the colour of glacial flour.",
    intro: "The water in these lakes is not dyed, although people ask. Glaciers grind rock into powder so fine that it hangs in the water and throws back only blue and green.",
    overview: "Banff has the restaurants, Lake Louise the trailheads. Between them and Jasper runs the Icefields Parkway, 230 kilometres with a reason to stop on nearly every one. This is bear country, and a morning start improves both the quiet and the wildlife.",
    season: "The high trails clear in late June and close with snow in October. Larches turn gold in the second half of September. Ski season runs from November to May.",
    sights: [["Moraine Lake", "Closed to private cars. Go by shuttle, ideally the first."], ["Lake Louise", "Paddle it, then walk up to the teahouse above."], ["Peyto Lake", "A short walk to a view shaped like a wolf's head."], ["Johnston Canyon", "Catwalks past two waterfalls."], ["Icefields Parkway", "One of the great mountain drives, north to Jasper."]],
    tips: ["Reserve the Parks Canada shuttle to Moraine Lake as soon as dates are released.", "Carry bear spray, know how to use it, and walk in company.", "You need a park pass for every day you stop inside the national park."],
    related: ["dolomites", "queenstown", "bled"],
  },
  {
    id: "queenstown", name: "Queenstown and Fiordland", region: "Otago and Southland", country: "New Zealand", continent: "Oceania", lat: -45.0312, lng: 168.6626, airport: "ZQN",
    photo: "queenstown", gallery: ["queenstown-milford", "queenstown-cook"], styles: ["adventure", "mountain", "nature"], climate: "oceanic",
    months: [1, 2, 3, 4, 11, 12], highs: [22, 22, 19, 15, 11, 8, 8, 10, 13, 15, 17, 20], days: [5, 9], perDay: 170, currency: "NZD",
    line: "A lake town with fiords for a back garden.",
    intro: "Queenstown sells speed: jet boats, bungy, ski runs. Look past the brochures and it is also the start of some of the finest walking on earth.",
    overview: "Milford Sound is a long day trip or a short flight, and better still with a night aboard a boat. The Routeburn and Milford tracks are booked through the national system, and Central Otago's pinot noir vineyards begin twenty minutes from town.",
    season: "December to March is warm with long evenings. April has the colour. Ski from June to September. Fiordland is among the wettest places anywhere, and the waterfalls are best for it.",
    sights: [["Milford Sound", "Cliffs, seals and waterfalls, quietest early and late."], ["Routeburn Track", "A 33-kilometre Great Walk over the Main Divide."], ["Aoraki / Mount Cook", "The Hooker Valley walk to a lake of icebergs."], ["Glenorchy", "The road along the lake is reason enough."], ["Arrowtown", "A gold-rush main street beneath autumn trees."]],
    tips: ["Great Walk huts sell out on the day bookings open. Put it in the diary.", "Drive to Milford with a full tank. There is little fuel after Te Anau.", "Pack repellent, because sandflies are the price of the view."],
    related: ["patagonia", "banff", "capetown"],
  },
  {
    id: "borabora", name: "Bora Bora", region: "Society Islands", country: "French Polynesia", continent: "Oceania", lat: -16.5004, lng: -151.7415, airport: "BOB",
    photo: "borabora", gallery: ["borabora-aerial", "borabora-bungalows"], styles: ["beach", "romance", "nature"], climate: "tropical",
    months: [5, 6, 7, 8, 9, 10], highs: [30, 30, 30, 30, 29, 28, 28, 28, 28, 29, 29, 30], days: [4, 7], perDay: 450, currency: "XPF",
    line: "One green peak inside a ring of impossible blue.",
    intro: "The airport is on its own sandbar, so you arrive in Bora Bora by boat. That first crossing, with Mount Otemanu ahead and the lagoon shading from white to violet, justifies the whole journey.",
    overview: "Most resorts sit on the outer islets, facing the mountain. Days are spent in or on the water: rays in the shallows, coral gardens by the reef, an outrigger at sundown. Smaller guesthouses on the main island cost far less and see more of local life.",
    season: "May to October is drier and a little cooler, with steady trade winds. November to April is warmer, wetter and cheaper.",
    sights: [["The lagoon", "Three times the size of the island it surrounds."], ["Mount Otemanu", "727 metres of basalt. Guided walks reach a cave on its flank."], ["Matira beach", "The best public beach, with sunset to match."], ["Coral Gardens", "Clear, shallow snorkelling near the reef."], ["Vaitape", "The main village, for pearls and roadside grills."]],
    tips: ["Eat at the roulottes, the evening food trucks, at least once.", "Pair it with Moorea or Huahine, which are calmer and easier on the budget.", "Use reef-safe sunscreen and never stand on coral."],
    related: ["bali", "santorini", "queenstown"],
  },
];

export const destById = Object.fromEntries(destinations.map((d) => [d.id, d])) as Record<string, Destination>;
export const budgetBand = (n: number) => (n < 110 ? 1 : n < 180 ? 2 : n < 300 ? 3 : 4);
export const BUDGETS = { 1: "Under €110 a day", 2: "€110 to €179 a day", 3: "€180 to €299 a day", 4: "€300 a day and up" } as const;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

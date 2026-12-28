// Sample articles. Bodies are HTML and pass through the sanitizer like any reader-submitted text.
const img = (n) => `assets/img/${n}.webp`;
const fig = (n, alt, cap) => `<figure><img src="${img(n)}" alt="${alt}"><figcaption>${cap}</figcaption></figure>`;

export const articles = [
  {
    id: 'a-telephone', slug: 'the-last-number-i-knew-by-heart', authorId: 'w-ines', publicationId: 'p-small-hours', category: 'personal-essays',
    title: 'The last number I knew by heart',
    subtitle: 'My grandmother’s telephone had one job. It turns out that so did I.',
    excerpt: 'I can recite seven digits that no longer ring anywhere. A short history of the things we used to carry in our heads, and of who they belonged to.',
    cover: img('telephone'), coverAlt: 'A black rotary telephone, its receiver off the hook, the cord curling across a white table', coverFit: 'object',
    editorsPick: true, pickNote: 'The piece we kept passing around. Read it before you clean out a drawer.',
    publishedAt: '2026-12-27T07:30:00Z', featured: true,
    body: `
<p>There is a number I will know until I die. It has seven digits, it belonged to my grandmother, and if you dial it now a recorded voice tells you, politely, that it does not exist.</p>
<p>I never decided to learn it. I was five, and the telephone sat on a table in her hallway like a small black animal, and to call her from our house I had to put my finger in the holes and drag them round one at a time. A nine took ages. A one was over before you had begun. By the time I was seven the number was in my finger rather than my head, a rhythm of long waits and short ones, and I could have dialled it in the dark. Once, during a power cut, I did.</p>
<h2>What the hand remembers</h2>
<p>I went looking for the rest of them last month. I sat at the kitchen table with a pencil and wrote down every telephone number I could recall without help. I got four. My grandmother’s. My parents’ old house. A friend from school whose surname I have lost, though I can still tell you his number ended in a double two. And a taxi company.</p>
<p>My partner’s number was not on the list. Neither was my sister’s. I have called my sister, by my phone’s count, more than two thousand times.</p>
<blockquote><p>I have called my sister more than two thousand times, and I could not reach her from a borrowed phone.</p></blockquote>
<p>It would be easy to turn this into a complaint about machines, and I don’t think it is one. Nobody misses memorising numbers. It was a chore, and we were right to hand it over. What interests me is what else went out with it, the way a removal firm will sometimes take the box you meant to keep.</p>
<figure><audio controls preload="none" src="assets/audio/dial.mp3"></audio><figcaption>A dial tone, seven digits, and a line that rings once. Recreated for this essay from the published signalling frequencies.</figcaption></figure>
<h2>A list of who mattered</h2>
<p>Here is what I had not understood. The numbers in my head were a list of people, and the list was ranked. You could only carry so many. Nobody sat down and chose, but the choosing happened anyway, by repetition, over years. To know someone’s number by heart was a thing you had done for them, a little at a time, without either of you noticing.</p>
<p>My phone holds six hundred and twelve contacts. It holds the plumber and my sister with exactly equal care.</p>
<h3>The hallway</h3>
<p>When my grandmother died we divided her things in an afternoon, which is about how long it takes. My cousin took the good knives. I asked for the telephone. It had been disconnected for years by then; she had kept it on its table with a cordless one beside it, the way you might leave a chair for someone.</p>
<p>It weighs more than you would think. The cord has a memory of its own and will not lie flat. If you lift the receiver there is no tone, only the sound a room makes when you hold something hard against your ear, which as a child I believed was the sound of the other house.</p>
${fig('sea', 'A flat grey sea under a pale sky, with no visible horizon', 'The view from the end of her street, on most mornings.')}
<p>I keep it on my desk. People assume it is a decoration, and I let them. But every so often, when I am stuck, I put my finger in the holes and dial her. Long, long, short. It takes about eleven seconds. I have tried to think of anything else I do now that takes eleven seconds and is only for one person.</p>
<hr>
<p>So I have started again, with one. I am learning my sister’s number. I have it written on a card by the kettle and I say it while the water boils, feeling ridiculous. It is nine digits long and has no rhythm at all, and I had it wrong twice this week.</p>
<p>On Sunday I dialled it from memory, one key at a time. She picked up and asked what was wrong.</p>
<p>Nothing, I said. I was just seeing if I could.</p>`,
  },
  {
    id: 'a-satellites', slug: 'for-sale-two-satellites-slightly-used', authorId: 'w-tobias', publicationId: 'p-long-exposure', category: 'discoveries',
    title: 'For sale: two satellites, slightly used',
    subtitle: 'In November 1984, five astronauts flew to orbit to collect somebody else’s lost property.',
    excerpt: 'The sign was a joke. The job behind it was the first salvage operation ever carried out in space, and it nearly failed because of a bracket.',
    cover: img('satellite'), coverAlt: 'An astronaut in a spacesuit holds up a hand-lettered sign reading For Sale, the Earth behind him',
    coverCaption: 'Dale Gardner with the sign. His crewmate Joe Allen, who took the picture, is reflected in the visor. Photograph: NASA',
    publishedAt: '2026-12-21T08:00:00Z',
    body: `
<p>The photograph looks like a prank, and it was one. An astronaut floats above the Earth holding a sign with two words on it, hand-lettered, in capitals. Behind him are two communications satellites, strapped down in the cargo bay of the space shuttle <em>Discovery</em>. They had been in the wrong orbit for nine months. He and his colleague had just gone out and fetched them.</p>
<h2>Two motors, one bad week</h2>
<p>Westar 6 and Palapa B2 were released from another shuttle in February 1984. Each was meant to fire a small motor and climb to a high, useful orbit. Both motors cut out early. The satellites themselves were in perfect health. They were simply in the wrong place, circling uselessly low, like two new cars delivered to the bottom of a lake.</p>
<p>The insurers paid the claims, which made the satellites theirs. And then somebody asked the obvious question, the one that is only obvious afterwards: could we go and get them?</p>
<h2>The bracket</h2>
<p>The plan was careful. An astronaut would fly out untethered with a jet-powered backpack, push a probe into the spent motor nozzle, stop the satellite’s slow spin and bring it home. A metal frame would then clamp over the top so that the shuttle’s arm could lower it into the bay.</p>
<p>The probe worked. The frame did not fit. A small piece of hardware on the satellite stuck out further than the drawings said.</p>
<blockquote class="pull"><p>So Joe Allen held it. By hand. For about one trip around the world.</p></blockquote>
<p>In orbit a satellite weighs nothing, but it still has all its mass, and more than half a tonne of it does not like to be hurried. Allen stood in a foot restraint and held the thing over his head for around ninety minutes, turning it when asked, while Dale Gardner worked underneath him with a wrench. Two days later they did the second one the same way, on purpose.</p>
<h2>One careful owner</h2>
<p>Both satellites came back to Earth, were refurbished, and were sold. Both were launched again in the spring of 1990, and both worked. Westar 6 had a new name by then, AsiaSat 1, and spent its second life relaying television across a continent it had never been built to serve.</p>
<p>I think about the bracket more than the sign. Months of planning, and what saved the mission was a person willing to stand still and hold something heavy until his friend was finished.</p>`,
  },
  {
    id: 'a-door', slug: 'nobody-notices-a-good-door', authorId: 'w-maud', publicationId: 'p-marginalia', category: 'gaming',
    title: 'Nobody notices a good door',
    subtitle: 'In a video game, a door is the most expensive piece of wood you will never think about.',
    excerpt: 'Can it be opened? Does it lock? What if two players use it at once? Ask a game designer about doors and cancel your afternoon.',
    cover: img('door'), coverAlt: 'A weathered wooden door with an iron latch and a white porcelain knob',
    publishedAt: '2026-12-16T08:00:00Z',
    body: `
<p>In 2014 a game designer named Liz England was tired of explaining what she did for a living, so she wrote it down as a list of questions about doors. Are there doors in your game? Can the player open them? What tells the player which ones open and which are painted on? Do they lock? What happens if one player is standing in the doorway when another one shuts it?</p>
<p>She called it the door problem, and it went round the industry in about a day, because everyone who read it had lost a week of their life to exactly this.</p>
<h2>A contract with a handle</h2>
<p>A real door makes a simple promise. A game door has to make the same promise to somebody who has no hands. You cannot feel that it is locked. You cannot push it gently to see. All you have is what it looks like and what happened last time, so the last time matters enormously.</p>
<ul>
<li>If the first wooden door you meet opens, every wooden door is now a door.</li>
<li>If the second one does not, half of them are wallpaper, and you will try them all.</li>
<li>If a door is lit from above, it is important. You did not learn this. You just know.</li>
</ul>
<h2>The door as a stage curtain</h2>
<p>My favourite doors in games are in the first <em>Resident Evil</em>, from 1996. Every time you left a room the screen went black and a door swung open, slowly, from your point of view, creaking. It was there to hide the next room loading from the disc. It was a technical apology.</p>
<blockquote class="pull"><p>It was also the most frightening thing in the game.</p></blockquote>
<p>Players spent three or four seconds staring at a door with no idea what was behind it, over and over, for hours. When faster hardware made the trick unnecessary, something went missing that no one had put there deliberately.</p>
<p>That is the part I love. A limitation was given a handle and hinges, and it became the mood of the whole piece. The best design decisions I know of have this quality: somebody had to solve a dull problem, and took the trouble to solve it in character.</p>
<p>Next time you walk through a door in a game without noticing, spare a thought. Someone had a meeting about it.</p>`,
  },
  {
    id: 'a-deepfield', slug: 'ten-days-pointed-at-nothing', authorId: 'w-tobias', publicationId: 'p-long-exposure', category: 'science',
    title: 'Ten days pointed at nothing',
    subtitle: 'In December 1995 the most expensive telescope ever flown was aimed at an empty patch of sky. On purpose.',
    excerpt: 'Astronomers warned that the picture might come back blank. It came back with about three thousand galaxies in it.',
    cover: img('deepfield'), coverAlt: 'Hundreds of galaxies of different shapes scattered across a black sky',
    coverCaption: 'Part of the later Hubble eXtreme Deep Field, released in 2012. Photograph: NASA and ESA',
    publishedAt: '2026-12-09T08:00:00Z',
    body: `
<p>Time on the Hubble Space Telescope is rationed like water in a lifeboat. Astronomers write long proposals to win a few hours of it, and most of them lose. But the director of the institute that runs it is given a small share to spend as he likes, and in 1995 the director was Robert Williams, and he wanted to spend his on nothing.</p>
<p>He meant it literally. He wanted a piece of sky with no bright stars, no known clusters, nothing of interest to anyone, and he wanted to stare at it for ten days in a row.</p>
<h2>The case against</h2>
<p>Sensible people advised him not to. The telescope had been launched with a flawed mirror and repaired only two years earlier, in public, at great cost. If the picture came back empty it would be a very well-known empty picture. Williams said that if it was a mistake he would take the blame for it.</p>
<p>The patch they chose lies near the handle of the Plough. It covers about one twenty-four-millionth of the whole sky. Hold a pin at arm’s length and look at the head of it.</p>
<p>From the 18th to the 28th of December the telescope took 342 exposures of that pinhead. Added together, they showed something like three thousand galaxies.</p>
<blockquote class="pull"><p>Almost every speck is a galaxy. There was no nothing to be found.</p></blockquote>
<h2>What waiting does</h2>
<p>A long exposure is a simple idea. Light from very faint things arrives very slowly, a grain at a time, and if you close the shutter too soon you will conclude, with excellent evidence, that nothing is there. The only cure is to leave it open.</p>
<p>They have gone back since. The version from 2012 combines ten years of pictures of an even smaller patch and holds around 5,500 galaxies, some seen as they were when the universe was a twentieth of its age. The empty places keep filling up.</p>
<p>We named this publication after the technique. It seemed a decent rule for more than telescopes: before you decide that something is empty, check how long you looked.</p>`,
  },
  {
    id: 'a-cups', slug: 'eight-cups-of-the-same-coffee', authorId: 'w-ines', publicationId: 'p-small-hours', category: 'opinion',
    title: 'Eight cups of the same coffee',
    subtitle: 'We were told that too much choice makes us miserable. The evidence is more interesting than that.',
    excerpt: 'A famous experiment with jam became a law of human nature. Then other people tried to repeat it.',
    cover: img('cups'), coverAlt: 'Eight cups of coffee arranged in a ring on a round wooden table, from black to nearly white',
    publishedAt: '2026-11-30T08:00:00Z',
    body: `
<p>You have probably heard about the jam. In a study published in 2000, two psychologists set up a tasting table in a grocery shop. Some days it held twenty-four jams, some days six. The big table drew a bigger crowd. But of the people who stopped at the small one, about thirty per cent bought a jar, and at the big one, three per cent did.</p>
<p>It is a wonderful result. It is surprising, you can tell it at dinner, and it flatters everyone who has ever stood paralysed in front of a shelf. It launched a hundred talks and a great many shorter menus.</p>
<h2>Then somebody counted</h2>
<p>In 2010 a group of researchers gathered fifty experiments on the same question and averaged them. Some found that more choice put people off. Some found that people liked it. Taken together, the overall effect was close to zero.</p>
<p>That does not mean the jam study was wrong. It means that “too much choice” is the wrong name for whatever was happening. People cope perfectly well with enormous choice when they know what they want: nobody faints in a library.</p>
<h2>My actual complaint</h2>
<p>Here is my view, and you are welcome to write in. What wears us out is not the number of options. It is being asked to choose between things that are not really different.</p>
<blockquote><p>Eight cups in a ring, from black to white, is a lovely sight. It is also one coffee and a jug of milk.</p></blockquote>
<p>Eleven versions of a phone plan. Forty nearly identical white shirts. A streaming service offering nine hundred films, of which you would like four. The labour is all in the comparing, and at the end of it you have learned nothing about yourself except that you are tired.</p>
<p>A good shopkeeper, a good editor or a good friend does the same thing for you. They don’t give you less. They say: these two are the same, that one is bad, and this is the one I would take. I would like more of that, and I would happily pay for it in jam.</p>`,
  },
  {
    id: 'a-ampersand', slug: 'the-twenty-seventh-letter', authorId: 'w-maud', publicationId: 'p-marginalia', category: 'design',
    title: 'The twenty-seventh letter',
    subtitle: 'The ampersand began as two letters in a hurry. It ended up at the back of the alphabet, and then it lost its place.',
    excerpt: 'Schoolchildren once recited it after Z. The way they mumbled it gave us its name.',
    cover: img('ampersand'), coverAlt: 'A desk covered in printed ephemera with a large white ampersand at the centre',
    publishedAt: '2026-11-18T08:00:00Z',
    body: `
<p>Look at an italic ampersand in an old-style typeface and you can still see it: a capital E on the left, leaning into a small t on the right. <em>Et</em>, the Latin for “and”. Roman writers ran the two together because writing is tiring and <em>et</em> comes up a lot. There is an example scratched into a wall at Pompeii.</p>
<h2>Per se</h2>
<p>By the nineteenth century, English-speaking schoolchildren were taught it as part of the alphabet, after Z. This was awkward to say aloud. “X, Y, Z and and” sounds like a mistake. So when a single letter was also a word on its own, the custom was to say <em>per se</em>, “by itself”, before it. They finished with “and, per se <em>and</em>”.</p>
<p>Say that every morning for a year, at speed, with thirty other children. Ampersand.</p>
<blockquote class="pull"><p>It is the only character I know that is named after a mumble.</p></blockquote>
<h2>Where designers go on holiday</h2>
<p>A typeface has rules. The curve of the n has to agree with the curve of the h; nobody may show off. The ampersand is where the rules relax. It has no neighbours to match. It has been a knot, a treble clef, a pretzel and a figure sitting down with its legs crossed, and we go on reading it without complaint.</p>
<ol>
<li>Find the font you use most.</li>
<li>Type an ampersand at the largest size your screen allows.</li>
<li>Switch to the italic.</li>
</ol>
<p>In a surprising number of cases you will find that somebody has been having a much better time than you knew.</p>`,
  },
  {
    id: 'a-mustang', slug: 'painted-overnight-with-brooms', authorId: 'w-tobias', publicationId: 'p-long-exposure', category: 'aviation',
    title: 'Painted overnight, with brooms',
    subtitle: 'The black and white bands on this Mustang’s wing were a rushed job, and that was the point.',
    excerpt: 'Before dawn on D-Day, thousands of aircraft were given the same five stripes. The reason was a terrible night in Sicily eleven months before.',
    cover: img('mustang'), coverAlt: 'A P-51 Mustang parked on grass, its propeller raised and broad black and white stripes on the wing',
    coverCaption: 'A preserved P-51 Mustang wearing invasion stripes. Photograph: Kodak image suite',
    publishedAt: '2026-11-05T08:00:00Z',
    body: `
<p>If you see a Mustang at an air show it will usually be immaculate, and its stripes will be ruled straight and sharp at the edges. The originals were not. In photographs from the first week of June 1944 the bands wobble. They run over rivets and hatches, and in places over the grime. Ground crews had been given a few hours, buckets of paint, and whatever would spread it, which often meant brushes and sometimes meant brooms.</p>
<h2>The night over Sicily</h2>
<p>The stripes existed because of friendly fire. On the night of 11 July 1943, 144 transport aircraft carrying American paratroopers flew towards Sicily, over an Allied fleet that had been bombed all day. Somebody on the ground or on a ship opened fire, and then everybody did. Twenty-three aircraft were lost.</p>
<p>The planners of the Normandy landings expected many times that number of aircraft in the sky, over many times that number of nervous gunners. They needed a mark that anyone could recognise in one second, at any angle, in bad light, while frightened.</p>
<h2>The design</h2>
<p>Five bands around each wing and around the body: white, black, white, black, white. No nation, no letter, no colour to be confused by dusk. Nothing in nature looks like it. If it has stripes, don’t shoot.</p>
<blockquote class="pull"><p>The hard part was the secret. Paint it too early and the enemy would paint it too.</p></blockquote>
<p>So the order went out at the last possible moment. Most crews began on the 3rd or 4th of June, and many worked through the night of the 5th. The next morning thousands of aeroplanes crossed the Channel wearing paint that was barely dry.</p>
<h2>What I like about it</h2>
<p>I spent eleven years around aircraft, and I have a weakness for good markings. Most are designed to be admired up close. This one was designed for the worst viewing conditions imaginable, by people who knew exactly what failure looked like, and it was applied by exhausted men with brooms. It did not need to be neat. It needed to be there in the morning.</p>`,
  },
  {
    id: 'a-map', slug: 'the-town-that-was-a-trap', authorId: 'w-maud', publicationId: 'p-marginalia', category: 'ideas',
    title: 'The town that was a trap',
    subtitle: 'Between the wars, two mapmakers invented a place in New York State to catch thieves. Then it turned up.',
    excerpt: 'Agloe was printed on a map to expose copycats. When a rival’s map showed it too, the lawyers went to look, and found a shop there.',
    cover: img('map'), coverAlt: 'A paper map spread on a table with a camera, a notebook and a pencil on it',
    editorsPick: true, pickNote: 'Proof that a small enough lie can open a shop.',
    publishedAt: '2026-10-14T08:00:00Z',
    body: `
<p>A map is hard to protect. Copy a novel and you get caught; copy a map and you can say, reasonably, that you both drew the same river. So mapmakers have long planted small lies in their work: a street that isn’t there, a bend that never bent. If the lie shows up on somebody else’s map, you have your thief.</p>
<p>Some time between the wars, Otto G. Lindberg and his assistant Ernest Alpers, of the General Drafting Company, put one at a dirt crossroads in the Catskills. They shuffled their initials together and called it Agloe.</p>
<h2>The evidence turns up</h2>
<p>Some years later Agloe duly appeared on a map by Rand McNally. General Drafting had them. Except that Rand McNally had an answer. Their people had checked the county records, and at that crossroads there was a building, and the building was the Agloe General Store.</p>
<p>Its owner had wanted a name for the place. He had looked at a map.</p>
<blockquote class="pull"><p>The lie had been printed clearly enough that somebody moved in.</p></blockquote>
<h2>The other direction</h2>
<p>It can go the other way. Sandy Island, in the Coral Sea, sat on charts for more than a century, and later on digital ones. In November 2012 an Australian research ship sailed to it to have a look. The crew found open water more than a kilometre deep.</p>
<p>We tend to think of a map as a report: the world is there, and somebody wrote it down. Agloe suggests that it is also a kind of proposal. Put a name on a crossroads and people will drive to it, meet at it, open a shop. Most of the borders I have crossed started out the same way.</p>
<p>The store closed long ago. The name stayed on some maps for decades afterwards, a fiction that had been true for a while.</p>`,
  },
  {
    id: 'a-code', slug: 'letters-to-whoever-comes-next', authorId: 'w-tobias', publicationId: 'p-marginalia', category: 'technology',
    title: 'Letters to whoever comes next',
    subtitle: 'The best writing in software is often in the parts the computer ignores.',
    excerpt: 'The program that landed people on the Moon has a note in it that reads “Temporary, I hope hope hope.” It flew.',
    cover: img('code'), coverAlt: 'Lines of source code on a dark screen, photographed at an angle',
    editorsPick: true, pickNote: 'For anyone who has ever left a note for a stranger.',
    publishedAt: '2026-09-22T08:00:00Z',
    body: `
<p>Programmers can leave notes in their code. They are called comments; the machine skips over them. They are the one part of a program written purely for another human being, usually one the author will never meet, who will arrive years later in a bad mood.</p>
<h2>Hope hope hope</h2>
<p>The software for the Apollo lunar module has been public for years, and you can read it today. The ignition routine is titled <strong>BURN_BABY_BURN</strong>. And in the section that handled the landing itself, beside two lines that somebody clearly disliked, there is this: <em>Temporary, I hope hope hope</em>.</p>
<p>It was not temporary. It went to the Moon.</p>
<blockquote><p>Every engineer I have shown this to laughs, and then goes quiet, thinking of something specific.</p></blockquote>
<h2>Three kinds of note</h2>
<p>When I worked on aircraft we kept logbooks, and the entries fell into the same types I now find in code.</p>
<ol>
<li><strong>What.</strong> “Replaced seal.” True, and nearly useless. I can see the seal.</li>
<li><strong>Why.</strong> “Replaced seal, weeping again, third time since March.” Now I know where to look.</li>
<li><strong>Warning.</strong> “Do not overtighten. Ask me how I know.” Worth more than the manual.</li>
</ol>
<p>The first kind is written for the record. The other two are written for a person. You can tell, because they contain a small confession: this went wrong, I don’t fully understand it, I was here and it was late.</p>
<p>We are told that good code explains itself. Some of it does. It can tell you what it does with perfect clarity. It has never once told me what the author was afraid of.</p>`,
  },
  {
    id: 'a-fog', slug: 'the-valley-was-not-there', authorId: 'w-ines', publicationId: 'p-small-hours', category: 'personal-essays',
    title: 'The valley was not there this morning',
    subtitle: 'Four days in a rented house with a famous view that I never saw.',
    excerpt: 'I had come a long way to look at some mountains. For four days the fog looked back.',
    cover: img('fog'), coverAlt: 'Fog filling a dark forested valley, with a single peak rising above it',
    editorsPick: true, pickNote: 'For anyone who has travelled a long way to see something else.',
    publishedAt: '2026-08-30T08:00:00Z',
    body: `
<p>The house was advertised by its window. In the photographs the window held an entire valley, ridge behind ridge, going blue. I drove six hours to stand at it. On the first morning I pulled back the curtain, and there was a sheet of white paper on the other side of the glass.</p>
<h2>Day two</h2>
<p>I took it personally. I refreshed the forecast. I drank coffee facing the window, in case. Around eleven a single tree appeared, quite close, black and complete, as if it had walked up to ask something. Then it was withdrawn.</p>
<h2>Day three</h2>
<p>With nothing to look at I began to hear the place. Water, further down than I would have guessed. A bell on some animal, moving left. Somebody splitting wood, the sound arriving well after I had imagined the axe coming down. I drew a map of the valley from its noises, on the back of the rental agreement. I was rather proud of it.</p>
${fig('forest', 'Bands of mist drifting between dark pines on a hillside', 'Day three, for about a minute.')}
<h2>Day four</h2>
<p>I left early. Twenty minutes down the road I came out underneath the cloud and stopped the car, and there it all was, the ridges and the blue, exactly like the photographs.</p>
<p>It was very beautiful. I looked at it for perhaps two minutes. Then I got out my map to check, and I had put the river on the wrong side.</p>
<p>I have kept the map. I could not tell you now what the real valley looked like, not in any detail; it has gone wherever views go. But I could take you round the other one in the dark.</p>`,
  },
  {
    id: 'a-houses', slug: 'houses-you-can-take-apart', authorId: 'w-maud', publicationId: 'p-marginalia', category: 'culture',
    title: 'Houses you can take apart',
    subtitle: 'Half-timbered buildings look as if they have grown there. They were delivered.',
    excerpt: 'Look closely at an old timber frame and you may find small cuts, like tally marks. They are assembly instructions.',
    cover: img('houses'), coverAlt: 'A row of half-timbered houses with steep gables, seen from the street',
    publishedAt: '2026-06-11T08:00:00Z',
    body: `
<p>There is a street like this in half the towns between Normandy and Bohemia. The houses lean in, the beams cross, the upper floors stick out over the lower ones. It is the picture on the biscuit tin. It looks like the opposite of a factory product.</p>
<h2>Flat-packed</h2>
<p>A timber frame was usually cut somewhere else. The carpenter laid the whole wall out flat in a yard, shaped every joint so that it fitted its neighbour and no other, then took it all to pieces and carted it to the site. To put it back together he needed to know which piece went where, so he numbered them, with quick chisel cuts at the joints. Many are still there. You can find them at about head height, if you ask the owner nicely.</p>
<blockquote class="pull"><p>The most picturesque street in town is a set of very old kits.</p></blockquote>
<h2>Which means they can move</h2>
<p>If a house goes together with pegs, it comes apart with them. Frames were bought, sold, dismantled and put up again in the next village. Open-air museums across Europe are full of buildings that arrived on the back of a lorry, in order, by number.</p>
<p>The lean came later. Green oak was easier to cut, so it was often used unseasoned, and it shrank and twisted as it dried, over years, with the family inside. The frame was made to put up with this. Its joints could shift a little. A stiffer house would have cracked.</p>
<p>I find that I like these streets more for knowing it. Nothing about them was inevitable or ancient or grown. Some people in a yard worked out a system, marked their pieces clearly, and built in enough slack for things to change.</p>`,
  },
  {
    id: 'a-countdown', slug: 'the-clock-that-stops-on-purpose', authorId: 'w-tobias', publicationId: 'p-long-exposure', category: 'science',
    title: 'The clock that stops on purpose',
    subtitle: 'A launch countdown is the most famous clock in the world. It is not telling the time.',
    excerpt: 'We borrowed the countdown from a silent film. Then engineers added the clever part: the bits where nothing happens.',
    cover: img('launchpad'), coverAlt: 'A rocket standing on its launch pad at dusk between lattice towers, floodlights at its base',
    coverCaption: 'A Falcon 9 on the pad at Cape Canaveral. Photograph: SpaceX, released to the public domain',
    publishedAt: '2026-03-19T08:00:00Z',
    body: `
<p>The backwards count came from the cinema. Fritz Lang needed tension for the launch scene in <em>Woman in the Moon</em>, in 1929, and he saw that if you count up nobody knows when you will stop. If you count down, everyone does.</p>
<h2>Two clocks</h2>
<p>Launch teams keep two times. L-minus is the ordinary kind: hours and minutes until the planned launch, running like any clock. T-minus is a list. It says where you are in the sequence of things to be done, and it can be stopped.</p>
<p>And it is stopped, deliberately. The Space Shuttle’s countdown had several pauses written into it, including one at T-minus nine minutes that was scheduled to last much longer than nine minutes. New visitors would see the clock freeze and assume that something had broken.</p>
<blockquote class="pull"><p>The pause is the part of the plan that admits there will be surprises.</p></blockquote>
<h2>Built-in hold</h2>
<p>It is called a built-in hold. During it, people catch up. The team that is running late stops running late. The room is polled, one desk at a time, and each voice says “go” or does not. If nothing has gone wrong, you have lost a few minutes. If something has, you have somewhere to put it.</p>
<p>I have worked in plenty of places with a schedule, and very few with a hold. Usually the slack is squeezed out in the first meeting, because it looks like nothing, and then it is reinvented at the end, in a panic, under another name.</p>
<p>I now put one in every long job. I write it on the plan, in ink: <em>here, for one afternoon, the clock does not run</em>. People ask me what it is for. I say I don’t know yet.</p>`,
  },
  {
    id: 'a-boat', slug: 'my-uncle-is-still-building-the-boat', authorId: 'w-ines', publicationId: 'p-small-hours', category: 'ideas',
    title: 'My uncle is still building the boat',
    subtitle: 'He has owned it for thirty-one years. It has been finished for none of them.',
    excerpt: 'Every plank has been replaced at least once. Philosophers have a question about this. My uncle has a better one.',
    cover: img('boat'), coverAlt: 'A battered wooden sailing boat moored beside a rusting pier',
    editorsPick: true, pickNote: 'The best answer we have read to a very old question.',
    publishedAt: '2026-01-08T08:00:00Z',
    body: `
<p>The boat is called <em>Perpetua</em>, and the joke is older than I am. My uncle bought her with a hole in her. He has repaired the hole, and then the planks beside the hole, and then the frames that the new planks showed up as rotten, and so on round the hull and back to the beginning.</p>
<h2>The famous question</h2>
<p>There is an old puzzle about a ship whose timbers are replaced one by one until none of the originals is left. Is it the same ship? I explained this to him once, on the quay, feeling clever. He went on sanding.</p>
<p>“Who’s asking?” he said.</p>
<p>I said it was philosophers, mostly.</p>
<p>“No,” he said. “In the story. Who has the ship?”</p>
<blockquote><p>He meant that a boat is not a pile of planks. It is somebody’s job.</p></blockquote>
${fig('boat-moored', 'A small wooden sailing boat at anchor on calm water at dusk', '<em>Perpetua</em>, or most of her, one good summer.')}
<h2>The better question</h2>
<p>I have thought about it for years, and I believe he solved it, or at least moved it somewhere useful. We ask whether the thing is the same because we imagine it sitting alone in a harbour. But it was never alone. Somebody turned up on Saturdays. The planks changed, and he changed a fair amount too, and what stayed the same was the turning up.</p>
<p>He takes her out perhaps five times a year. Each time he comes back with a list. I used to think that the list was what stood between him and the boat.</p>
<p>He is seventy-four. Last summer he started showing me how to do the seams.</p>`,
  },
  {
    id: 'a-lighthouse', slug: 'the-road-engineer-who-bent-the-light', authorId: 'w-tobias', publicationId: 'p-long-exposure', category: 'technology',
    title: 'The road engineer who bent the light',
    subtitle: 'For centuries, a lighthouse was mostly a fire that wasted itself. Then came a man with a day job.',
    excerpt: 'Augustin Fresnel built roads for a living and studied light in his spare time. His idea was to throw away most of the lens.',
    cover: img('lighthouse'), coverAlt: 'A white lighthouse and keeper’s house on a rocky headland above breaking waves',
    publishedAt: '2025-11-20T08:00:00Z',
    body: `
<p>A flame shines in every direction. That is lovely in a room and hopeless on a cliff, where nearly all the light goes up, down, or back over the fields. Early lighthouse keepers burned astonishing amounts of fuel to send a dim glow a few miles out to sea.</p>
<p>A big glass lens would gather the light into a beam. But a lens big enough would be so thick that it would weigh a tonne and swallow most of what passed through it.</p>
<h2>Throw away the middle</h2>
<p>Augustin Fresnel was an engineer in the French roads service, and light was his hobby. He noticed that a lens does its bending at the surface. The glass in the middle is only along for the ride. So he cut it out. He kept the curved faces, sliced them into rings and set the rings nearly flat, one inside another, like the ripples from a dropped stone.</p>
${fig('lighthouse-tower', 'A white lighthouse tower behind a picket fence', 'The lantern room is the reason for all the rest of it.')}
<p>His first great lens was lit at the Cordouan lighthouse, at the mouth of the Gironde, in 1823. Sailors could see it from more than thirty kilometres away.</p>
<blockquote class="pull"><p>He looked at a solid block of glass and asked which parts were working.</p></blockquote>
<h2>Still here</h2>
<p>He died four years later, at thirty-nine. His rings outlived the oil lamps, and then the keepers. You own one: they are in car headlamps, in the flat plastic magnifier in a wallet, in the front of every stage light.</p>
<p>It is my favourite kind of invention, the kind made by subtraction. Everyone else was trying to work out how to make more light. Fresnel asked where it was all going.</p>`,
  },
  {
    id: 'a-statue', slug: 'we-scrubbed-the-colour-off', authorId: 'w-maud', publicationId: 'p-marginalia', category: 'culture',
    title: 'We scrubbed the colour off',
    subtitle: 'Ancient statues were painted, brightly. We have known for a long time, and we still prefer them bare.',
    excerpt: 'The pure white marble of the classical world is an accident of weather and cleaning. It became our idea of good taste.',
    cover: img('statue'), coverAlt: 'A pale stone statue of a figure with a gilded laurel wreath, holding a golden sphere', coverPos: '50% 25%',
    editorsPick: true, pickNote: 'You will not look at a museum the same way.',
    publishedAt: '2025-10-02T08:00:00Z',
    body: `
<p>Imagine the most dignified marble head you have ever seen in a museum. Now give it red lips, brown eyes, painted lashes and a patterned collar in blue and yellow. That is closer to what its maker had in mind.</p>
<p>Greek and Roman sculpture was painted as a matter of course. The paint was fragile and the marble was not, so after two thousand years in the ground most of it had gone. What was left was sometimes scrubbed off by the people who dug it up, who thought it was dirt.</p>
<h2>An accident with good reviews</h2>
<p>By the time anyone looked carefully, whiteness had become the whole point. Generations of artists had learned to admire the pure form, the calm, the restraint. They built banks and parliaments to match. The evidence of colour was noted, discussed, and put politely to one side.</p>
<blockquote class="pull"><p>We had mistaken the damage for the style.</p></blockquote>
<h2>What ultraviolet sees</h2>
<p>Paint protects the stone beneath it, very slightly, so where the pigment is gone a faint pattern remains. Under raking or ultraviolet light it comes up like a watermark. Researchers have used those traces to make painted reconstructions, and they have toured the world’s museums. Many visitors dislike them. They look, people say, a bit cheap.</p>
<p>I had the same reaction, and I have learned to be suspicious of it. It is the feeling of taste being caught out. The painted figures look alive, and slightly alarming, like someone standing too close. I suspect that is what they were for.</p>`,
  },
];

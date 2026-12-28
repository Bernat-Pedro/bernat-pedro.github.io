// Sample publications. `tone` picks the cover colour (see css/tokens.css), `format` the spine height on the shelf.
export const publications = [
  {
    id: 'p-small-hours', slug: 'small-hours', name: 'Small Hours', ownerId: 'w-ines', isSample: true,
    tagline: 'Essays for when the house is quiet',
    description: 'Personal essays and arguments, written slowly. Small Hours publishes the kind of thought that usually arrives after midnight and is gone by breakfast.',
    category: 'personal-essays', cover: 'assets/img/forest.webp', tone: 'burgundy', format: 'pocket',
  },
  {
    id: 'p-long-exposure', slug: 'the-long-exposure', name: 'The Long Exposure', ownerId: 'w-tobias', isSample: true,
    tagline: 'Science and flight, seen with patience',
    description: 'Stories about instruments, aircraft and the people who keep them working. We are interested in what becomes visible when somebody looks for longer than was reasonable.',
    category: 'science', cover: 'assets/img/spacewalk.webp', tone: 'ink', format: 'tall',
  },
  {
    id: 'p-marginalia', slug: 'marginalia', name: 'Marginalia', ownerId: 'w-maud', isSample: true,
    tagline: 'Notes on designed things',
    description: 'Every made object contains decisions. Marginalia reads them: in type, in buildings, in games, in code, in the corners of maps.',
    category: 'design', cover: 'assets/img/brushes.webp', tone: 'olive', format: 'quarto',
  },
];

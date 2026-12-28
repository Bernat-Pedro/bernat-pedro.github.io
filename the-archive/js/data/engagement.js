// Invented figures and comments so that the sample site has something to show.
// They are never mixed into collected analytics: see js/pages/studio.js.
export const sampleStats = {
  'a-telephone': { reads: 18420, week: 9310, likes: 1204 }, 'a-satellites': { reads: 14880, week: 5120, likes: 861 },
  'a-door': { reads: 21350, week: 4405, likes: 1533 }, 'a-deepfield': { reads: 16270, week: 2980, likes: 1102 },
  'a-cups': { reads: 9940, week: 1260, likes: 512 }, 'a-ampersand': { reads: 12660, week: 1890, likes: 940 },
  'a-mustang': { reads: 11480, week: 1015, likes: 733 }, 'a-map': { reads: 24110, week: 2210, likes: 1788 },
  'a-code': { reads: 13020, week: 870, likes: 907 }, 'a-fog': { reads: 7350, week: 640, likes: 598 },
  'a-houses': { reads: 8215, week: 410, likes: 476 }, 'a-countdown': { reads: 10190, week: 525, likes: 684 },
  'a-boat': { reads: 9075, week: 690, likes: 812 }, 'a-lighthouse': { reads: 6890, week: 280, likes: 455 },
  'a-statue': { reads: 7740, week: 330, likes: 503 },
};
export const sampleSubscribers = { 'p-small-hours': 8240, 'p-long-exposure': 11930, 'p-marginalia': 9615 };
export const sampleFollowers = { 'w-ines': 5210, 'w-tobias': 6840, 'w-maud': 5975 };
// Twelve weeks, oldest first, as a share of the final figure.
export const sampleGrowth = [0.71, 0.73, 0.76, 0.77, 0.81, 0.83, 0.86, 0.88, 0.92, 0.94, 0.97, 1];
export const sampleReadsShape = [0.05, 0.06, 0.055, 0.07, 0.065, 0.08, 0.075, 0.09, 0.085, 0.1, 0.12, 0.15];

const c = (id, articleId, authorName, at, body, parentId = null, likes = 0) => ({ id, articleId, authorId: null, authorName, createdAt: at, body, parentId, likes, isSample: true });
export const comments = [
  c('c1', 'a-telephone', 'Reader in Lugo', '2026-12-27T09:12:00Z', 'Ours was on the wall in the kitchen and the cord reached exactly as far as the pantry door. Every private conversation of my adolescence smells of onions.', null, 41),
  c('c2', 'a-telephone', 'P. Okafor', '2026-12-27T11:40:00Z', 'I tried the exercise with the pencil. Three numbers. One was a pizza place that closed in 1998.', null, 28),
  c('c3', 'a-telephone', 'Reader in Lugo', '2026-12-27T12:02:00Z', 'At least you would not starve.', 'c2', 19),
  c('c4', 'a-telephone', 'Hanne D.', '2026-12-28T08:20:00Z', 'Rang my brother after reading this. He also asked what was wrong.', null, 33),
  c('c5', 'a-door', 'levelgeometry', '2026-12-16T13:05:00Z', 'Level designer here. We once cut every door in a level the week before shipping. Best decision of the project.', null, 57),
  c('c6', 'a-door', 'M. Sorel', '2026-12-16T15:31:00Z', 'What did you put there instead?', 'c5', 8),
  c('c7', 'a-door', 'levelgeometry', '2026-12-16T15:50:00Z', 'Curtains.', 'c6', 64),
  c('c8', 'a-satellites', 'Ruth A.', '2026-12-21T18:44:00Z', 'The bracket detail is the whole of engineering in one sentence.', null, 22),
  c('c9', 'a-deepfield', 'Tomasz W.', '2026-12-10T07:15:00Z', 'I have had a print of this on my wall for years and never knew how close it came to not being taken.', null, 17),
  c('c10', 'a-map', 'Catskills reader', '2026-10-15T16:20:00Z', 'We drove out to look for it once. There is a crossroads, and we stood at it, and I suppose that counts.', null, 46),
  c('c11', 'a-cups', 'J. Whitlock', '2026-12-01T10:10:00Z', 'Counterpoint: I want all eight coffees.', null, 38),
  c('c12', 'a-boat', 'Aoife', '2026-01-10T20:05:00Z', '“Who has the ship?” is going on the workshop wall.', null, 29),
];

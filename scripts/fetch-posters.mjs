// Saves a list of well-loved films and their posters to public/posters.json, the Cold room's horror stills to
// public/stills.json and the Rainy room's sad ones to public/rainy-stills.json. Run it with: npm run posters
// GitHub also runs it before each deploy, with the key from the repository's secrets.
// The key is only used here. The game reads the saved list, so the key never reaches the website.
import { writeFile } from 'node:fs/promises';

const PAGES = 5;                                 // 20 films a page; three hang each day, so 100 films last a month
const SEARCH = { include_adult: 'false', sort_by: 'vote_count.desc', 'vote_average.gte': '7.4' };
// The Cold room's films, by their number in the film's address on themoviedb.org, and the still to hang. Four hang each day.
// Many of TMDB's best-liked pictures are artwork, so each still is named; if TMDB drops one, its best-liked picture hangs instead.
const HORROR = {
  170: '/x085XrfEmU31QeXgMFttmuoGr0Y.jpg',      // 28 Days Later
  176: '/nUxj07TNO7BqWNo4breBreN5QdR.jpg',      // Saw
  348: '/3BNbh8ODH68JRLEc4YveMHuTcH1.jpg',      // Alien
  377: '/paBQuGKsYSgCzgYRyOTivLbFprt.jpg',      // A Nightmare on Elm Street
  539: '/uif5fUshJrXyyDzfpzp1DLw3N0S.jpg',      // Psycho
  565: '/cAk3ujCRfZ8xuh9RdnDsGax5Hse.jpg',      // The Ring
  571: '/chrEy1X4znoTlesC1o12ovrIeiz.jpg',      // The Birds
  609: '/bvkPno6U02lLyvPWCnmibq4eIaN.jpg',      // Poltergeist
  653: '/w1RThavLbQT4dKiU78RhbhUwy9o.jpg',      // Nosferatu
  694: '/mmd1HnuvAzFc4iuVJcnBrhDNEKr.jpg',      // The Shining
  745: '/hMPiomqJRLhX9FNkkqQNYffbWM0.jpg',      // The Sixth Sense
  765: '/j1CqN4ypo3lFJJA5C7mYJzBaXoL.jpg',      // Evil Dead II
  794: '/7KJHrIhbvVgBEhU5jWvD6KiJ1Qp.jpg',      // The Omen
  805: '/3lS8Ev8qaQcwUNbUsPYAYnUN9vg.jpg',      // Rosemary's Baby
  948: '/nC2xGswJAOml7aBTDprujidXbLr.jpg',      // Halloween
  1091: '/r9leYNa8nTRCceZrZhP1DXkgKVb.jpg',     // The Thing
  1933: '/daYET1H8OsWtPflwrL1zktzp78M.jpg',     // The Others
  2667: '/ghPJw3XfhELokIf6V5QL0VpsXtK.jpg',     // The Blair Witch Project
  4232: '/4w6nQYAY0eb7B0VVRDXilXcgAUV.jpg',     // Scream
  4488: '/90f4YD4Je0N0ay6qBR1Zonlkzdz.jpg',     // Friday the 13th
  7340: '/cLbMxcIGmOQBB0GDDr0nhRg8LKV.jpg',     // Carrie
  9003: '/j4irvwRLITgGr6vcP8NIKCUA67y.jpg',     // Hellraiser
  9392: '/bqlSbwnNiakoChzZQra2JhYBA5F.jpg',     // The Descent
  9426: '/3WNwzHkGb6FKmqIc6ZjwYc4LoN7.jpg',     // The Fly
  9529: '/ceKNVcH6X6svL0ORnf0oQFn1L0r.jpg',     // Candyman
  9552: '/xcjJ5khg2yzOa282mza39Lbrm7j.jpg',     // The Exorcist
  10331: '/bhgMBDnjG9tIVE3RNCD9YeNJHq5.jpg',    // Night of the Living Dead
  11906: '/9uXGLBPIJkPqmVwiyh3FI0iAe6n.jpg',    // Suspiria
  13310: '/2l7T1uDcOkivwUq3wDO8gGL5JAi.jpg',    // Let the Right One In
  30497: '/mOS34RM7j1kALkwwpN3aDD9InFr.jpg',    // The Texas Chain Saw Massacre
  49018: '/j2rXWEt60WQbSvTZK4lWjwlN363.jpg',    // Insidious
  138843: '/6HkIkXERJHl2Eab1zLrof8EYsBR.jpg',   // The Conjuring
  242224: '/t18ocAG0cpgC1AP288SseqmXqB5.jpg',   // The Babadook
  270303: '/zXiF4O7iMVVZVxGe3AM6dScyi7z.jpg',   // It Follows
  310131: '/dEY6lCgiODGMDPY3Oo2j09ngPiq.jpg',   // The Witch
  346364: '/rAQcPrEaPzDRVNX7XX5TWyxCGFN.jpg',   // It
  396535: '/brnfCYyz8EMbBrHgmh8sCwBi5i1.jpg',   // Train to Busan
  419430: '/bBQHALHRAaaORlPNXv7fNcRXYdx.jpg',   // Get Out
  447332: '/nIrDm42dy5PaXtUAzUfPmxM4mQm.jpg',   // A Quiet Place
  458723: '/6BDZOPnZwcouwBO1dIEI0QGQeLv.jpg',   // Us
  493922: '/k7zVyMERxS5NDucr0kuzqlu0f4O.jpg',   // Hereditary
  530385: '/m1WuXdoEeINsGhHj6hS4jGYGwkm.jpg'    // Midsommar
};
// The Rainy room's films, in the same way. Five hang each day, so these 40 last eight days before any of them comes back.
const SAD = {
  38: '/8AE7M2lMsyvowfT36porzGtmOtI.jpg',       // Eternal Sunshine of the Spotless Mind
  70: '/jruBJZOJCQAWWhJ20UbxPUpbXXT.jpg',       // Million Dollar Baby
  80: '/vMI8oOEQbhaCQnBFM9mXvJGyEKc.jpg',       // Before Sunset
  108: '/lNSgecOgRYGqRw8RyAl4KbczxDH.jpg',      // Three Colors: Blue
  153: '/rNyd1KsZUUf8K4fk22FJ4MrLabV.jpg',      // Lost in Translation
  423: '/dVr11o9or7AS8AMPfwjSpEU83iU.jpg',      // The Pianist
  424: '/zb6fM1CX41D9rF9hdgclu0peUmy.jpg',      // Schindler's List
  497: '/amZavErrjrdgDwhsIdpWxHNenIx.jpg',      // The Green Mile
  582: '/gkQR0jC4EHDxD5X0n0Vdn5YT9ns.jpg',      // The Lives of Others
  655: '/fWrq3u16gaBJ6nYNWcR3XaOhQPq.jpg',      // Paris, Texas
  843: '/2USUGY484L6sUkjeD1Y0rG8uRC9.jpg',      // In the Mood for Love
  1402: '/y0mCupd7Z2kZJj9qFuabC5RMAep.jpg',     // The Pursuit of Happyness
  1443: '/6b6UpsOXmjO8mJKYsGTG9HW49CN.jpg',     // The Virgin Suicides
  4347: '/prH7Lmo7V9GuMbhCaDCSa6kvZvs.jpg',     // Atonement
  5156: '/cNASYs5so2myDIQO3IZF7xfzeEw.jpg',     // Bicycle Thieves
  11104: '/u76U7t1v5pulSr8XOEZ4W41xN1x.jpg',    // Chungking Express
  11216: '/LQbept4Ix8zlv1BtUhwSpOeImb.jpg',     // Cinema Paradiso
  12477: '/dlC0ed9Ugh3FzydnkBtV5lRXUu4.jpg',    // Grave of the Fireflies
  18148: '/sOgLjjfrI7v25KNtardkqQJXidp.jpg',    // Tokyo Story
  28178: '/y6JA85N8DvoonwqDGWlgkr1jnU.jpg',     // Hachi: A Dog's Tale
  46705: '/fkYbS0sHDNot8NgUh2SQmFGQGFN.jpg',    // Blue Valentine
  49020: '/zaa2noUk2Dm6IgdTWWEe4WpL08o.jpg',    // Submarine
  146233: '/yKsMvfVx8vrvAM6NQSTEX0rBmMK.jpg',   // Prisoners
  152601: '/1YnZchmaGc8dchgRPDpR1KGrixA.jpg',   // Her
  222935: '/AssO7nZGhtDx42A311q6fReqL1x.jpg',   // The Fault in Our Stars
  258480: '/qw8VxM1IrtB3zArAPKboNGWzvaf.jpg',   // Carol
  264644: '/8J26Cw50hW11dBJSKycQayOa2RZ.jpg',   // Room
  313369: '/rVRtRE6HJ5xbdo5jd9aTT8tEVaF.jpg',   // La La Land
  334541: '/fjk4eE8Ypke4YLv5A3ArDH4GzYH.jpg',   // Manchester by the Sea
  372058: '/rjs5IfIv6Psl2YCSHKcluhTQGjJ.jpg',   // Your Name.
  376867: '/A9KPbYTQvWsp51Lgz85ukVkFrKf.jpg',   // Moonlight
  378064: '/q5HZvtyqG8Vz39Ee9uTQbLeEml.jpg',    // A Silent Voice
  398818: '/4Xh2a1WeTp6b8Ksvug0pAMbX3dT.jpg',   // Call Me by Your Name
  492188: '/4PCO7tewIGnE6ySjVf2DbJ3pjqq.jpg',   // Marriage Story
  505192: '/k49RhOmaKfoybjR3vBSaOJrIGmc.jpg',   // Shoplifters
  531428: '/foFq1RZWQIgFuCQ0nyYccywjFyX.jpg',   // Portrait of a Lady on Fire
  581734: '/563sRDK3rZS31TXCdTY4lfcwrNK.jpg',   // Nomadland
  600354: '/zfGmMLe7oqUTGfSzQqFkDzVBHl9.jpg',   // The Father
  666277: '/mD4VxsG7vwBGN2SmuS0tHDEHrwA.jpg',   // Past Lives
  965150: '/hhICjHximfBciqxX09d91GgghV8.jpg'    // Aftersun
};
const ROOT = new URL('../', import.meta.url);

try { process.loadEnvFile(new URL('.env.local', ROOT)); } catch { /* the key may already be in the environment */ }
const key = process.env.TMDB_API_KEY?.trim();
if (!key) {
  console.error('No TMDB key found. Put this line in a file called .env.local in the project folder:\nTMDB_API_KEY=your key');
  process.exit(1);
}

const wait = ms => new Promise(done => setTimeout(done, ms));
async function ask(path, params = {}) {
  const url = new URL('https://api.themoviedb.org/3/' + path), headers = { accept: 'application/json' };
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`;    // the long "read access token"
  else url.searchParams.set('api_key', key);                             // the short "API key"
  let res;
  for (let tries = 0; !res && tries < 8; tries++) res = await fetch(url, { headers, signal: AbortSignal.timeout(8000) }).catch(() => wait(1000));   // some providers let only a few requests through
  if (!res) throw new Error('Could not reach TMDB. Some internet providers block it: try another network, or let GitHub fetch the list when the site deploys.');
  if (!res.ok) throw new Error(res.status === 401 ? 'TMDB did not accept the key. Check it in .env.local.' : `TMDB answered with error ${res.status}. Try again later.`);
  return res.json();
}
const page = async n => (await ask('discover/movie', { ...SEARCH, page: n })).results;

// TMDB calls stills "backdrops". Only the ones with no writing on them are asked for.
async function still([id, wanted]) {
  const film = await ask(`movie/${id}`, { append_to_response: 'images', include_image_language: 'null' });
  const all = film.images.backdrops.map(b => b.file_path), path = all.includes(wanted) ? wanted : all[0] || film.backdrop_path;
  if (!path) throw new Error(`TMDB has no still for ${film.title}, so the old stills were kept.`);
  return { title: film.title, year: film.release_date?.slice(0, 4) || '', still: path };
}
const save = (file, list) => writeFile(new URL(file, ROOT), JSON.stringify(list, null, 1) + '\n');
// Each list is saved on its own, so one failing does not lose the other
async function run(job) { try { console.log(await job()); } catch (error) { console.error(error.message); process.exitCode = 1; } }

await run(async () => {
  const found = (await Promise.all(Array.from({ length: PAGES }, (_, i) => page(i + 1)))).flat();
  const films = [...new Map(found.filter(f => f.poster_path).map(f => [f.id, { title: f.title, year: f.release_date?.slice(0, 4) || '', poster: f.poster_path }])).values()];
  if (films.length < 3) throw new Error('TMDB sent back too few films, so the old list was kept.');
  await save('public/posters.json', films);
  return `Saved ${films.length} films to public/posters.json.`;
});
for (const [chosen, file] of [[HORROR, 'public/stills.json'], [SAD, 'public/rainy-stills.json']]) await run(async () => {
  const films = Object.entries(chosen), stills = [];
  while (films.length) stills.push(...await Promise.all(films.splice(0, 10).map(still)));   // a few at a time, to be polite
  await save(file, stills);
  return `Saved ${stills.length} stills to ${file}.`;
});

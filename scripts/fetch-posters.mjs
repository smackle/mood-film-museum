// Saves a list of well-loved films and their posters to public/posters.json. Run it with: npm run posters
// GitHub also runs it before each deploy, with the key from the repository's secrets.
// The key is only used here. The game reads the saved list, so the key never reaches the website.
import { writeFile } from 'node:fs/promises';

const PAGES = 5;                                 // 20 films a page; three hang each day, so 100 films last a month
const SEARCH = { include_adult: 'false', sort_by: 'vote_count.desc', 'vote_average.gte': '7.4' };
const ROOT = new URL('../', import.meta.url);

try { process.loadEnvFile(new URL('.env.local', ROOT)); } catch { /* the key may already be in the environment */ }
const key = process.env.TMDB_API_KEY?.trim();
if (!key) {
  console.error('No TMDB key found. Put this line in a file called .env.local in the project folder:\nTMDB_API_KEY=your key');
  process.exit(1);
}

async function page(n) {
  const url = new URL('https://api.themoviedb.org/3/discover/movie'), headers = { accept: 'application/json' };
  for (const [k, v] of Object.entries({ ...SEARCH, page: n })) url.searchParams.set(k, v);
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`;    // the long "read access token"
  else url.searchParams.set('api_key', key);                             // the short "API key"
  const res = await fetch(url, { headers }).catch(() => { throw new Error('Could not reach TMDB. Some internet providers block it: try another network, or let GitHub fetch the list when the site deploys.'); });
  if (!res.ok) throw new Error(res.status === 401 ? 'TMDB did not accept the key. Check it in .env.local.' : `TMDB answered with error ${res.status}. Try again later.`);
  return (await res.json()).results;
}

try {
  const found = (await Promise.all(Array.from({ length: PAGES }, (_, i) => page(i + 1)))).flat();
  const films = [...new Map(found.filter(f => f.poster_path).map(f => [f.id, { title: f.title, year: f.release_date?.slice(0, 4) || '', poster: f.poster_path }])).values()];
  if (films.length < 3) throw new Error('TMDB sent back too few films, so the old list was kept.');
  await writeFile(new URL('public/posters.json', ROOT), JSON.stringify(films, null, 1) + '\n');
  console.log(`Saved ${films.length} films to public/posters.json.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

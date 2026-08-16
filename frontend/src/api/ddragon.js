const DDRAGON = 'https://ddragon.leagueoflegends.com';
const LOCALE = 'fr_FR';

/**
 * Champion names and artwork come straight from Riot's Data Dragon CDN, so the
 * roster stays current without us having to seed anything in Postgres. Our own
 * database only stores which champion ids a user has ticked.
 */
export async function fetchChampions() {
  const versions = await getJson(`${DDRAGON}/api/versions.json`);
  const version = versions[0];

  const payload = await getJson(`${DDRAGON}/cdn/${version}/data/${LOCALE}/champion.json`);
  const champions = Object.values(payload.data)
    .map((champion) => ({
      id: champion.id,
      name: champion.name,
      title: champion.title,
      tags: champion.tags ?? [],
      imageUrl: `${DDRAGON}/cdn/${version}/img/champion/${champion.image.full}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));

  return { version, champions };
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Data Dragon a répondu ${response.status}`);
  }
  return response.json();
}

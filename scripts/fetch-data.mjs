// Fetches the contribution calendar and pinned repositories with the GitHub CLI (uses GH_TOKEN in Actions).
import { execFileSync } from 'child_process';
import fs from 'fs';
const LOGIN = process.env.PROFILE_LOGIN || 'HitarthNijhara';
const query = `query($login:String!){user(login:$login){
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}
  pinnedItems(first:6,types:REPOSITORY){nodes{... on Repository{name nameWithOwner description url homepageUrl stargazerCount primaryLanguage{name}}}}}}`;
const out = JSON.parse(execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`, '-F', `login=${LOGIN}`], { encoding: 'utf8' }));
if (out.errors) { console.error(JSON.stringify(out.errors)); process.exit(1); }
const u = out.data.user;
fs.mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../data/contributions.json', import.meta.url), JSON.stringify(u.contributionsCollection.contributionCalendar));
fs.writeFileSync(new URL('../data/pinned.json', import.meta.url), JSON.stringify(u.pinnedItems.nodes));
console.log(`contributions: ${u.contributionsCollection.contributionCalendar.totalContributions}, pinned repos: ${u.pinnedItems.nodes.length}`);

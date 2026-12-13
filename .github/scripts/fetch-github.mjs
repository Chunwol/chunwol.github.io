// GitHub 기여 데이터를 가져와 저장한다.
//   node scripts/fetch-github.mjs            -> src/data/github.json 과 public/github.json
//   node scripts/fetch-github.mjs <출력 경로>  -> 지정한 파일 하나 (GitHub Actions 자동 갱신용)
// 토큰은 GITHUB_TOKEN 환경 변수나 `gh auth token`에서 읽고, 결과 파일에는 넣지 않는다.
// 저장소 이름과 커밋 내용은 저장하지 않고 날짜별 숫자와 공개 저장소의 언어 비율만 저장한다.
// 비공개 기여는 프로필 설정(Include private contributions)을 켜 두면 개수로만 합산된다.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputs = process.argv[2] ? [resolve(process.argv[2])] : [resolve(root, 'src/data/github.json'), resolve(root, 'public/github.json')];
const login = process.env.GITHUB_LOGIN || 'Chunwol';

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  } catch {
    throw new Error('GITHUB_TOKEN이 없고 gh auth token도 실패했습니다.');
  }
}

const query = `
query($login: String!) {
  viewer: user(login: $login) {
    login
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      totalCount
      nodes {
        languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-build' },
  body: JSON.stringify({ query, variables: { login } }),
});
if (!response.ok) throw new Error(`GitHub API ${response.status}`);
const json = await response.json();
if (json.errors) throw new Error(JSON.stringify(json.errors).slice(0, 300));

const viewer = json.data.viewer;
const c = viewer.contributionsCollection;
const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const days = c.contributionCalendar.weeks.flatMap((w) =>
  w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: levels[d.contributionLevel] ?? 0 })),
);

const bytes = new Map();
for (const repo of viewer.repositories.nodes) {
  for (const edge of repo.languages.edges) {
    const prev = bytes.get(edge.node.name) ?? { size: 0, color: edge.node.color };
    prev.size += edge.size;
    bytes.set(edge.node.name, prev);
  }
}
const totalBytes = [...bytes.values()].reduce((s, v) => s + v.size, 0) || 1;
const languages = [...bytes.entries()]
  .sort((a, b) => b[1].size - a[1].size)
  .slice(0, 6)
  .map(([name, v]) => ({ name, color: v.color ?? '#8b949e', share: Math.round((v.size / totalBytes) * 1000) / 10 }));

const data = {
  login: viewer.login,
  fetchedAt: new Date().toISOString(),
  from: days[0]?.date,
  to: days.at(-1)?.date,
  total: c.contributionCalendar.totalContributions,
  commits: c.totalCommitContributions,
  pullRequests: c.totalPullRequestContributions,
  reviews: c.totalPullRequestReviewContributions,
  issues: c.totalIssueContributions,
  privateIncluded: c.restrictedContributionsCount > 0,
  privateContributions: c.restrictedContributionsCount,
  publicRepos: viewer.repositories.totalCount,
  days,
  languages,
};

// fetchedAt만 다르면 쓰지 않는다. (자동 갱신이 매일 같은 내용을 커밋하지 않도록)
const strip = (obj) => JSON.stringify({ ...obj, fetchedAt: undefined });
for (const out of outputs) {
  if (existsSync(out)) {
    try {
      if (strip(JSON.parse(readFileSync(out, 'utf8'))) === strip(data)) continue;
    } catch {
      // 깨진 파일이면 새로 쓴다.
    }
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(data) + '\n');
}
console.log(
  `GitHub ${data.login}: 기여 ${data.total}건(커밋 ${data.commits}, PR ${data.pullRequests}), 일수 ${days.length}, 비공개 포함 ${data.privateIncluded}, 언어 ${languages.map((l) => l.name).join('/')}`,
);

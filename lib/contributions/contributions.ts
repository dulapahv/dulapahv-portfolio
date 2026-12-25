export type ContributionStatus = "MERGED" | "OPEN" | "CLOSED" | "DRAFT";

export interface Contribution {
  date: Date;
  number: number;
  repository: string;
  status: ContributionStatus;
  title: string;
  type: "PR" | "ISSUE";
  url: string;
}

export const contributionsData: Contribution[] = [
  {
    title: "fix(docs): add missing warn type to Callout example",
    repository: "fuma-nama/fumadocs",
    number: 2987,
    url: "https://github.com/fuma-nama/fumadocs/pull/2987",
    date: new Date("2026-02-10"),
    status: "MERGED",
    type: "PR",
  },
  {
    title:
      "fix: include width param in Cloudflare image loader to resolve Next.js warnings",
    repository: "opennextjs/docs",
    number: 190,
    url: "https://github.com/opennextjs/docs/pull/190",
    date: new Date("2025-11-08"),
    status: "MERGED",
    type: "PR",
  },
  {
    title:
      "fix: include width param in Next.js Cloudflare Image loader examples to resolve warnings",
    repository: "cloudflare/cloudflare-docs",
    number: 26_391,
    url: "https://github.com/cloudflare/cloudflare-docs/pull/26391",
    date: new Date("2025-11-08"),
    status: "MERGED",
    type: "PR",
  },
  {
    title: "refactor(components): use canonical Tailwind class syntax",
    repository: "shadcn-ui/ui",
    number: 8742,
    url: "https://github.com/shadcn/ui/pull/8742",
    date: new Date("2025-11-08"),
    status: "OPEN",
    type: "PR",
  },
  {
    title: "feat(th.json): add Thai language support",
    repository: "anders94/blockchain-demo",
    number: 142,
    url: "https://github.com/anders94/blockchain-demo/pull/142",
    date: new Date("2025-09-28"),
    status: "MERGED",
    type: "PR",
  },
];

export function getContributionsByYear(): Record<number, Contribution[]> {
  return contributionsData
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .reduce<Record<number, Contribution[]>>((acc, contribution) => {
      const year = contribution.date.getFullYear();
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(contribution);
      return acc;
    }, {});
}

export function getContributionStats() {
  return {
    total: contributionsData.length,
    merged: contributionsData.filter((c) => c.status === "MERGED").length,
    open: contributionsData.filter((c) => c.status === "OPEN").length,
    closed: contributionsData.filter((c) => c.status === "CLOSED").length,
  };
}

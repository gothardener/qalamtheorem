import type { MetadataRoute } from 'next';
import { papers, S, slug } from '../lib/data';

const siteUrl = 'https://qalamtheorem.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ['/', '/papers/', '/categories/', '/collections/', '/about/', '/submit/'];
  const categoryPaths = Object.keys(S.categories).map((name) => `/category/${slug(name)}/`);
  const collectionPaths = S.collections.map((collection) => `/collection/${collection.slug}/`);
  const paperEntries = papers.map((paper) => ({
    url: `${siteUrl}/papers/${paper.id}/`,
    lastModified: new Date(paper.upd),
  }));

  return [
    ...[...staticPaths, ...categoryPaths, ...collectionPaths].map((path) => ({
      url: `${siteUrl}${path}`,
      lastModified: new Date(),
    })),
    ...paperEntries,
  ];
}

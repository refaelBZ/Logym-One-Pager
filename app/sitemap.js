import { getAllAuthors, getPublishedPosts } from '@/lib/blog';
import { LEGAL_UPDATED } from '@/lib/legal';
import { BLOG_UPDATED, MARKETING_UPDATED, SITE_URL } from '@/lib/site';
import { TOOLS, TOOLS_UPDATED } from '@/lib/tools/catalog';

const LEGAL_PATHS = [
  '/terms',
  '/privacy',
  '/cookies',
  '/health',
  '/accessibility',
  '/contact',
  '/image-license',
];

export default function sitemap() {
  const posts = getPublishedPosts();
  const blogUpdated = posts[0]?.dateModified ?? BLOG_UPDATED;

  return [
    { url: `${SITE_URL}/`, lastModified: MARKETING_UPDATED },
    { url: `${SITE_URL}/blog`, lastModified: blogUpdated },
    { url: `${SITE_URL}/tools`, lastModified: TOOLS_UPDATED },
    // /casestudy is intentionally noindex — keep it out of the sitemap.
    ...TOOLS.map((tool) => ({
      url: `${SITE_URL}/tools/${tool.slug}`,
      lastModified: TOOLS_UPDATED,
    })),
    ...LEGAL_PATHS.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: LEGAL_UPDATED,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.dateModified,
    })),
    ...getAllAuthors().map((author) => {
      const authored = posts.filter((post) => post.author === author.slug);
      return {
        url: `${SITE_URL}/authors/${author.slug}`,
        lastModified: authored[0]?.dateModified ?? blogUpdated,
      };
    }),
  ];
}

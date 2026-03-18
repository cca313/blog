import { type CollectionEntry, getCollection } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export const isDraftVisible = (draft: boolean | undefined): boolean =>
  import.meta.env.SHOW_DRAFTS === 'true' || !draft;

export const normalizeTagToCamelCase = (tag: string): string => {
  const rawTag = tag.trim();
  if (!rawTag) return rawTag;

  const hasChinese = /[\u4e00-\u9fff]/.test(rawTag);
  if (hasChinese) return rawTag;

  const hasSeparator = /[\s_-]/.test(rawTag);
  if (!hasSeparator) {
    if (rawTag === rawTag.toUpperCase()) {
      return rawTag.toLowerCase();
    }
    return rawTag[0].toLowerCase() + rawTag.slice(1);
  }

  const words = rawTag
    .replace(/[_-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());

  if (words.length === 0) return rawTag;

  return (
    words[0] +
    words
      .slice(1)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join('')
  );
};

const sortByPublishDateDesc = (a: BlogPost, b: BlogPost) =>
  b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

export const getSortedPosts = async (): Promise<BlogPost[]> => {
  const posts = await getCollection('blog');
  return posts.sort(sortByPublishDateDesc);
};

export const getPublishedPosts = async (): Promise<BlogPost[]> => {
  const posts = await getSortedPosts();
  return posts.filter((post) => isDraftVisible(post.data.draft));
};

export const getPostBySlug = async (
  slug: string,
): Promise<BlogPost | undefined> => {
  const posts = await getPublishedPosts();
  return posts.find((post) => post.id === slug);
};

export const getAllNormalizedTags = async (): Promise<string[]> => {
  const posts = await getPublishedPosts();
  const tags = new Set<string>();

  for (const post of posts) {
    for (const tag of post.data.tags ?? []) {
      tags.add(normalizeTagToCamelCase(tag));
    }
  }

  return Array.from(tags).sort((a, b) => a.localeCompare(b));
};

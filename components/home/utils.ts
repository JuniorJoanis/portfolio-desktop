import { SOCIALS } from '@/constants';
import { BLOG_POSTS } from '@/blogData';

// Helper to get social URL by platform
export const getSocialUrl = (platform: string): string => {
  const social = SOCIALS.find(s => s.platform.toLowerCase().includes(platform.toLowerCase()));
  return social?.url || '';
};

const normalizeTag = (tag: string): string => tag.trim().toLowerCase();

export const getRelatedBlogPost = (tags: string[]) => {
  const normalizedTags = tags.map(normalizeTag);
  return BLOG_POSTS.find((post) =>
    post.tags.some((tag) => normalizedTags.includes(normalizeTag(tag)))
  );
};

// Smooth scroll to section
export function scrollToSection(href: string) {
  const el = document.querySelector(href);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

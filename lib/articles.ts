import type { ComponentType } from 'react';
import WhatIsPelvicFloor from '@/content/education/what-is-pelvic-floor.mdx';
import WhyDoesThisHappen from '@/content/education/why-does-this-happen.mdx';
import TipsForParents from '@/content/education/tips-for-parents.mdx';

export interface ArticleMeta {
  slug: string;
  title: { kids: string; teens: string };
  description: { kids: string; teens: string };
  icon: string;
  readTime: string;
  component: ComponentType;
}

export const ARTICLES: ArticleMeta[] = [
  {
    slug: 'what-is-pelvic-floor',
    title: {
      kids: 'What is the Pelvic Floor?',
      teens: 'Understanding Your Pelvic Floor',
    },
    description: {
      kids: 'Learn about the important muscles that help your body work!',
      teens: 'An overview of pelvic floor anatomy and function.',
    },
    icon: '🧠',
    readTime: '3 min',
    component: WhatIsPelvicFloor,
  },
  {
    slug: 'why-does-this-happen',
    title: {
      kids: 'Why Does This Happen to Me?',
      teens: 'Why This Happens',
    },
    description: {
      kids: "It's not your fault! Lots of kids deal with these things. Let's learn why.",
      teens: 'Understanding the causes of incontinence, enuresis, and constipation.',
    },
    icon: '❓',
    readTime: '4 min',
    component: WhyDoesThisHappen,
  },
  {
    slug: 'tips-for-parents',
    title: {
      kids: 'Tips for Parents',
      teens: 'Tips for Parents',
    },
    description: {
      kids: 'Helpful tips for the grown-ups who help you!',
      teens: 'Guidance for parents supporting their teen through therapy.',
    },
    icon: '👨‍👩‍👧',
    readTime: '5 min',
    component: TipsForParents,
  },
];

export function getArticleBySlug(slug: string): ArticleMeta | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

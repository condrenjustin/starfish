'use client';

import { use } from 'react';
import { notFound } from 'next/navigation';
import { getArticleBySlug } from '@/lib/articles';
import ArticleRenderer from '@/components/learn/ArticleRenderer';

export default function LearnArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return <ArticleRenderer article={article} />;
}

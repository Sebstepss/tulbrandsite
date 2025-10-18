'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CalendarIcon, ClockIcon, ArrowRightIcon, NewspaperIcon } from '@heroicons/react/24/outline';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  image?: string;
  author: string;
  category: string;
  publishedAt: string;
  readingTime?: number;
  featured: boolean;
}

export default function NewsWidget() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestPosts();
  }, []);

  const fetchLatestPosts = async () => {
    try {
      const response = await fetch('/api/blog?limit=4');
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts);
      }
    } catch (error) {
      console.error('Error fetching latest posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-electric-blue"></div>
          </div>
        </div>
      </section>
    );
  }

  if (posts.length === 0) {
    return null;
  }

  const featuredPost = posts.find(post => post.featured) || posts[0];
  const regularPosts = posts.filter(post => post.id !== featuredPost.id).slice(0, 3);

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-electric-blue rounded-full mb-4">
            <NewspaperIcon className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-deep-black mb-4">
            Últimas del Blog
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Mantente al día con las últimas tendencias, novedades y artículos del mundo digital
          </p>
        </div>

        {/* News Grid */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Featured Post */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            {featuredPost.image && (
              <div className="h-64 relative">
                <Image
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  fill
                  className="object-cover"
                />
                {featuredPost.featured && (
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-500 text-white">
                      ⭐ Destacado
                    </span>
                  </div>
                )}
              </div>
            )}
            <div className="p-6">
              <div className="mb-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-electric-blue text-white">
                  {featuredPost.category}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="hover:text-electric-blue transition-colors"
                >
                  {featuredPost.title}
                </Link>
              </h3>
              {featuredPost.excerpt && (
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {featuredPost.excerpt}
                </p>
              )}
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-4">
                  <span className="font-medium">{featuredPost.author}</span>
                  <div className="flex items-center">
                    <CalendarIcon className="w-4 h-4 mr-1" />
                    {formatDate(featuredPost.publishedAt)}
                  </div>
                </div>
                {featuredPost.readingTime && (
                  <div className="flex items-center">
                    <ClockIcon className="w-4 h-4 mr-1" />
                    {featuredPost.readingTime} min
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Posts */}
          <div className="space-y-4">
            {regularPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex gap-4">
                  {post.image && (
                    <div className="w-20 h-20 flex-shrink-0">
                      <div className="relative w-full h-full rounded-lg overflow-hidden">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="mb-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {post.category}
                      </span>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-electric-blue transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h4>
                    <div className="flex items-center text-sm text-gray-500 space-x-4">
                      <span>{post.author}</span>
                      <div className="flex items-center">
                        <CalendarIcon className="w-3 h-3 mr-1" />
                        {formatDate(post.publishedAt)}
                      </div>
                      {post.readingTime && (
                        <div className="flex items-center">
                          <ClockIcon className="w-3 h-3 mr-1" />
                          {post.readingTime} min
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <Link
            href="/blog"
            className="inline-flex items-center px-6 py-3 bg-electric-blue text-white rounded-xl hover:bg-blue-600 transition-colors font-medium"
          >
            Ver Todo el Blog
            <ArrowRightIcon className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </div>
    </section>
  );
}
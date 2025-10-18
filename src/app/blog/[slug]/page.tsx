'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Head from 'next/head';
import { CalendarIcon, ClockIcon, TagIcon, UserIcon, EyeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  image?: string;
  author: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readingTime?: number;
  views: number;

  // SEO Metadata
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  image?: string;
  author: string;
  category: string;
  publishedAt: string;
  readingTime?: number;
}

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchPost();
    }
  }, [slug]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/blog/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setPost(data.post);
        setRelatedPosts(data.relatedPosts || []);
      } else if (response.status === 404) {
        notFound();
      }
    } catch (error) {
      console.error('Error fetching post:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) {
    notFound();
  }

  // Preparar metadata para SEO
  const pageTitle = post.metaTitle || post.title;
  const pageDescription = post.metaDescription || post.excerpt || '';
  const pageImage = post.ogImage || post.image || '';
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/blog/${post.slug}`;

  return (
    <>
      <Head>
        {/* Basic Meta Tags */}
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        {post.metaKeywords && post.metaKeywords.length > 0 && (
          <meta name="keywords" content={post.metaKeywords.join(', ')} />
        )}
        {post.canonicalUrl && <link rel="canonical" href={post.canonicalUrl} />}

        {/* Open Graph Tags */}
        <meta property="og:title" content={post.ogTitle || pageTitle} />
        <meta property="og:description" content={post.ogDescription || pageDescription} />
        <meta property="og:image" content={pageImage} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="article" />
        <meta property="article:author" content={post.author} />
        <meta property="article:published_time" content={post.publishedAt} />
        <meta property="article:section" content={post.category} />
        {post.tags.map((tag, index) => (
          <meta key={index} property="article:tag" content={tag} />
        ))}

        {/* Twitter Card Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.twitterTitle || pageTitle} />
        <meta name="twitter:description" content={post.twitterDescription || pageDescription} />
        <meta name="twitter:image" content={post.twitterImage || pageImage} />

        {/* Additional Meta Tags */}
        <meta name="author" content={post.author} />
        <meta name="robots" content="index, follow" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Header />

        {/* Navigation */}
        <div className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href="/blog"
              className="inline-flex items-center text-electric-blue hover:text-blue-600 transition-colors"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Volver al Blog
            </Link>
          </div>
        </div>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <header className="mb-8">
            <div className="mb-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                <TagIcon className="w-4 h-4 mr-1" />
                {post.category}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-6">{post.title}</h1>

            <div className="flex items-center space-x-6 text-gray-600 mb-6">
              <div className="flex items-center">
                <UserIcon className="w-5 h-5 mr-2" />
                <span className="font-medium">{post.author}</span>
              </div>
              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 mr-2" />
                <span>{formatDate(post.publishedAt)}</span>
              </div>
              {post.readingTime && (
                <div className="flex items-center">
                  <ClockIcon className="w-5 h-5 mr-2" />
                  <span>{post.readingTime} min de lectura</span>
                </div>
              )}
              <div className="flex items-center">
                <EyeIcon className="w-5 h-5 mr-2" />
                <span>{post.views} visualizaciones</span>
              </div>
            </div>

            {post.image && (
              <div className="mb-8">
                <div className="relative h-96 rounded-xl overflow-hidden">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            )}
          </header>

          {/* Content */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
            <div
              className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-a:text-electric-blue prose-a:no-underline hover:prose-a:underline blog-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          {/* Blog Content Styles */}
          <style jsx>{`
            .blog-content :global(.highlight) {
              background-color: #fef3c7;
              padding: 0.125rem 0.25rem;
              border-radius: 0.25rem;
              font-weight: 600;
            }

            .blog-content :global(.cta-section) {
              background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
              color: white;
              padding: 1.5rem;
              border-radius: 0.75rem;
              margin: 2rem 0;
              text-align: center;
            }

            .blog-content :global(.cta-section h3) {
              margin: 0 0 1rem 0;
              font-size: 1.25rem;
              font-weight: 700;
              color: white;
            }

            .blog-content :global(.cta-section p) {
              margin: 0 0 1rem 0;
              opacity: 0.9;
              color: white;
            }

            .blog-content :global(.cta-section a) {
              background: white;
              color: #1d4ed8;
              padding: 0.75rem 1.5rem;
              border-radius: 0.5rem;
              font-weight: 600;
              display: inline-block;
              text-decoration: none;
              transition: all 0.2s;
            }

            .blog-content :global(.cta-section a:hover) {
              background: #f8fafc;
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            }

            .blog-content :global(.info-box) {
              background: #eff6ff;
              border: 1px solid #bfdbfe;
              border-left: 4px solid #3b82f6;
              padding: 1rem;
              border-radius: 0.5rem;
              margin: 1.5rem 0;
            }

            .blog-content :global(.tip-box) {
              background: #f0f9ff;
              border: 1px solid #7dd3fc;
              border-left: 4px solid #0ea5e9;
              padding: 1rem;
              border-radius: 0.5rem;
              margin: 1.5rem 0;
            }

            .blog-content :global(.warning-box) {
              background: #fefce8;
              border: 1px solid #fde047;
              border-left: 4px solid #eab308;
              padding: 1rem;
              border-radius: 0.5rem;
              margin: 1.5rem 0;
            }

            .blog-content :global(h2) {
              font-size: 1.5rem;
              font-weight: 700;
              margin: 2rem 0 1rem 0;
              color: #111827;
            }

            .blog-content :global(h3) {
              font-size: 1.25rem;
              font-weight: 600;
              margin: 1.5rem 0 0.75rem 0;
              color: #374151;
            }

            .blog-content :global(p) {
              margin: 1rem 0;
              line-height: 1.75;
            }

            .blog-content :global(ul),
            .blog-content :global(ol) {
              margin: 1rem 0;
              padding-left: 1.5rem;
            }

            .blog-content :global(li) {
              margin: 0.5rem 0;
            }

            .blog-content :global(blockquote) {
              border-left: 4px solid #3b82f6;
              padding-left: 1rem;
              margin: 1.5rem 0;
              font-style: italic;
              background: #f8fafc;
              padding: 1rem;
              border-radius: 0.25rem;
            }
          `}</style>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mb-12">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Etiquetas</h3>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-800"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="bg-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                Artículos Relacionados
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {relatedPosts.map((relatedPost) => (
                  <article
                    key={relatedPost.id}
                    className="bg-gray-50 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {relatedPost.image && (
                      <div className="h-48 relative">
                        <Image
                          src={relatedPost.image}
                          alt={relatedPost.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="mb-3">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {relatedPost.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        <Link
                          href={`/blog/${relatedPost.slug}`}
                          className="hover:text-electric-blue transition-colors"
                        >
                          {relatedPost.title}
                        </Link>
                      </h3>
                      {relatedPost.excerpt && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                          {relatedPost.excerpt}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{relatedPost.author}</span>
                        <span>{formatDate(relatedPost.publishedAt)}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <Footer />
      </div>
    </>
  );
}
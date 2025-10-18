'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '../../../../contexts/ToastContext';
import ModernBlogForm from '../../../../components/admin/ModernBlogForm';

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
  published: boolean;
  featured: boolean;
  publishedAt?: string;

  // SEO fields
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
  readingTime?: number;
}

export default function EditBlogPost() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;
  const { success, error: showError } = useToast();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    if (postId) {
      fetchPost();
    }
  }, [postId]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/admin/blog/${postId}`);
      if (response.ok) {
        const data = await response.json();
        const post = data.post;
        setPost(post);

        // Prepare initial data for ModernBlogForm
        const formData = {
          title: post.title || '',
          slug: post.slug || '',
          excerpt: post.excerpt || '',
          content: post.content || '',
          image: post.image || '',
          author: post.author || '',
          category: post.category || '',
          tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
          published: post.published || false,
          featured: post.featured || false,
          publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString().slice(0, 16) : '',

          // SEO fields
          metaTitle: post.metaTitle || '',
          metaDescription: post.metaDescription || '',
          metaKeywords: Array.isArray(post.metaKeywords) ? post.metaKeywords.join(', ') : '',
          canonicalUrl: post.canonicalUrl || '',
          ogTitle: post.ogTitle || '',
          ogDescription: post.ogDescription || '',
          ogImage: post.ogImage || '',
          twitterTitle: post.twitterTitle || '',
          twitterDescription: post.twitterDescription || '',
          twitterImage: post.twitterImage || '',
          readingTime: post.readingTime ? post.readingTime.toString() : ''
        };

        setInitialData(formData);
      } else {
        showError('Error al cargar', 'No se pudo cargar el post');
        router.push('/admin/blog');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
      router.push('/admin/blog');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (formData: any) => {
    setLoading(true);

    try {
      const tagsArray = formData.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag);
      const keywordsArray = formData.metaKeywords.split(',').map((keyword: string) => keyword.trim()).filter((keyword: string) => keyword);

      const payload = {
        ...formData,
        tags: tagsArray,
        metaKeywords: keywordsArray,
        readingTime: formData.readingTime ? parseInt(formData.readingTime) : null,
        publishedAt: formData.published && formData.publishedAt ? formData.publishedAt : null
      };

      const response = await fetch(`/api/admin/blog/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        success('Post actualizado', 'El post ha sido actualizado exitosamente');
        router.push('/admin/blog');
      } else {
        const data = await response.json();
        showError('Error al actualizar', data.error || 'No se pudo actualizar el post');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Post no encontrado</h3>
        <Link href="/admin/blog" className="text-electric-blue hover:text-blue-600">
          Volver al blog
        </Link>
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
      </div>
    );
  }

  return (
    <ModernBlogForm
      initialData={initialData}
      onSubmit={handleSubmit}
      loading={loading}
      isEdit={true}
      editSlug={post.slug}
    />
  );
}
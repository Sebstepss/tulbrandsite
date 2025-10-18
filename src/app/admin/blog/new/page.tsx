'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '../../../../contexts/ToastContext';
import ModernBlogForm from '../../../../components/admin/ModernBlogForm';

export default function NewBlogPost() {
  const router = useRouter();
  const { success, error: showError } = useToast();
  const [loading, setLoading] = useState(false);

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

      const response = await fetch('/api/admin/blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        success('Post creado', 'El post ha sido creado exitosamente');
        router.push('/admin/blog');
      } else {
        const data = await response.json();
        showError('Error al crear', data.error || 'No se pudo crear el post');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModernBlogForm
      onSubmit={handleSubmit}
      loading={loading}
      isEdit={false}
    />
  );
}
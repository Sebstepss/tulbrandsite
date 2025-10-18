# 📚 Guía de Componentes de Media con Pexels

## 🎯 Componentes Disponibles

### 1. **MediaSelector** - Recomendado ⭐
El componente más moderno y fácil de usar.

```tsx
import MediaSelector from './MediaSelector';

<MediaSelector
  onSelect={(imageUrl, fileName) => setImage(imageUrl)}
  currentImage={formData.image}
  placeholder="Seleccionar imagen destacada"
  allowedTypes={['.jpg', '.jpeg', '.png', '.webp']}
  initialPexelsQuery={formData.title}
  showPexels={true}
  size="md" // 'sm' | 'md' | 'lg'
/>
```

**✅ Ventajas:**
- UI/UX moderna con dropdown
- Integración automática de Pexels
- Zero configuración de estados
- Responsive y accesible

### 2. **MediaManager** - Completo 🚀
Modal completo con todas las funcionalidades.

```tsx
import MediaManager from './MediaManager';

const [showMediaManager, setShowMediaManager] = useState(false);

<MediaManager
  isOpen={showMediaManager}
  onClose={() => setShowMediaManager(false)}
  onSelect={(imageUrl, fileName) => setImage(imageUrl)}
  title="Gestor de Medios"
  allowedTypes={['.jpg', '.jpeg', '.png', '.webp']}
  showPexels={true}
  initialPexelsQuery="technology"
/>
```

**✅ Ventajas:**
- Modal completo con pestañas
- Vista previa de acciones
- Estado de configuración visible
- Máxima funcionalidad

### 3. **MediaPicker** - Tradicional 📁
El componente original, ahora con soporte para Pexels.

```tsx
import MediaPicker from './MediaPicker';

<MediaPicker
  isOpen={showPicker}
  onClose={() => setShowPicker(false)}
  onSelect={(imageUrl, fileName) => setImage(imageUrl)}
  title="Seleccionar Archivo"
  allowedTypes={['.jpg', '.jpeg', '.png', '.webp']}
  embedded={false} // true para usar sin modal
/>
```

**✅ Ventajas:**
- Compatibilidad con código existente
- Modo embedded disponible
- Integración con Pexels añadida

### 4. **PexelsImageSelector** - Especializado 🌍
Solo para búsqueda de Pexels.

```tsx
import PexelsImageSelector from './PexelsImageSelector';

<PexelsImageSelector
  isOpen={showPexels}
  onClose={() => setShowPexels(false)}
  onSelect={(imageUrl, photographer, photographerUrl) => setImage(imageUrl)}
  initialQuery="web design"
  enableDownload={true} // Descarga automática si está configurado
/>
```

## 🔧 Configuración Requerida

### 1. **Configuración de AI Settings**
```typescript
// En tu página de configuración
const aiSettings = {
  pexelsApiKey: "TU_PEXELS_API_KEY",
  downloadPexelsImages: true, // Cachear imágenes localmente
  autoSelectImages: true // Para generador AI
};
```

### 2. **API Routes Necesarias**
- ✅ `/api/admin/settings/ai` - Configuración
- ✅ `/api/admin/pexels/search` - Búsqueda
- ✅ `/api/admin/pexels/download` - Cache local
- ✅ `/api/admin/media` - Archivos locales

## 📊 Comparación de Uso

| Caso de Uso | Componente Recomendado | Razón |
|-------------|------------------------|-------|
| Formulario de blog | **MediaSelector** | Simple, todo integrado |
| Admin avanzado | **MediaManager** | Máxima funcionalidad |
| Código existente | **MediaPicker** | Compatibilidad |
| Solo Pexels | **PexelsImageSelector** | Especializado |

## 🎨 Ejemplos de Implementación

### ✅ Simple - Un solo input de imagen
```tsx
function BlogForm() {
  const [image, setImage] = useState('');

  return (
    <MediaSelector
      onSelect={(url) => setImage(url)}
      currentImage={image}
      placeholder="Imagen del artículo"
    />
  );
}
```

### 🚀 Avanzado - Múltiples imágenes
```tsx
function ProductForm() {
  const [featuredImage, setFeaturedImage] = useState('');
  const [galleryImages, setGalleryImages] = useState([]);

  return (
    <>
      <MediaSelector
        onSelect={(url) => setFeaturedImage(url)}
        currentImage={featuredImage}
        placeholder="Imagen destacada"
        initialPexelsQuery={productName}
      />

      <MediaManager
        isOpen={showGalleryManager}
        onClose={() => setShowGalleryManager(false)}
        onSelect={(url) => setGalleryImages(prev => [...prev, url])}
        title="Galería de Producto"
        multiple={true}
      />
    </>
  );
}
```

## ⚡ Funcionalidades Automáticas

### 🔄 Cache Inteligente
- Las imágenes de Pexels se descargan automáticamente
- Se almacenan en `/public/uploads/pexels/`
- URLs locales para mejor rendimiento

### 🤖 Configuración Automática
- Detecta si Pexels está configurado
- Genera queries automáticas basadas en contexto
- Maneja errores y fallbacks

### 📱 Responsive
- Todos los componentes son responsive
- Tamaños adaptables (sm, md, lg)
- Touch-friendly en móviles

## 🛠️ Migración

### Desde botones individuales → MediaSelector
```diff
- <button onClick={() => setShowUpload(true)}>Subir</button>
- <button onClick={() => setShowPexels(true)}>Pexels</button>
- <MediaPicker isOpen={showUpload} ... />
- <PexelsImageSelector isOpen={showPexels} ... />

+ <MediaSelector onSelect={handleSelect} ... />
```

### Desde MediaPicker → MediaManager
```diff
- <MediaPicker isOpen={show} onClose={onClose} ... />

+ <MediaManager isOpen={show} onClose={onClose} ... />
```

## 🎯 Mejores Prácticas

1. **Usa MediaSelector** para casos simples
2. **Configura Pexels API** para mejor UX
3. **Habilita cache local** para performance
4. **Usa queries inteligentes** (título del post, categoría, etc.)
5. **Mantén fallbacks** para cuando Pexels no esté configurado
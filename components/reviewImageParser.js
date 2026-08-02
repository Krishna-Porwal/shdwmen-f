function resolveImageString(item) {
  if (!item) return null;
  if (typeof item === 'string') return item;
  if (typeof item === 'object' && item !== null) {
    if (typeof item.image_url === 'string') return item.image_url;
    if (typeof item.url === 'string') return item.url;
    if (typeof item.src === 'string') return item.src;
    if (typeof item.review_image === 'string') return item.review_image;
    if (typeof item.imageUrl === 'string') return item.imageUrl;
    if (Array.isArray(item.images)) return resolveImageString(item.images[0]);
    if (Array.isArray(item.review_images)) return resolveImageString(item.review_images[0]);
    if (Array.isArray(item.reviewImages)) return resolveImageString(item.reviewImages[0]);
  }
  return null;
}

function extractImagesFromObject(input) {
  if (!input) return [];
  if (Array.isArray(input.review_images)) {
    return input.review_images.flatMap((value) => {
      if (typeof value === 'string') return [value];
      const resolved = resolveImageString(value);
      return resolved ? [resolved] : [];
    });
  }
  if (Array.isArray(input.images)) {
    return input.images.flatMap((value) => {
      if (typeof value === 'string') return [value];
      const resolved = resolveImageString(value);
      return resolved ? [resolved] : [];
    });
  }
  if (Array.isArray(input.reviewImages)) {
    return input.reviewImages.flatMap((value) => {
      if (typeof value === 'string') return [value];
      const resolved = resolveImageString(value);
      return resolved ? [resolved] : [];
    });
  }

  const resolved = resolveImageString(input);
  return resolved ? [resolved] : [];
}

function parseImages(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.flatMap((value) => {
      if (typeof value === 'string') return [value];
      const resolved = resolveImageString(value);
      return resolved ? [resolved] : [];
    });
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    try {
      if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || trimmed.startsWith('"[')) {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.flatMap((value) => {
            if (typeof value === 'string') return [value];
            const resolved = resolveImageString(value);
            return resolved ? [resolved] : [];
          });
        }
      }
    } catch {
      // ignore parse failure and treat it as a single URL
    }
    return trimmed ? [trimmed] : [];
  }

  if (typeof input === 'object' && input !== null) {
    return extractImagesFromObject(input);
  }

  return [];
}

export { parseImages };

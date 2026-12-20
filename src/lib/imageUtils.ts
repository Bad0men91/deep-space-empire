export const compressImage = (file: File, maxWidth = 800): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = event => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(maxWidth / img.width, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas ctx null'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve(dataUrl);
      };
      img.onerror = error => reject(error);
    };
    reader.onerror = error => reject(error);
  });
};

/**
 * Normalizes and formats external image URLs including Google Gemini / Google AI Studio links,
 * Google Drive share links, Google Photos/Usercontent, Dropbox, Imgur, and Markdown syntax.
 */
export function cleanAndFormatImageUrl(inputUrl: string | undefined | null): string {
  if (!inputUrl) return '';
  let url = inputUrl.trim();

  // Strip generated/stock placeholder domains so zero generated or stock images render
  const blockedDomains = ['unsplash.com', 'placehold.co', 'dicebear.com', 'pollinations.ai', 'picsum.photos', 'placeholder.com'];
  if (blockedDomains.some(d => url.toLowerCase().includes(d))) {
    return '';
  }

  // Strip Markdown image syntax: ![alt](url) -> url
  const mdMatch = url.match(/!\[.*?\]\((https?:\/\/[^\s)]+)\)/i);
  if (mdMatch) {
    url = mdMatch[1];
  }

  // Strip HTML img tag: <img src="url" ...> -> url
  const htmlMatch = url.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  if (htmlMatch) {
    url = htmlMatch[1];
  }

  // Strip wrapping quotes or brackets
  url = url.replace(/^["'<(\[]+|["'>)\]]+$/g, '').trim();

  // Handle Google search redirect URLs (e.g. google.com/url?q=...)
  if (url.includes('google.com/url?') || url.includes('google.com/imgres?')) {
    try {
      const parsed = new URL(url);
      const realUrl = parsed.searchParams.get('q') || parsed.searchParams.get('url') || parsed.searchParams.get('imgurl');
      if (realUrl) {
        url = decodeURIComponent(realUrl);
      }
    } catch {
      // ignore parsing error
    }
  }

  // Handle Google Drive share links:
  // e.g. https://drive.google.com/file/d/FILE_ID/view?usp=sharing
  // or https://drive.google.com/open?id=FILE_ID
  const gDriveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (gDriveFileMatch && gDriveFileMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${gDriveFileMatch[1]}`;
  }

  const gDriveIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/i);
  if (gDriveIdMatch && gDriveIdMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${gDriveIdMatch[1]}`;
  }

  // Handle Dropbox share links
  if (url.includes('dropbox.com')) {
    url = url.replace('?dl=0', '?raw=1');
    if (!url.includes('?raw=1') && !url.includes('&raw=1')) {
      url += (url.includes('?') ? '&' : '?') + 'raw=1';
    }
    return url;
  }

  // Handle Imgur page links to direct image
  if (url.match(/imgur\.com\/([a-zA-Z0-9]+)$/i)) {
    const id = url.split('/').pop()?.split('?')[0];
    if (id && !id.includes('.')) {
      return `https://i.imgur.com/${id}.png`;
    }
  }

  return url;
}

export function getSafeMediaUrl(rawUrl: string | undefined | null): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function getEmbedVideoInfo(
  rawUrl: string | undefined | null
): { kind: 'youtube' | 'vimeo' | 'direct' | 'none'; src: string } {
  const safe = getSafeMediaUrl(rawUrl);
  if (!safe) return { kind: 'none', src: '' };

  try {
    const parsed = new URL(safe, 'https://placeholder.local');
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'youtube',
          src: `https://www.youtube.com/embed/${videoId}?rel=0`,
        };
      }
    }

    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
      if (/^\d{4,15}$/.test(id)) {
        return {
          kind: 'vimeo',
          src: `https://player.vimeo.com/video/${id}`,
        };
      }
    }
  } catch {
    // treat as direct file path
  }

  return { kind: 'direct', src: safe };
}

import { useMemo } from 'react';
import type { DocumentStats } from '../types/document';
import { countDocumentWords } from '../utils/markdownUtils';

const WORDS_PER_MINUTE = 200;

export function useDocumentStats(content: string): DocumentStats {
  return useMemo(() => {
    const characters = content.length;
    const charactersNoSpaces = content.replace(/\s/g, '').length;
    const words = countDocumentWords(content);
    const lines = content.length === 0 ? 1 : content.split(/\r\n|\r|\n/).length;

    let readingTimeMinutes = 0;
    let readingTimeLabel = '0 min read';

    if (words > 0) {
      const exactMinutes = words / WORDS_PER_MINUTE;
      if (exactMinutes < 1) {
        readingTimeMinutes = 1;
        readingTimeLabel = '< 1 min read (est.)';
      } else {
        readingTimeMinutes = Math.ceil(exactMinutes);
        readingTimeLabel = `~${readingTimeMinutes} min read`;
      }
    }

    return {
      words,
      characters,
      charactersNoSpaces,
      lines,
      readingTimeMinutes,
      readingTimeLabel,
    };
  }, [content]);
}

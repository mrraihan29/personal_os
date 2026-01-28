import { describe, it, expect } from 'vitest';
import { extractSnippet } from './queries';

describe('Knowledge Base Search Logic', () => {
  describe('extractSnippet', () => {
    const longContent = 'This is a very long piece of content that acts as a Knowledge Base article. It contains vital information about project management and software engineering practices.';
    
    it('should find query at the beginning', () => {
      const snippet = extractSnippet(longContent, 'This is');
      expect(snippet).toContain('This is');
      expect(snippet.length).toBeLessThan(longContent.length); // Should truncate
    });

    it('should find query in the middle with context', () => {
      const snippet = extractSnippet(longContent, 'vital information');
      expect(snippet).toContain('vital information');
      expect(snippet.length).toBeLessThan(longContent.length);
      expect(snippet.startsWith('...')).toBe(true); // Should have ellipsis
      expect(snippet.endsWith('...')).toBe(true);
    });

    it('should find query at the end', () => {
      const snippet = extractSnippet(longContent, 'practices');
      expect(snippet).toContain('practices');
      expect(snippet.endsWith('practices...')).toBe(false); // End of string, no ellipsis
    });

    it('should handle case insensitivity', () => {
      const snippet = extractSnippet(longContent, 'VITAL INFORMATION');
      expect(snippet).toContain('vital information');
    });

    it('should return start of string if query not found (fallback)', () => {
      const snippet = extractSnippet(longContent, 'notfound');
      expect(snippet).toBe(longContent.slice(0, 100));
    });
  });
});

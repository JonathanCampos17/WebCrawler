import {expect, test, describe} from 'vitest';
import {normalizeUrl} from './crawl';
import {getUrlsFromHTML} from './crawl';


// --- Cleaned up normalizeUrl tests ---
describe('normalizeUrl', () => {
  const normalizeTestCases = [
    // [inputUrl, expectedNormalizedUrl]
    ['http://example.com/some/path?query=123', 'example.com/some/path'],
    ['https://example.com/some/path?query=123', 'example.com/some/path'],
    ['https://example.com/some/path?query=123/', 'example.com/some/path']
  ];

  test.each(normalizeTestCases)(
    'should normalize URL "%s" to "%s"',
    (inputUrl, expectedNormalizedUrl) => {
      const normalized = normalizeUrl(inputUrl);
      expect(normalized).toBe(expectedNormalizedUrl);
    }
  );

  // Test for invalid URL input
  test('should throw an error for invalid URLs', () => {
    expect(() => normalizeUrl('invalid-url-string')).toThrow('Invalid URL provided');
    expect(() => normalizeUrl('just-a-path')).toThrow(); // For general URL parsing errors
  });
});


test('if no urls are found, log  a statment stating that no urls were found', () => {
    const html = '<html><head></head><body>No links here!</body></html>';
    const baseUrl = 'http://example.com';
    const urls = getUrlsFromHTML(html, baseUrl);
    expect(urls).toEqual([]);
    console.log("No URLs found in the provided HTML.");
});

test('getUrlsFromHTML should extract URLs from HTML', () => {
    const html = '<html><head></head><body><a href="http://example.com/page1">Link 1</a><a href="/page2">Link 2</a></body></html>';
    const baseUrl = 'http://example.com';
    const urls = getUrlsFromHTML(html, baseUrl);
    expect(urls).toEqual([
        'http://example.com/page1',
        'http://example.com/page2'
    ]);
    console.log("URLs found: 😎", urls);
});
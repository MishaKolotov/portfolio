import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site-url';

export const dynamic = 'force-static';

/** Everyone is welcome, and these bots are named so that nobody has to guess: search, assistants that open a link, training. */
const BOTS = [
  'Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot',
  'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'DuckAssistBot',
  'ChatGPT-User', 'Claude-User', 'Perplexity-User',
  'GPTBot', 'ClaudeBot', 'Applebot-Extended', 'Meta-ExternalAgent',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: BOTS, allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

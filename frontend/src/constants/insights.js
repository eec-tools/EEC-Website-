// Insights articles. Add a new article by adding an entry to ARTICLES, newest first.
//
//   slug         URL part, lower-case with hyphens. The article page is /insights/<slug>.
//   title        Article title.
//   date         Publication date, "YYYY-MM-DD".
//   category     Exactly one of INSIGHTS.categories (constants/siteContent.js); it drives the filter buttons.
//   description  One or two sentences shown on the card.
//   image        Optional path under /public, for example "/images/insights/my-article.jpg". Without it the card
//                shows a plain branded tile.
//   url          Optional. If the article lives elsewhere (for example a LinkedIn article), "Read more" opens it.
//   body         Optional. Paragraphs of the article. With a body (and no url) the article is published at /insights/<slug>.
//
// No articles existed on the previous site to carry over, and none have been written for this launch:
// articles should be written or approved by EEC. Until one is added the page shows its "coming soon" message.
export const ARTICLES = [];

export const articleHref = (a) => a.url || `/insights/${a.slug}`;
export const isExternal = (a) => Boolean(a.url);

// Link preview for the women's workshop (/women). Social scrapers get a small
// page with og: tags so a shared link shows the photo and title. Real users
// pass through to the SPA.

import {
  WORKSHOP_TITLE, WORKSHOP_DATE_LABEL, WORKSHOP_PATH, WORKSHOP_PHOTO, WORKSHOP_TOPICS,
} from '../../src/lib/womensWorkshop.js'

const BOT_PATTERN = /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebookexternalhit|facebot|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|slackbot|applebot|skypeuripreview|pinterest/i

const PAGE_URL = `https://spearfishingnz.netlify.app${WORKSHOP_PATH}`

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default async function handler(request, context) {
  if (!BOT_PATTERN.test(request.headers.get('user-agent') || '')) return context.next()

  const title = esc(`${WORKSHOP_TITLE} | Tairua, 20 January 2027`)
  const description = esc(`Open to all women, whether or not you're competing at Nationals. ${WORKSHOP_DATE_LABEL}, Tairua. Spaces are limited, so register your spot.`)
  const image = esc(WORKSHOP_PHOTO)

  return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${PAGE_URL}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${PAGE_URL}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:site_name" content="Spearfishing New Zealand" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
</head>
<body>
  <h1>${esc(WORKSHOP_TITLE)}</h1>
  <p>${description}</p>
  <ul>${WORKSHOP_TOPICS.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <p><a href="${PAGE_URL}">Register on the SNZ Hub</a></p>
</body>
</html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
  })
}

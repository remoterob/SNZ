// Link previews for shared recipes (/inspiration/:recipeId). Social scrapers
// (WhatsApp, Facebook, Messenger etc.) get a small HTML page with og: tags so
// the shared link shows the recipe's photo and title. Real users pass through
// to the SPA, which scrolls to and highlights the recipe.

const BOT_PATTERN = /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebookexternalhit|facebot|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|slackbot|applebot|skypeuripreview|pinterest/i

const SITE_URL = 'https://spearfishingnz.netlify.app'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function esc(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export default async function handler(request, context) {
  const ua = request.headers.get('user-agent') || ''
  if (!BOT_PATTERN.test(ua)) return context.next()

  const id = new URL(request.url).pathname.split('/')[2]
  if (!id || !UUID.test(id)) return context.next()

  const supabaseUrl = Deno.env.get('VITE_SUPABASE_URL')
  const supabaseKey = Deno.env.get('VITE_SUPABASE_ANON_KEY')
  if (!supabaseUrl || !supabaseKey) return context.next()

  let recipe
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/snz_recipes?id=eq.${id}&is_approved=eq.true&select=id,title,species,description,display_name,photo_url&limit=1`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
    )
    recipe = (await res.json())?.[0]
  } catch {
    return context.next()
  }
  if (!recipe) return context.next()

  const pageUrl = `${SITE_URL}/inspiration/${recipe.id}`
  const imageUrl = recipe.photo_url || `${SITE_URL}/snz-og-default.jpg`
  const title = `${recipe.title} | ${recipe.species} recipe | Spearfishing NZ`
  const description = (recipe.description?.trim()
    || `A ${recipe.species} recipe shared by ${recipe.display_name || 'an SNZ member'} in the Spearfishing NZ community.`
  ).substring(0, 300)

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${pageUrl}" />

  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(recipe.title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:image" content="${esc(imageUrl)}" />
  <meta property="og:site_name" content="Spearfishing New Zealand" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(recipe.title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(imageUrl)}" />
</head>
<body>
  <h1>${esc(recipe.title)}</h1>
  <p><strong>Species:</strong> ${esc(recipe.species)}</p>
  <p><strong>Shared by:</strong> ${esc(recipe.display_name || 'SNZ member')}</p>
  <p>${esc(description)}</p>
  <p><a href="${pageUrl}">View this recipe on Spearfishing NZ</a></p>
</body>
</html>`

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}

// Reads the invitation from the address and says where and when. All of it stays in the browser.
(async () => {
  const all = JSON.parse(document.querySelector('main').dataset.words)
  const lang = navigator.languages.map(l => l.slice(0, 2)).find(l => all[l]) || 'en', words = all[lang]
  document.documentElement.lang = lang
  for (const spot of document.querySelectorAll('[data-say]')) spot.textContent = words[spot.dataset.say]
  // "?4fK9xQ2mLz7": the city, the court and the hour in 64 bits, as the app packs them
  const asked = location.search.slice(1).split('&')[0]
  if (!/^[0-9A-Za-z]{11}$/.test(asked)) return
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
  let code = 0n
  for (const letter of asked) code = code * 62n + BigInt(digits.indexOf(letter))
  const take = bits => { const low = code & (1n << bits) - 1n; code >>= bits; return Number(low) }
  const minutes = take(23n), court = take(29n), city = {"2324": "alicante", "1344": "barcelona", "1946": "canarias", "1197": "granada", "3797": "kyiv", "2075": "lisboa", "1980": "madrid", "1053": "malaga", "3421": "mallorca", "335": "marbella", "1443": "milano", "958": "porto", "2455": "roma", "568": "sevilla", "3549": "valencia"}[code]
  if (!city) return
  const at = id => document.getElementById(id)

  const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent)
  if (/iPhone/.test(navigator.userAgent)) {
    at('open').href = 'pistasol://play?' + asked
    at('open').hidden = false
  }
  // the hour is by the city's clocks, wherever this is read: no time zone has a say
  const day = new Date(Date.UTC(2026, 0, 1) + minutes * 60000)
  const name = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(day)
  at('when').textContent = name[0].toUpperCase() + name.slice(1) + ' \u00b7 ' + day.toISOString().slice(11, 16)
  at('club').textContent = words.court
  at('game').hidden = false
  try {
    const known = await (await fetch('/pistasol/play/' + city + '.json?v=2026121623')).json()
    const club = known.clubs[known.courts[court]]
    if (!club) return
    const [title, address, lat, lon] = club
    if (title) at('club').textContent = title
    at('address').textContent = address || known.name
    const place = encodeURIComponent(title || '')
    at('way').href = apple ? `https://maps.apple.com/?ll=${lat},${lon}&q=${place || lat + ',' + lon}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`
    at('way').hidden = false
  } catch {}
})()

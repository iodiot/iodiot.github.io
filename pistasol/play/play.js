// Reads the invitation from the address and says where and when. All of it stays in the browser.
(async () => {
  const all = {"en":{"ask":"Shall we play?","get":"Get Pista Sol","open":"Open in Pista Sol","way":"Directions","note":"Pista Sol is a free iPhone app that shows which padel courts are in the sun or in the shade at any hour.","court":"Padel court","home":"About the app"},"es":{"ask":"¿Jugamos?","get":"Descargar Pista Sol","open":"Abrir en Pista Sol","way":"Cómo llegar","note":"Pista Sol es una app gratuita para iPhone que muestra qué pistas de pádel están al sol o a la sombra a cada hora.","court":"Pista de pádel","home":"Sobre la app"},"ca":{"ask":"Juguem?","get":"Baixa Pista Sol","open":"Obre a Pista Sol","way":"Com arribar-hi","note":"Pista Sol és una app gratuïta per a iPhone que mostra quines pistes de pàdel són al sol o a l'ombra a cada hora.","court":"Pista de pàdel","home":"Sobre l'app"},"uk":{"ask":"Зіграємо?","get":"Завантажити Pista Sol","open":"Відкрити в Pista Sol","way":"Маршрут","note":"Pista Sol — безкоштовний застосунок для iPhone, який показує, які корти для паделу на сонці чи в тіні о будь-якій годині.","court":"Корт для паделу","home":"Про застосунок"},"it":{"ask":"Giochiamo?","get":"Scarica Pista Sol","open":"Apri in Pista Sol","way":"Indicazioni","note":"Pista Sol è un'app gratuita per iPhone che mostra quali campi da padel sono al sole o all'ombra a ogni ora.","court":"Campo da padel","home":"Informazioni sull'app"},"pt":{"ask":"Vamos jogar?","get":"Baixar o Pista Sol","open":"Abrir no Pista Sol","way":"Como chegar","note":"O Pista Sol é um app gratuito para iPhone que mostra quais quadras de padel estão no sol ou na sombra a cada hora.","court":"Quadra de padel","home":"Sobre o app"},"pl":{"ask":"Gramy?","get":"Pobierz Pista Sol","open":"Otwórz w Pista Sol","way":"Dojazd","note":"Pista Sol to darmowa aplikacja na iPhone'a, która pokazuje, które korty do padla są w słońcu, a które w cieniu o każdej porze.","court":"Kort do padla","home":"O aplikacji"}}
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
  const minutes = take(23n), court = take(29n), city = {"2324": "alicante", "1450": "antalya", "869": "austin", "144": "bali", "1344": "barcelona", "1946": "canarias", "2355": "chihuahua", "625": "dallas", "1197": "granada", "2973": "guadalajara", "3105": "houston", "3765": "krakow", "3797": "kyiv", "2075": "lisboa", "1451": "losangeles", "1980": "madrid", "1053": "malaga", "3421": "mallorca", "335": "marbella", "2352": "mexico", "778": "miami", "1443": "milano", "3928": "monterrey", "3751": "murcia", "3920": "newyork", "2070": "palmbeach", "958": "porto", "2455": "roma", "3706": "sandiego", "977": "sanfrancisco", "3827": "santiago", "568": "sevilla", "3549": "valencia", "2047": "vinadelmar", "2863": "warszawa"}[code]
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
    const known = await (await fetch('/pistasol/play/' + city + '.json?v=2027010290')).json()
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

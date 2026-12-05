# Sound credits

The mix uses edited recordings with RPM-dependent playback and crossfades.
It is an audio adaptation for the simulation, not a factory BMW M5 F10 recording.

## Engine idle

- Files: `engine-idle.wav`.
- Recording: **Car Engine: Maserati GranTurismo Switch to Sport Mode and Launch**, a recorded 2018 Maserati GranTurismo V8, by **myeclecticself**.
- Source: https://freesound.org/people/myeclecticself/sounds/585215/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: the steady idle excerpt before sport mode and launch, mono conversion, gentle band limiting, normalization and loop crossfade. No voice removal or transient reconstruction is applied. The idle recording plays at its natural pitch at the simulation's 800 rpm idle.

## Engine under load

- Files: `engine-low.wav`, `engine-high.wav`.
- Recording: **Audi V8 Acceleration Sound**, by **FFKoenigsegg20012017**.
- Source: https://freesound.org/people/FFKoenigsegg20012017/sounds/339703/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: separate excerpts, mono conversion, filtering, normalization and loop crossfades.
- Playback pitch and layer balance follow the simulated RPM and throttle load.

## Rain

- File: `rain.wav`.
- Recording: **Rain_Loop.wav**, a field recording made with a Zoom H2N, by **Snoopy20111**.
- Source: https://freesound.org/people/Snoopy20111/sounds/399072/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: excerpt, mono conversion, filtering, normalization and loop crossfade. Background bird calls (narrow tonal events around 3 kHz) were removed with circular spectral attenuation, leaving the broadband rain intact.

## Tyres under hard braking

- File: `tyres.wav`.
- Recording: **Car tire squeal skid loop**, original recording by **audible-edge (Tom Haigh)**; loop edit by **Iwan “qubodup” Gabovitch**.
- Source: https://opengameart.org/content/car-tire-squeal-skid-loop
- Original recording: https://freesound.org/people/audible-edge/sounds/71739/
- License: **CC BY 3.0**, https://creativecommons.org/licenses/by/3.0/
- Changes: resampled, filtered, normalized and loop seam crossfaded; volume follows braking and speed.

## Crash into another car

- File: `crash.wav` (hard hits).
- Recording: **Car Crash**, a layered crash (a box of grit and broken glass, a filing cabinet hit), by **squareal**.
- Source: https://freesound.org/people/squareal/sounds/237375/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: mono, 32 kHz, trimmed to start at the impact, low-cut, fade-out and normalization.

- File: `crash-light.wav` (light hits).
- Recording: **Collision**, by **qubodup**.
- Source: https://freesound.org/people/qubodup/sounds/332058/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/ (credited here as the author asks for games)
- Changes: mono, 32 kHz, low-cut, fade-out and normalization.

## Hitting a guardrail

- File: `rail-hit.wav` (hard hits).
- Recording: **metal-gate-slam**, a metal gate striking a pole and rattling, by **newagesoup**.
- Source: https://freesound.org/people/newagesoup/sounds/335976/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: mono, 32 kHz, first 2.8 s, low-cut, fade-out and normalization.

- File: `rail-tap.wav` (light hits).
- Recording: **Metal Sheet Hit**, by **Stereo Surgeon**.
- Source: https://freesound.org/people/Stereo%20Surgeon/sounds/262516/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: mono, 32 kHz, first 0.6 s, fade-out and normalization.

## Scraping along a guardrail

- File: `scrape.wav`.
- Recording: **metal screech and scraping.wav**, foley for a car chase, by **Halleck**.
- Source: https://freesound.org/people/Halleck/sounds/121677/
- License: **CC BY 4.0**, https://creativecommons.org/licenses/by/4.0/
- Changes: 32 kHz, the scraping section (0.95–6.0 s), low-cut, level evened out, loop seam crossfaded and normalized. Volume, brightness and pitch follow how hard and fast the car slides.

## Thunder

- File: `thunder.wav`.
- Recording: **thunder crack.wav**, a thunderclap and its rumble, by **cognito perceptu**.
- Source: https://freesound.org/people/cognito%20perceptu/sounds/347853/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: mono, 22.05 kHz, from the strike to 15.2 s, low-cut, fade-out and normalization. Distant strikes play duller, deeper and without the crack.

## Turn signal relay

- Files: `signal-tick.wav`, `signal-tock.wav`.
- Recording: **VEHCar_NISSAN SENTRA-TURNING SIGNAL_MP.wav**, a 2004 Nissan Sentra's indicator, by **MPierluissi**.
- Source: https://freesound.org/people/MPierluissi/sounds/446322/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Changes: two consecutive relay clicks cut out (50 ms each), short fade-out and normalization.

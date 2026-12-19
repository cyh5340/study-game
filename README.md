# Circuit Runner

A buildless, installable offline Progressive Web App for practicing MECH207 mechatronics calculations.

## Run locally

Serve this directory with any static web server, then open `index.html`. For example:

```powershell
python -m http.server 4173
```

Then visit `http://localhost:4173`.

## Deploy to Vercel

Import the repo in Vercel (Framework Preset: **Other**, no build command, output directory = root), or run `vercel --prod` from this folder.

## Install on Android

1. Host this folder over HTTPS (localhost is also allowed for development).
2. Open the URL in Chrome on Android.
3. Choose **Install app** or **Add to Home screen**.

After the first successful load, the service worker caches every required file. The installed game opens in a standalone window and works without an internet connection.

## Physics architecture

- `physics.js` contains only deterministic, unit-based calculation functions.
- `levels.js` contains constrained numeric generators and delegates all answers to `physics.js`.
- Every campaign gets fresh numeric inputs; a seed can reproduce any campaign for testing.
- Randomness selects inputs only. Answers always come from deterministic physics functions, never AI or a network request.

## Controls

- Click/tap the game: switch to the next rail
- Left/Right: change rail

The first playable mission asks the player to choose a series resistor that drives a 2 V LED at 20 mA from a 9 V supply.

The 76-mission campaign runs two randomized passes through 38 topics. Alongside DC circuits and capacitors, it covers Kirchhoff's voltage law, voltage dividers, op amp gain, BJT base drive, binary values, sensor calibration, ADC quantization and sampling, PWM motor voltage, and DC motor torque: stall torque, no-load speed, torque–speed curves, gearboxes, PWM operating points, and mechanical power. Endless mode draws from the same question bank.

Run `node tests/physics.test.js` to verify the calculation functions and generated missions.

See [LEVELS.md](LEVELS.md) for which mission tests which physics, the `physics.js` function behind each answer, and what the tests check.

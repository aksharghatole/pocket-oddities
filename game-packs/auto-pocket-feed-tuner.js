/* Pocket Feed Tuner — keep a miniature recommendation system useful without letting outrage run away. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Feed Tuner',
      'strategy',
      '🎚️',
      'Steer a noisy little feed through five viral waves by balancing heat, trust, and reach.',
      'Each wave shows a feed problem. Choose ADD CONTEXT, SLOW PILE-ON, or UPLIFT VOICES. Every lever changes different meters; a mismatched choice adds heat. Finish with heat at 2 or less, trust at 9 or more, and reach at 3 or more. One imperfect wave is survivable.'
    ],
    api => {
      const {base, R, T, panel} = api.art;
      const C = api.colors;
      const waves = [
        {need: 'UNVERIFIED HEADLINE', line1: '“Pool CLOSED” is trending.', line2: 'No public notice is linked.', best: 'context'},
        {need: 'REPLY DOGPILE', line1: 'Replies target a typo,', line2: 'not the point being made.', best: 'slow'},
        {need: 'USEFUL GUIDE BURIED', line1: 'A local guide is getting', line2: 'lost under louder posts.', best: 'uplift'},
        {need: 'MISSING CONTEXT', line1: 'A short clip ends before', line2: 'the key moment appears.', best: 'context'},
        {need: 'HELPFUL VOICES HIDDEN', line1: 'Good replies are buried', line2: 'in a pile of mockery.', best: 'uplift'}
      ];
      const levers = {
        context: {label: 'ADD CONTEXT', heat: -1, trust: 2, reach: -1},
        slow: {label: 'SLOW PILE-ON', heat: -2, trust: 1, reach: -1},
        uplift: {label: 'UPLIFT VOICES', heat: 0, trust: 1, reach: 2}
      };
      const state = () => api.state;
      const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

      function choose(name) {
        const s = state();
        if (!s || s.ended || s.wave >= waves.length || !levers[name]) return;
        const event = waves[s.wave];
        const lever = levers[name];
        const matched = name === event.best;
        s.heat = clamp(s.heat + lever.heat + (matched ? 0 : 2), 0, 10);
        s.trust = clamp(s.trust + lever.trust, 0, 12);
        s.reach = clamp(s.reach + lever.reach, 0, 12);
        if (matched) {
          s.cleanWaves++;
          s.note = 'Good fit. The feed got a little more useful.';
          api.addScore(20);
          api.beep(620 + s.cleanWaves * 18);
        } else {
          s.misses++;
          s.note = 'Wrong lever. That reaction pushed the heat up.';
          api.addScore(5);
          api.beep(170);
        }
        s.wave++;
        if (s.heat >= 8 || s.reach <= 0 || s.misses >= 3) {
          api.finish(false, 'The feed tipped into a pile-on. Reset the levers and try a calmer mix.');
          return;
        }
        if (s.wave === waves.length) {
          const won = s.heat <= 2 && s.trust >= 9 && s.reach >= 3 && s.cleanWaves >= 3;
          api.finish(won,
            won
              ? 'Five waves tuned. Useful posts travel, and outrage no longer sets the volume.'
              : 'The feed survived, but one meter is still out of tune. Balance all three and try again.');
        }
      }

      function init() {
        const s = state();
        Object.assign(s, {
          t: 55,
          wave: 0,
          heat: 4,
          trust: 4,
          reach: 3,
          misses: 0,
          cleanWaves: 0,
          note: 'A trending feed is not always a useful one.'
        });
        api.controls([
          ['ADD CONTEXT', 'context', true],
          ['SLOW PILE-ON', 'slow', true],
          ['UPLIFT VOICES', 'uplift', true]
        ]);
      }

      function drawMeter(label, value, max, x, color) {
        R(x, 91, 96, 8, '#303b54', 4);
        R(x, 91, 96 * value / max, 8, color, 4);
        T(label + ' ' + value + '/' + max, x + 48, 78, 9, C.white);
      }

      function draw() {
        const s = state();
        const current = waves[Math.min(s.wave, waves.length - 1)];
        base('#141a2d');
        T('POCKET FEED TUNER', 180, 34, 18, C.white);
        T('WAVE ' + Math.min(s.wave + 1, waves.length) + ' / ' + waves.length + '   ·   MISFIRES ' + s.misses, 180, 59, 10, C.muted);
        drawMeter('HEAT', s.heat, 8, 23, s.heat >= 6 ? C.pink : C.yellow);
        drawMeter('TRUST', s.trust, 12, 132, C.mint);
        drawMeter('REACH', s.reach, 12, 241, C.blue);
        R(20, 112, 320, 103, '#222b43', 12);
        T(current.need, 180, 137, 11, C.yellow);
        T(current.line1, 180, 166, 13, C.white);
        T(current.line2, 180, 187, 13, C.white);
        T('CHOOSE A LEVER', 180, 238, 10, C.muted);
        const cards = [
          {name: 'ADD CONTEXT', y: 254, effect: 'trust +2  ·  heat -1  ·  reach -1', color: '#29504f'},
          {name: 'SLOW PILE-ON', y: 296, effect: 'heat -2  ·  trust +1  ·  reach -1', color: '#4b4050'},
          {name: 'UPLIFT VOICES', y: 338, effect: 'reach +2  ·  trust +1', color: '#33445d'}
        ];
        for (const card of cards) {
          R(22, card.y, 316, 34, card.color, 8);
          T(card.name, 102, card.y + 13, 10, C.white);
          T(card.effect, 218, card.y + 25, 8, C.muted);
        }
        panel(24, 390, 312, 39, '#222b43');
        T(s.note, 180, 406, 9, C.white);
        T('TAP A LEVER BELOW', 180, 421, 8, C.muted);
      }

      return {
        init,
        draw,
        update(dt) {
          const s = state();
          if (s.ended) return;
          s.t = Math.max(0, s.t - Math.max(0, Math.min(dt, 0.1)));
          if (s.t <= 0) this.timeout();
        },
        tap(x, y) {
          if (y >= 254 && y < 288) choose('context');
          else if (y >= 296 && y < 330) choose('slow');
          else if (y >= 338 && y < 372) choose('uplift');
        },
        action(name) {
          choose(name);
        },
        timeout() {
          if (!state().ended) api.finish(false, 'The feed kept spinning before you found its balance.');
        }
      };
    }
  );
})();

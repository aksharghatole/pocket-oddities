/* Pocket Pinhole — match the exposure needle to each handmade scene. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Pinhole',
      'puzzle',
      '📷',
      'Calibrate a simple pinhole camera and capture three scenes without washing out the light.',
      'The gold mark on the exposure rail is the scene meter. Tap Exposure − or + until your white needle meets it, then take the photo. Three missed exposures end the shoot.'
    ],
    api => {
      const { base, R, O, T, L } = api.art;
      const scenes = [
        { name: 'MARKET MORNING', target: 2, sky: '#d99258', sun: '#ffe29a', subject: '☂' },
        { name: 'RAINY ROOFTOPS', target: 4, sky: '#526a83', sun: '#c7d8dc', subject: '⌂' },
        { name: 'LAST LIGHT', target: 3, sky: '#7c5d79', sun: '#f6ca88', subject: '✦' }
      ];

      function reset(s) {
        s.photo = 0;
        s.misses = 0;
        s.exposure = 3;
        s.note = 'Line up the white needle with the scene meter.';
      }

      function adjust(amount) {
        const s = api.state;
        if (s.ended) return;
        s.exposure = Math.max(1, Math.min(5, s.exposure + amount));
        s.note = 'Exposure set to ' + s.exposure + ' stop' + (s.exposure === 1 ? '' : 's') + '.';
        api.beep(300 + s.exposure * 70);
      }

      function capture() {
        const s = api.state;
        if (s.ended) return;
        const scene = scenes[s.photo];
        if (s.exposure === scene.target) {
          api.addScore(100);
          api.beep(660 + s.photo * 100);
          s.photo++;
          if (s.photo >= scenes.length) {
            api.finish(true, 'Three clear frames. Your little camera caught the whole day.');
            return;
          }
          s.exposure = 3;
          s.note = 'Clean frame! Next scene: read the meter before you shoot.';
          return;
        }
        s.misses++;
        s.note = s.exposure < scene.target ? 'Too dark. Open the exposure one stop.' : 'Washed out. Close the exposure one stop.';
        api.beep(170);
        if (s.misses >= 3) api.finish(false, 'Three frames washed out. The light moved on.');
      }

      return {
        init() {
          api.state.t = 90;
          reset(api.state);
          api.controls([
            ['Exposure −', 'down', true],
            ['Exposure +', 'up', true],
            ['Take photo', 'capture']
          ]);
        },
        action(name) {
          if (name === 'down') adjust(-1);
          else if (name === 'up') adjust(1);
          else if (name === 'capture') capture();
          else if (name === 'restart') reset(api.state);
        },
        timeout() {
          api.finish(false, 'The light faded before the last frame.');
        },
        draw() {
          const s = api.state;
          const scene = scenes[Math.min(s.photo, scenes.length - 1)];
          base('#202b35');
          R(14, 14, 332, 422, '#2d3b43', 16);
          T('POCKET PINHOLE', 180, 35, 21, '#f6e6c4');
          T('FRAME ' + Math.min(s.photo + 1, 3) + ' / 3     MISSES ' + s.misses + ' / 3', 180, 63, 11, '#d5ddcf');

          R(38, 88, 284, 188, scene.sky, 12);
          O(275, 119, 25, scene.sun);
          R(38, 217, 284, 59, '#18242c', 8);
          for (let i = 0; i < 5; i++) {
            const x = 48 + i * 54;
            const h = 28 + ((i * 37 + s.photo * 19) % 44);
            R(x, 217 - h, 42, h, i % 2 ? '#60756c' : '#9b8064', 3);
            for (let w = 0; w < 2; w++) R(x + 8 + w * 17, 225 - h, 5, 8, '#f5d89a', 1);
          }
          T(scene.subject, 180, 230, 22, '#fff2d4');
          T(scene.name, 180, 296, 12, '#e6dcc3');

          R(36, 331, 288, 30, '#17242b', 10);
          for (let i = 1; i <= 5; i++) {
            const x = 49 + (i - 1) * 67;
            L(x, 339, x, 354, '#a9b8b1', 2);
            T('' + i, x, 374, 9, '#c8d4ca');
          }
          const meterX = 49 + (scene.target - 1) * 67;
          O(meterX, 346, 9, '#f0ca70');
          const needleX = 49 + (s.exposure - 1) * 67;
          L(needleX, 324, needleX, 363, '#f7f0df', 3);
          O(needleX, 323, 4, '#f7f0df');
          T('METER', meterX, 315, 9, '#f0ca70');
          T('EXPOSURE ' + s.exposure + ' STOPS', 180, 397, 11, '#e6e8dc');
          T(s.note, 180, 431, 9, '#f6e6c4');
        }
      };
    }
  );
})();

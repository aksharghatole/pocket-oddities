/* Pocket Aurora Forecast — read the solar wind and cloud cover to choose the clearest station. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Aurora Forecast', 'strategy', '🌌',
      'Read geomagnetic activity and local cloud cover to pick the best aurora-viewing station.',
      'Each forecast shows a geomagnetic Kp level and three viewing stations. Compare each station\'s latitude and cloud cover, then choose the clearest view. Make three forecasts; three misses end the shift.'],
    api => {
      const { base, R, O, T, panel } = api.art;
      const rounds = [
        { kp: 4, band: 62, target: 1, stations: [
          { name: 'HARBOR', lat: 55, cloud: 10 },
          { name: 'PINE RIDGE', lat: 62, cloud: 20 },
          { name: 'FELL SUMMIT', lat: 70, cloud: 40 }
        ]},
        { kp: 7, band: 56, target: 0, stations: [
          { name: 'HARBOR', lat: 55, cloud: 20 },
          { name: 'PINE RIDGE', lat: 62, cloud: 10 },
          { name: 'FELL SUMMIT', lat: 70, cloud: 0 }
        ]},
        { kp: 3, band: 64, target: 2, stations: [
          { name: 'HARBOR', lat: 55, cloud: 50 },
          { name: 'PINE RIDGE', lat: 62, cloud: 60 },
          { name: 'FELL SUMMIT', lat: 68, cloud: 5 }
        ]}
      ];
      const visibility = (round, station) =>
        Math.max(0, Math.round(100 - Math.abs(station.lat - round.band) * 9 - station.cloud * 0.7));
      function setChoices() {
        const round = rounds[api.state.round];
        api.controls(round.stations.map((station, index) => [
          station.name + ' · ' + station.lat + '° · ' + station.cloud + '% CLOUD',
          'station-' + index, true
        ]));
      }
      return {
        init() {
          const s = api.state;
          s.round = 0; s.misses = 0; s.remaining = 105; s.note = 'Choose the clearest station.';
          s.ended = false; s.lastChoice = -1;
          setChoices();
        },
        action(name) {
          const s = api.state;
          if (s.ended || !/^station-[0-2]$/.test(name)) return;
          const choice = Number(name.slice(8));
          const round = rounds[s.round];
          s.lastChoice = choice;
          const best = round.stations.reduce((winner, station, index) =>
            visibility(round, station) > visibility(round, round.stations[winner]) ? index : winner, 0);
          if (choice === best) {
            api.addScore(20);
            s.note = 'Clear skies! ' + round.stations[choice].name + ' wins this forecast.';
            s.round++;
            if (s.round === rounds.length) {
              s.ended = true;
              api.finish(true, 'Three clear-sky forecasts. The aurora watch was a success!');
              return;
            }
            setChoices();
          } else {
            s.misses++;
            s.note = round.stations[choice].name + ' is not the best view. Check latitude and cloud cover.';
            if (s.misses >= 3) {
              s.ended = true;
              api.finish(false, 'Too many cloudy forecasts. The aurora faded before the watch was ready.');
            }
          }
        },
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.remaining = Math.max(0, s.remaining - Math.max(0, dt));
          if (s.remaining === 0) {
            s.ended = true;
            api.finish(false, 'The viewing window closed. Try another aurora watch.');
          }
        },
        draw() {
          const s = api.state;
          const round = rounds[Math.min(s.round, rounds.length - 1)];
          base('#101b35');
          R(0, 0, 360, 450, '#101b35');
          T('AURORA FORECAST', 180, 35, 21, '#d8e9ff');
          T('WATCH ' + Math.min(s.round + 1, 3) + ' / 3  ·  MISSES ' + s.misses + ' / 3', 180, 62, 11, '#a7bfdc');
          panel(26, 82, 308, 94, '#1b2b4c');
          T('GEOMAGNETIC ACTIVITY', 180, 105, 10, '#a7bfdc');
          T('Kp ' + round.kp, 180, 138, 29, '#f5d98b');
          T('Aurora band near ' + round.band + '° north', 180, 160, 11, '#c7d7ed');
          round.stations.forEach((station, i) => {
            const y = 201 + i * 61;
            panel(28, y, 304, 52, s.lastChoice === i ? '#35466a' : '#1b2b4c');
            T(station.name, 91, y + 20, 12, '#e6efff');
            T(station.lat + '° N', 91, y + 38, 10, '#9db5d6');
            const v = visibility(round, station);
            R(164, y + 15, 112, 9, '#344765', 5);
            R(164, y + 15, 112 * v / 100, 9, '#83d7c5', 5);
            T(station.cloud + '% cloud', 278, y + 39, 9, '#c0cee3');
          });
          T('TIME LEFT  ' + Math.ceil(s.remaining) + 's', 180, 405, 11, '#f5d98b');
          T(s.note, 180, 430, 10, '#c7d7ed');
        }
      };
    }
  );
})();

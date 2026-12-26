/* Pocket Server Farm Operator — keep twelve workloads balanced across three racks. */
(() => {
  'use strict';

  const jobs = [
    { name: 'CACHE REBUILD', cpu: 36, heat: 24 },
    { name: 'VIDEO TRANSCODE', cpu: 54, heat: 38 },
    { name: 'LOG INDEX', cpu: 28, heat: 16 },
    { name: 'DATABASE MERGE', cpu: 48, heat: 32 },
    { name: 'MODEL INFERENCE', cpu: 62, heat: 46 },
    { name: 'SENSOR INGEST', cpu: 32, heat: 20 },
    { name: 'SCENE RENDER', cpu: 56, heat: 40 },
    { name: 'ARCHIVE VERIFY', cpu: 24, heat: 14 },
    { name: 'PHYSICS SIM', cpu: 60, heat: 44 },
    { name: 'SEARCH COMPACT', cpu: 40, heat: 27 },
    { name: 'IMAGE PIPELINE', cpu: 50, heat: 35 },
    { name: 'BACKUP COMPRESS', cpu: 30, heat: 18 }
  ];

  const profiles = [
    { name: 'TURBO', cpuMax: 105, heatMax: 96, cooling: 7, color: '#f2b76b', hint: 'HIGH POWER' },
    { name: 'BALANCED', cpuMax: 86, heatMax: 78, cooling: 11, color: '#83cdb4', hint: 'ALL ROUND' },
    { name: 'ECO', cpuMax: 70, heatMax: 64, cooling: 15, color: '#91b8ef', hint: 'FAST COOL' }
  ];

  window.PocketOddities.register(
    [
      'Pocket Server Farm Operator',
      'strategy',
      '🖥️',
      'Route twelve computing workloads across three server racks without overloading CPU or overheating a machine.',
      'Read the incoming workload’s CPU and heat demand. Tap TURBO, BALANCED or ECO to dispatch it to a rack. Each completed job lets every rack cool and shed some CPU load. If a rack cannot safely accept the job, the dispatch is rejected and counts as a fault. Three faults end the shift; clear all twelve jobs for a perfect 60 points.'
    ],
    api => {
      const a = api.art;
      let s;

      function reset() {
        s = api.state;
        s.score = 0;
        s.job = 0;
        s.faults = 0;
        s.t = 120;
        s.ended = false;
        s.servers = profiles.map(profile => ({ ...profile, cpu: 0, heat: 0 }));
        s.note = 'Choose a rack with enough CPU and thermal headroom.';
      }

      function dispatch(index) {
        if (s.ended || index < 0 || index >= s.servers.length || s.job >= jobs.length) return;
        const rack = s.servers[index];
        const job = jobs[s.job];
        const cpuAfter = rack.cpu + job.cpu;
        const heatAfter = rack.heat + job.heat;

        if (cpuAfter > rack.cpuMax || heatAfter > rack.heatMax) {
          s.faults++;
          s.note = rack.name + ' rejected the job: ' + (cpuAfter > rack.cpuMax ? 'CPU capacity' : 'thermal limit') + ' exceeded.';
          api.beep(165);
          if (s.faults >= 3) api.finish(false, 'Three unsafe dispatches. The server farm throttled the whole shift.');
          return;
        }

        rack.cpu = cpuAfter;
        rack.heat = heatAfter;
        s.job++;
        api.addScore(5);
        api.beep(440 + index * 95);
        s.note = job.name + ' dispatched to ' + rack.name + '. All racks are recovering.';

        for (const server of s.servers) {
          server.cpu = Math.max(0, server.cpu - 14);
          server.heat = Math.max(0, server.heat - server.cooling);
        }

        if (s.job === jobs.length) api.finish(true, 'Twelve workloads balanced. The server farm stayed online!');
      }

      return {
        init() {
          reset();
          api.controls([
            ['TURBO RACK', 'server-0', true],
            ['BALANCED RACK', 'server-1', true],
            ['ECO RACK', 'server-2', true],
            ['RESTART SHIFT', 'restart', false]
          ]);
        },
        action(name) {
          if (name === 'restart') {
            reset();
            return;
          }
          const match = /^server-([0-2])$/.exec(name);
          if (match) dispatch(Number(match[1]));
        },
        tap(x, y) {
          if (y < 188 || y > 355) return;
          const index = Math.floor(x / 120);
          dispatch(index);
        },
        timeout() {
          if (!s.ended) api.finish(false, 'The processing window closed before all twelve workloads were placed.');
        },
        draw() {
          if (!s) return;
          a.base('#142331');
          a.R(0, 0, 360, 450, '#142331');
          a.T('SERVER FARM OPERATOR', 180, 29, 18, '#f1e8d0');
          a.T('WORKLOAD ' + Math.min(s.job + 1, jobs.length) + ' / ' + jobs.length + '     FAULTS ' + s.faults + ' / 3', 180, 54, 10, '#a9c4d0');

          const job = jobs[Math.min(s.job, jobs.length - 1)];
          a.R(24, 75, 312, 91, '#243b4c', 12);
          a.T(s.job < jobs.length ? 'INCOMING WORKLOAD' : 'SHIFT COMPLETE', 180, 96, 10, '#9fc6d6');
          a.T(s.job < jobs.length ? job.name : 'ALL JOBS DISPATCHED', 180, 121, 16, '#f5e7c5');
          a.T('CPU DEMAND  ' + (s.job < jobs.length ? job.cpu : '—') + '     HEAT  ' + (s.job < jobs.length ? job.heat : '—'), 180, 147, 12, '#e2c68c');

          for (let i = 0; i < s.servers.length; i++) {
            const server = s.servers[i];
            const x = 9 + i * 116;
            a.R(x, 185, 110, 174, '#203748', 10);
            a.R(x + 6, 191, 98, 32, server.color, 7);
            a.T(server.name, x + 55, 211, 11, '#152431');
            a.T(server.hint, x + 55, 239, 8, '#b9cbd2');
            a.T('CPU ' + server.cpu + '/' + server.cpuMax, x + 55, 263, 10, '#e8edf0');
            a.R(x + 9, 273, 92, 9, '#101d29', 4);
            a.R(x + 9, 273, 92 * Math.min(1, server.cpu / server.cpuMax), 9, server.color, 4);
            a.T('HEAT ' + server.heat + '/' + server.heatMax, x + 55, 303, 10, '#e8edf0');
            a.R(x + 9, 313, 92, 9, '#101d29', 4);
            a.R(x + 9, 313, 92 * Math.min(1, server.heat / server.heatMax), 9, '#e78c76', 4);
            a.T('COOL −' + server.cooling, x + 55, 342, 9, '#b9cbd2');
          }

          a.R(22, 376, 316, 42, '#203748', 8);
          a.T(s.note, 180, 394, 9, '#e8edf0');
          a.T('CPU LOAD RECOVERS BY 14 AFTER EACH SAFE JOB', 180, 433, 9, '#8daab8');
        }
      };
    }
  );
})();

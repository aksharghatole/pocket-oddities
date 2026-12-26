/* Pocket Seedpod Breaker — bounce a sunseed through three greenhouse waves. */
(() => {
  'use strict';

  const WIDTH = 360;
  const PADDLE_Y = 401;
  const RADIUS = 7;
  const WAVE_ROWS = [
    ['11111', '12121'],
    ['10101', '21212', '11111'],
    ['21112', '12121', '21212']
  ];

  function podsFor(wave) {
    const pods = [];
    WAVE_ROWS[wave].forEach((row, y) => {
      [...row].forEach((mark, x) => {
        if (mark !== '0') pods.push({
          x: 52 + x * 64,
          y: 118 + y * 34,
          hp: mark === '2' ? 2 : 1,
          maxHp: mark === '2' ? 2 : 1
        });
      });
    });
    return pods;
  }

  function finish(api, model, won, message) {
    if (model.ended) return;
    model.ended = true;
    model.won = won;
    api.finish(won, message);
  }

  window.PocketOddities.register([
    'Pocket Seedpod Breaker', 'reflex', '🌱',
    'Bounce a sunseed off your paddle to crack three greenhouse waves of seedpods.',
    'Tap the playfield to launch, then drag or tap left and right to steer the paddle. Crack every pod in all three waves; amber pods need two hits. Let the sunseed fall and you lose a leaf. Clear the greenhouse before time runs out.'
  ], api => {
    const { base, R, O, T, L, panel } = api.art;
    const clamp = api.helpers.clamp;
    const state = () => api.state;

    function serve(model) {
      model.ball = { x: model.paddleX, y: PADDLE_Y - 15, vx: 0, vy: 0, ready: true };
    }

    function launch(model) {
      if (!model.ball.ready || model.ended) return;
      model.ball.ready = false;
      model.ball.vx = clamp((model.paddleX - WIDTH / 2) * 0.72, -105, 105);
      model.ball.vy = -230;
      model.note = 'SUNSEED AWAY! FOLLOW IT WITH YOUR PADDLE.';
      api.beep(520);
    }

    function advanceWave(model) {
      model.wave++;
      model.level = model.wave + 1;
      if (model.wave >= WAVE_ROWS.length) {
        finish(api, model, true, 'Every seedpod cracked! The greenhouse wakes in a shower of tiny sprouts.');
        return;
      }
      model.pods = podsFor(model.wave);
      model.speed = Math.min(1.2, model.speed + 0.08);
      serve(model);
      model.note = 'WAVE ' + (model.wave + 1) + ' · AMBER PODS TAKE TWO HITS.';
      api.beep(720);
    }

    function hitPod(model, previousX, previousY, nextX, nextY) {
      for (const pod of model.pods) {
        if (pod.hp <= 0) continue;
        const left = pod.x - 21 - RADIUS, right = pod.x + 21 + RADIUS;
        const top = pod.y - 10 - RADIUS, bottom = pod.y + 10 + RADIUS;
        if (nextX < left || nextX > right || nextY < top || nextY > bottom) continue;
        const crossedX = previousX <= left || previousX >= right;
        const crossedY = previousY <= top || previousY >= bottom;
        if (crossedX && !crossedY) model.ball.vx *= -1;
        else if (crossedY && !crossedX) model.ball.vy *= -1;
        else if (Math.abs(nextX - pod.x) / 28 > Math.abs(nextY - pod.y) / 17) model.ball.vx *= -1;
        else model.ball.vy *= -1;
        pod.hp--;
        api.addScore(pod.hp === 0 ? 10 : 2);
        model.note = pod.hp === 0 ? 'A SEEDPOD POPPED OPEN!' : 'AMBER SHELL CRACKED · ONE MORE HIT!';
        api.beep(pod.hp === 0 ? 650 : 390);
        if (model.pods.every(item => item.hp === 0)) advanceWave(model);
        return true;
      }
      return false;
    }

    return {
      init() {
        Object.assign(state(), {
          t: 95, wave: 0, level: 1, pods: podsFor(0), paddleX: 180,
          leaves: 4, speed: 1, ended: false, won: false,
          note: 'TAP TO LAUNCH · DRAG TO STEER',
          ball: { x: 180, y: PADDLE_Y - 15, vx: 0, vy: 0, ready: true }
        });
        api.controls([['◀ DRIFT', 'left', true], ['SERVE / RELEASE', 'serve', true], ['DRIFT ▶', 'right', true]]);
      },
      down(x) { state().paddleX = clamp(x, 44, 316); },
      move(x) {
        const model = state();
        if (!model.ended) model.paddleX = clamp(x, 44, 316);
      },
      tap(x) {
        const model = state();
        if (model.ended) return;
        model.paddleX = clamp(x, 44, 316);
        if (model.ball.ready) launch(model);
      },
      action(name) {
        const model = state();
        if (model.ended) return;
        if (name === 'left') model.paddleX = clamp(model.paddleX - 34, 44, 316);
        if (name === 'right') model.paddleX = clamp(model.paddleX + 34, 44, 316);
        if (name === 'serve') launch(model);
      },
      update(dt) {
        const model = state();
        if (model.ended || model.ball.ready) return;
        const ball = model.ball;
        const step = dt * model.speed;
        const previousX = ball.x, previousY = ball.y;
        let nextX = ball.x + ball.vx * step;
        let nextY = ball.y + ball.vy * step;
        if (nextX < 22 + RADIUS) { nextX = 22 + RADIUS; ball.vx = Math.abs(ball.vx); }
        if (nextX > WIDTH - 22 - RADIUS) { nextX = WIDTH - 22 - RADIUS; ball.vx = -Math.abs(ball.vx); }
        if (nextY < 89 + RADIUS) { nextY = 89 + RADIUS; ball.vy = Math.abs(ball.vy); }
        const paddleTop = PADDLE_Y - 6;
        const paddleContact = paddleTop - RADIUS;
        if (ball.vy > 0 && previousY <= paddleContact && nextY >= paddleContact && Math.abs(nextX - model.paddleX) <= 43 + RADIUS) {
          nextY = paddleContact;
          const offset = clamp((nextX - model.paddleX) / 43, -1, 1);
          const speed = Math.min(310, Math.hypot(ball.vx, ball.vy) * 1.025);
          ball.vx = offset * speed * 0.82;
          ball.vy = -Math.sqrt(Math.max(80 * 80, speed * speed - ball.vx * ball.vx));
          model.note = 'LEAF CATCH! CURVE THE NEXT SHOT.';
          api.beep(480);
        } else if (hitPod(model, previousX, previousY, nextX, nextY)) {
          // A pod hit changes the ball direction before its new position is saved.
        }
        ball.x = nextX;
        ball.y = nextY;
        if (ball.y - RADIUS > 432) {
          model.leaves--;
          if (model.leaves <= 0) finish(api, model, false, 'The sunseed fell through all four leaves. Give the greenhouse another try.');
          else {
            serve(model);
            model.note = 'A LEAF LOST · ' + model.leaves + ' LEFT. TAP TO RELAUNCH.';
            api.beep(170);
          }
        }
      },
      timeout() { finish(api, state(), false, 'The greenhouse clock ran out before every pod opened.'); },
      draw() {
        const model = state();
        base('#10251f');
        R(0, 0, 360, 450, '#10251f');
        T('SEEDPOD BREAKER', 180, 30, 17, '#f0e1a1');
        T('WAVE ' + (model.wave + 1) + ' / 3', 79, 59, 11, '#a8d6ad');
        T('LEAVES ' + '♥ '.repeat(model.leaves), 265, 59, 11, model.leaves <= 1 ? '#f28d7d' : '#c3e9b7');
        R(20, 79, 320, 1, '#29473a');
        R(20, 90, 320, 280, '#183329', 14);
        for (let i = 0; i < 5; i++) {
          L(36 + i * 64, 100, 36 + i * 64, 359, '#254536', 1);
        }
        for (const pod of model.pods) {
          if (pod.hp <= 0) continue;
          const amber = pod.maxHp === 2;
          const color = amber ? (pod.hp === 2 ? '#d1a65d' : '#efd58a') : ['#79c88a', '#88d6b0', '#a7d77b'][model.wave];
          panel(pod.x - 21, pod.y - 10, 42, 20, color);
          O(pod.x - 10, pod.y - 1, 2, '#f9edbb');
          O(pod.x + 10, pod.y - 1, 2, '#f9edbb');
          L(pod.x - 5, pod.y + 4, pod.x + 5, pod.y + 4, '#52734b', 1);
          if (amber && pod.hp === 1) L(pod.x, pod.y - 8, pod.x - 4, pod.y, '#725637', 1);
        }
        R(20, 370, 320, 62, '#152d25', 10);
        L(28, 376, 332, 376, '#5b8765', 2);
        // A faint seed trail makes the moving ball easy to follow on a phone screen.
        const ball = model.ball;
        if (!ball.ready) O(ball.x - ball.vx * 0.035, ball.y - ball.vy * 0.035, 5, '#92a851');
        O(ball.x, ball.y, RADIUS, '#f7edb0');
        O(ball.x - 2, ball.y - 2, 2, '#ffffff');
        panel(model.paddleX - 43, PADDLE_Y - 6, 86, 12, '#7eb890');
        O(model.paddleX - 33, PADDLE_Y, 3, '#d3efbf');
        O(model.paddleX + 33, PADDLE_Y, 3, '#d3efbf');
        T(model.ball.ready ? 'TAP TO LAUNCH · DRAG TO STEER' : 'DRAG LEFT / RIGHT TO CATCH THE SEED', 180, 424, 9, '#d8dfae');
        T(model.note, 180, 445, 8, '#9ec6a3');
      }
    };
  });
})();

/* Pocket Shelfmark — restore four books to their proper order using quiet clues. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Shelfmark', 'puzzle', '📚',
    'Put each book back in order by combining the archivist’s shelf clues.',
    'Tap a loose book, then tap the shelf where it belongs. Read all three clues first. You can make three wrong placements across the whole shift.'
  ], api => {
    const { base, R, T, panel } = api.art;
    const shelvesX = [48, 136, 224, 312];
    const booksX = shelvesX;
    const rounds = [
      {
        room: 'RAINY READING ROOM',
        clues: [
          'The Atlas sits immediately before the Almanac.',
          'The Fable is not at either end.',
          'The Field Guide sits somewhere left of the Atlas.'
        ],
        books: [
          { id: 'atlas', a: 'THE', b: 'ATLAS', color: '#4a8290' },
          { id: 'almanac', a: 'THE', b: 'ALMANAC', color: '#b17d48' },
          { id: 'fable', a: 'A LITTLE', b: 'FABLE', color: '#926c9e' },
          { id: 'field', a: 'FIELD', b: 'GUIDE', color: '#66885f' }
        ],
        order: ['field', 'fable', 'atlas', 'almanac']
      },
      {
        room: 'THE MOONLIT ANNEX',
        clues: [
          'The Moon Almanac belongs on shelf 4.',
          'Moth Ballads comes before the Field Guide.',
          'The Field Guide is immediately before the Cloud Atlas.'
        ],
        books: [
          { id: 'moon', a: 'MOON', b: 'ALMANAC', color: '#987fbe' },
          { id: 'moth', a: 'MOTH', b: 'BALLADS', color: '#657a9c' },
          { id: 'field', a: 'FIELD', b: 'GUIDE', color: '#66885f' },
          { id: 'cloud', a: 'CLOUD', b: 'ATLAS', color: '#4a8290' }
        ],
        order: ['moth', 'field', 'cloud', 'moon']
      },
      {
        room: 'THE LAST LAMP',
        clues: [
          'The Field Guide belongs on shelf 4.',
          'The Atlas sits immediately before the Almanac.',
          'The Fable is somewhere left of the Atlas.'
        ],
        books: [
          { id: 'fable', a: 'A LITTLE', b: 'FABLE', color: '#926c9e' },
          { id: 'field', a: 'FIELD', b: 'GUIDE', color: '#66885f' },
          { id: 'atlas', a: 'THE', b: 'ATLAS', color: '#4a8290' },
          { id: 'almanac', a: 'THE', b: 'ALMANAC', color: '#b17d48' }
        ],
        order: ['fable', 'atlas', 'almanac', 'field']
      }
    ];

    function prepare(m) {
      m.placed = [null, null, null, null];
      m.selected = null;
      m.note = 'Choose a loose book, then choose its shelf.';
    }

    function finishRound(m) {
      if (m.placed.every((id, i) => id === rounds[m.round].order[i])) {
        api.addScore(20);
        m.round += 1;
        if (m.round === rounds.length) {
          api.finish(true, 'Every book found its quiet place.');
          return;
        }
        prepare(m);
        m.note = 'Lovely order. A new room is waiting.';
      }
    }

    function place(m, shelf) {
      if (m.ended || m.selected === null || m.placed[shelf] !== null) return;
      const expected = rounds[m.round].order[shelf];
      if (m.selected.id !== expected) {
        m.mistakes += 1;
        m.note = `Not that shelf. Check the clues. ${m.mistakes} / 3 slips.`;
        m.selected = null;
        api.beep(165);
        if (m.mistakes >= 3) api.finish(false, 'Three books landed on the wrong shelf. Try another shift.');
        return;
      }
      m.placed[shelf] = m.selected.id;
      m.selected = null;
      m.note = 'A good fit. Keep reading the clues.';
      api.beep(480 + shelf * 35);
      finishRound(m);
    }

    return {
      init() {
        const m = api.state;
        m.round = 0;
        m.mistakes = 0;
        m.ended = false;
        prepare(m);
      },
      tap(x, y) {
        const m = api.state;
        if (m.ended) return;
        if (y >= 301 && y <= 397) {
          const column = Math.round((x - 48) / 88);
          const book = rounds[m.round].books[column];
          if (!book || m.placed.includes(book.id)) return;
          m.selected = m.selected?.id === book.id ? null : book;
          m.note = m.selected ? `${book.a} ${book.b} selected. Choose a shelf.` : 'Book unselected.';
          return;
        }
        if (y >= 207 && y <= 284) {
          const column = Math.round((x - 48) / 88);
          if (column >= 0 && column < 4) place(m, column);
        }
      },
      draw() {
        const m = api.state;
        const room = rounds[Math.min(m.round, rounds.length - 1)];
        base('#171c28');
        R(0, 0, 360, 450, '#171c28');
        T('POCKET SHELFMARK', 180, 29, 18, '#f2e9cf');
        T(`${room.room}  ·  ${Math.min(m.round + 1, 3)} / 3`, 180, 54, 10, '#b5c8c0');
        T(`SLIPS ${m.mistakes} / 3`, 180, 76, 10, m.mistakes ? '#efad8c' : '#9fb6aa');

        panel(20, 89, 320, 96, '#25313a');
        room.clues.forEach((clue, i) => T(`${i + 1}. ${clue}`, 180, 111 + i * 24, 9, '#e8dfc7'));
        T('SHELVES', 180, 199, 10, '#b5c8c0');
        for (let i = 0; i < 4; i++) {
          const x = shelvesX[i];
          R(x - 36, 209, 72, 75, '#2b3941', 7);
          R(x - 31, 268, 62, 7, '#a48059', 2);
          T(String(i + 1), x, 221, 9, '#c8d3c3');
          const id = m.placed[i];
          if (id) {
            const book = room.books.find(item => item.id === id);
            R(x - 27, 229, 54, 35, book.color, 4);
            T(book.b, x, 244, 8, '#fff2d9');
          } else {
            T('—', x, 247, 13, '#71837d');
          }
        }
        T('LOOSE BOOKS  ·  TAP TO SELECT', 180, 291, 10, '#b5c8c0');
        room.books.forEach((book, i) => {
          const x = booksX[i];
          const used = m.placed.includes(book.id);
          const selected = m.selected?.id === book.id;
          R(x - 36, 306, 72, 77, used ? '#30383b' : (selected ? '#e4bb75' : '#34454a'), 7);
          R(x - 27, 315, 54, 49, used ? '#56605c' : book.color, 5);
          T(book.a, x, 333, 8, used ? '#aab1a9' : '#fff2d9');
          T(book.b, x, 348, 8, used ? '#aab1a9' : '#fff2d9');
          T(used ? 'SHELVED' : (selected ? 'SELECTED' : 'BOOK'), x, 374, 7, used ? '#c3c9bf' : '#d3ded5');
        });
        T(m.note, 180, 414, 9, m.mistakes ? '#efc4a8' : '#c8d8cd');
        T('PUT THE BOOKS IN ORDER · RESET TO RESTART', 180, 435, 8, '#82978d');
        if (m.ended) {
          panel(55, 174, 250, 74, '#10151d');
          T(m.round >= rounds.length ? 'SHELVES RESTORED' : 'SHIFT COMPLETE', 180, 202, 15, '#f0dbad');
          T(m.round >= rounds.length ? 'Three rooms, in perfect order.' : 'The archive will try again tomorrow.', 180, 226, 9, '#d2d8cc');
        }
      }
    };
  });
})();

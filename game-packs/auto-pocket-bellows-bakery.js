/* Pocket Bellows Bakery — balance dough pressure and oven heat before each bake. */
(() => {
  'use strict';
  const orders = [
    { name:'MORNING ROLL', start:[20,35], pressure:[44,56], heat:[60,74], hint:'Two steady pumps bring this dough to life.' },
    { name:'HONEY LOAF', start:[16,28], pressure:[56,68], heat:[70,84], hint:'Build a little more pressure for the heavier loaf.' },
    { name:'NIGHT CRUST', start:[70,92], pressure:[52,64], heat:[68,84], hint:'Release pressure gently before the crust sets.' }
  ];
  window.PocketOddities.register([
    'Pocket Bellows Bakery','puzzle','🥐',
    'Work the hand bellows to balance dough pressure and oven heat for three perfect bakes.',
    'PUMP raises pressure and heat. VENT lowers both. Bake only when both gauges sit inside the glowing target bands. Each order has a limited number of actions; three failed bakes ruin the batch.'
  ], api => {
    const {base,R,T,L}=api.art;
    let s;
    function loadOrder(index) {
      const o=orders[index];
      s.order=index; s.pressure=o.start[0]; s.heat=o.start[1];
      s.actions=8; s.misses=0; s.note=o.hint;
    }
    function spend() {
      s.actions--;
      if(s.actions<=0 && !s.ended) api.finish(false,'The oven timer ran out. The dough never reached its perfect balance.');
    }
    function inBand(value, band) { return value>=band[0] && value<=band[1]; }
    return {
      init() {
        s=api.state;
        Object.assign(s,{t:100,ended:false,level:1,score:0,order:0,pressure:20,heat:35,actions:8,misses:0,note:'Find the sweet spot for both gauges.'});
        loadOrder(0);
        api.controls([['PUMP','pump',true],['VENT','vent',true],['BAKE','bake',true],['RESTART','restart',true]]);
      },
      action(name) {
        if(s.ended)return;
        if(name==='restart'){ loadOrder(s.order); s.note='Order reset. Try a different bellows rhythm.'; return; }
        if(name==='pump') {
          s.pressure=Math.min(100,s.pressure+14);
          s.heat=Math.min(100,s.heat+16);
          s.note='A firm pump feeds the dough and warms the oven.';
          api.beep(420);
          spend();
        } else if(name==='vent') {
          s.pressure=Math.max(0,s.pressure-12);
          s.heat=Math.max(0,s.heat-14);
          s.note='The valve releases pressure and cools the oven.';
          api.beep(250);
          spend();
        } else if(name==='bake') {
          const o=orders[s.order];
          if(inBand(s.pressure,o.pressure)&&inBand(s.heat,o.heat)) {
            api.addScore(100+s.actions*5); s.actions--;
            api.beep(720);
            if(s.order===orders.length-1) {
              api.finish(true,'Three perfect bakes! The little bakery is ready for the morning queue.');
              return;
            }
            loadOrder(s.order+1);
            s.level=s.order+1;
            s.note='Perfect bake! Next order: '+orders[s.order].name+'.';
            return;
          } else {
            s.misses++;
            s.note='Not ready: '+(s.pressure<o.pressure[0]?'pressure too low. ':s.pressure>o.pressure[1]?'pressure too high. ':'pressure is good. ')+
              (s.heat<o.heat[0]?'oven too cool.':s.heat>o.heat[1]?'oven too hot.':'heat is good.');
            api.beep(150);
            if(s.misses>=3){ api.finish(false,'The batch was overworked. Three bakes missed their balance.'); return; }
          }
          spend();
        }
      },
      update(dt) {
        if(s.ended)return;
        const step=Math.min(.1,Math.max(0,dt||0));
        s.pressure=Math.max(0,s.pressure-step*1.1);
        s.heat=Math.max(0,s.heat-step*.65);
      },
      timeout(){ if(!s.ended)api.finish(false,'The bakery closed before the final loaf was ready.'); },
      draw() {
        const o=orders[s.order];
        base('#241c2b'); R(0,0,360,450,'#241c2b');
        T('POCKET BELLOWS BAKERY',180,34,18,'#ffe3b5');
        T('ORDER '+(s.order+1)+' / 3 · '+o.name,180,62,11,'#f0b98c');
        T('PRESSURE',92,112,12,'#e8c9a8');
        T('OVEN HEAT',268,112,12,'#e8c9a8');
        R(31,136,122,190,'#493447',13); R(207,136,122,190,'#493447',13);
        const pY=286-s.pressure*1.35, hY=286-s.heat*1.35;
        R(48,pY,88,286-pY,'#e6a66c',8); R(224,hY,88,286-hY,'#ef795f',8);
        const pb=o.pressure, hb=o.heat;
        R(45,286-pb[1]*1.35,94,(pb[1]-pb[0])*1.35,'#fff0a055',5);
        R(221,286-hb[1]*1.35,94,(hb[1]-hb[0])*1.35,'#fff0a055',5);
        T(Math.round(s.pressure)+'%',92,305,15,'#fff0d4');
        T(Math.round(s.heat)+'°',268,305,15,'#fff0d4');
        T('TARGET '+pb[0]+'–'+pb[1],92,347,10,'#f6d7a8');
        T('TARGET '+hb[0]+'–'+hb[1],268,347,10,'#f6d7a8');
        R(24,370,312,45,'#493447',10);
        T('ACTIONS '+s.actions+'   ·   MISSED BAKES '+s.misses+'/3',180,389,11,'#ffe3b5');
        T(s.note,180,438,9,'#f2d8c0');
      }
    };
  });
})();

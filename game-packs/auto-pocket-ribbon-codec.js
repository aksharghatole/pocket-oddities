(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Ribbon Codec','puzzle','🎞️',
    'Pack colored ribbons into count cards.',
    'Each card describes consecutive beads of one color. Tap the encoding that reproduces the ribbon from left to right. Pack four ribbons before three errors.'
  ],api=>{
    const rounds=[
      {ribbon:'AABBB',options:['2A 3B','3A 2B','2A 2B']},
      {ribbon:'BAAAB',options:['1B 2A 2B','1B 3A 1B','3A 2B']},
      {ribbon:'CCABBC',options:['2C 1A 2B 1C','2C 2A 1B 1C','1C 1A 3B 1C']},
      {ribbon:'ABBACCC',options:['1A 2B 1A 3C','1A 2B 2A 2C','2A 1B 1A 3C']}
    ];
    const colors={A:'#77d9ce',B:'#ffd080',C:'#c5a4f5'};
    const {base,R,O,T}=api.art;
    function decode(code){return code.split(' ').map(token=>token[1].repeat(Number(token[0]))).join('');}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Read each color run.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<245||y>=401)return;
        const i=Math.floor((y-245)/52);
        if(y>=293+i*52)return;
        if(i>2)return;
        const r=rounds[s.round];
        if(decode(r.options[i])!==r.ribbon){
          s.errors++;s.note='Check the order and counts.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The ribbon spool is full.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===rounds.length-1){api.finish(true,'All ribbons packed!');return;}
        s.round++;s.note='Next ribbon ready.';
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#252b40');
        T('POCKET RIBBON CODEC',180,30,18,'#ffe0a1');
        T('RIBBON '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('READ LEFT TO RIGHT',180,99,13,'#d8e0f1');
        const w=300/r.ribbon.length;
        [...r.ribbon].forEach((c,i)=>{
          const x=30+i*w;
          R(x+2,123,w-4,57,colors[c],9);T(c,x+w/2,153,17,'#232b40');
        });
        T('SELECT THE COUNT CARD',180,216,15,'#ffe0a1');
        r.options.forEach((o,i)=>{
          const y=248+i*52;
          R(23,y,314,45,'#40516b',9);T(o,180,y+24,18,'#ffffff');
        });
        T(s.note,180,425,12,'#d8e0f1');
      }
    };
  });
})();

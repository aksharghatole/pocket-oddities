(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Quartile Quay','puzzle','⚓',
    'Find the middle spread of cargo weights.',
    'The weights are sorted. Split them into equal lower and upper halves. Find the median of each half, averaging its middle pair if needed. Tap Q3 minus Q1. Clear four manifests before three mistakes.'
  ],api=>{
    const manifests=[
      [1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9],
      [1,2,4,5,7,8,10,12],
      [3,4,6,8,9,11]
    ];
    const choices=[[2,3,4],[2,4,6],[4,6,8],[4,5,7]];
    const {base,R,T}=api.art;
    function median(a){
      const mid=Math.floor(a.length/2);
      return a.length%2?a[mid]:(a[mid-1]+a[mid])/2;
    }
    function spread(a){
      const mid=a.length/2;
      return median(a.slice(mid))-median(a.slice(0,mid));
    }
    return {
      init(){Object.assign(api.state,{manifest:0,errors:0,note:'Compare the two half medians.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<305||y>=380)return;
        const n=choices[s.manifest][Math.floor((x-20)/(320/3))];
        if(n!==spread(manifests[s.manifest])){
          s.errors++;s.note='Find the median of each half.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Manifest desk closed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.manifest===manifests.length-1){api.finish(true,'All manifests cleared!');return;}
        s.manifest++;s.note='Next manifest ready.';
      },
      draw(){
        const s=api.state,a=manifests[s.manifest],half=a.length/2;
        base('#24384a');
        T('POCKET QUARTILE QUAY',180,30,18,'#ffe1a1');
        T('MANIFEST '+(s.manifest+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T('SORTED CARGO WEIGHTS',180,108,16,'#a1dccc');
        a.forEach((n,i)=>{
          const w=320/a.length,x=20+i*w;
          R(x+2,145,w-4,70,i<half?'#405a72':'#416c64',7);
          T(String(n),x+w/2,181,20,'#ffffff');
        });
        T('LOWER HALF / UPPER HALF',180,246,14,'#c7dbe7');
        T('Q3 − Q1?',180,279,17,'#ffe1a1');
        choices[s.manifest].forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#405a72',10);T(String(n),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,420,12,'#ffe1a1');
      }
    };
  });
})();

(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Rounding Dock','puzzle','⚓',
    'Dock cargo at the nearest numbered pier.',
    'Round each cargo count to the nearest ten. Halfway counts round up. Tap the correct pier for four deliveries before three mistakes.'
  ], api=>{
    const deliveries=[
      {count:34,piers:[30,40,50]},
      {count:65,piers:[50,60,70]},
      {count:82,piers:[70,80,90]},
      {count:97,piers:[90,100,110]}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{delivery:0,errors:0,note:'Halfway rounds up.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<260||y>=380)return;
        const d=deliveries[s.delivery], choice=Math.floor((x-20)/(320/3));
        if(d.piers[choice]!==Math.round(d.count/10)*10){
          s.errors++;s.note='Try the nearest ten.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three docking errors.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.delivery===deliveries.length-1){api.finish(true,'All cargo docked!');return;}
        s.delivery++;s.note='Next cargo arriving.';
      },
      draw(){
        const s=api.state,d=deliveries[s.delivery];
        base('#18334a');
        T('POCKET ROUNDING DOCK',180,32,18,'#ffe1a1');
        T('DELIVERY '+(s.delivery+1)+'/4  ·  ERRORS '+s.errors+'/3',180,60,12,'#c7dbe7');
        T('CARGO COUNT',180,110,15,'#a1dccc');
        R(100,128,160,76,'#305770',12);
        T(String(d.count),180,167,34,'#ffffff');
        T('NEAREST TEN?',180,239,17,'#ffe1a1');
        d.piers.forEach((n,i)=>{
          const x=20+i*(320/3);
          R(x+3,267,320/3-6,104,'#40647a',10);
          T('PIER',x+160/3,294,12,'#a1dccc');
          T(String(n),x+160/3,333,23,'#ffffff');
        });
        T(s.note,180,420,13,'#ffe1a1');
      }
    };
  });
})();

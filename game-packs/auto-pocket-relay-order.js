(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Relay Order','strategy','🔌',
    'Power a relay network in the right order.',
    'Tap the next relay whose prerequisites are already powered. Follow the dependency hints to power every relay in four circuits. Three invalid taps end the shift.'
  ],api=>{
    const circuits=[
      [[],[0],[0],[1,2]],
      [[2],[0],[3],[]],
      [[1,3],[],[0],[1]],
      [[3],[2],[0],[]]
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{circuit:0,powered:[],errors:0,note:'Power relays after their inputs.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<140||y>=360)return;
        const i=Math.floor((x-20)/160)+2*Math.floor((y-140)/110);
        if(s.powered.includes(i))return;
        if(!circuits[s.circuit][i].every(p=>s.powered.includes(p))){
          s.errors++;s.note='Power the required relays first.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Relay protection tripped.');
          return;
        }
        s.powered.push(i);api.addScore(5);api.beep(500+i*90);
        s.note='Relay online.';
        if(s.powered.length===4){
          if(s.circuit===circuits.length-1){api.finish(true,'All circuits online!');return;}
          s.circuit++;s.powered=[];s.note='New circuit connected.';
        }
      },
      draw(){
        const s=api.state;
        base('#203349');
        T('POCKET RELAY ORDER',180,30,18,'#ffe1a1');
        T('CIRCUIT '+(s.circuit+1)+'/4  ·  ERRORS '+s.errors+'/3',180,60,12,'#c7dbe7');
        T('Tap relays after their inputs',180,105,15,'#ffffff');
        circuits[s.circuit].forEach((deps,i)=>{
          const x=20+(i%2)*160,y=140+Math.floor(i/2)*110;
          const on=s.powered.includes(i);
          R(x+4,y+4,152,102,on?'#287863':'#405670',12);
          T('RELAY '+ 'ABCD'[i],x+80,y+33,18,'#ffffff');
          T(on?'ONLINE':deps.length?'Needs '+deps.map(d=>'ABCD'[d]).join(' + '):'No inputs',x+80,y+72,14,'#d4e6ed');
        });
        T(s.note,180,410,13,'#ffe1a1');
      }
    };
  });
})();

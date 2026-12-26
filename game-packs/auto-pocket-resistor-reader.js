(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Resistor Reader','puzzle','🎛️',
    'Decode tiny resistor bands at the electronics bench.',
    'Read the first two bands as digits and multiply by the third band. Use the color key to choose the resistance in ohms. Decode four resistors before three mistakes.'
  ],api=>{
    const colors=[
      ['Black','#252831'],['Brown','#855339'],['Red','#cf4145'],
      ['Orange','#e88130'],['Yellow','#e9c443'],['Green','#39875b'],
      ['Blue','#3877c6'],['Violet','#8954b5'],['Gray','#888e98'],['White','#f2eee4']
    ];
    const rounds=[
      {bands:[1,2,1],options:[12,120,1200]},
      {bands:[4,7,2],options:[4700,470,7400]},
      {bands:[2,2,3],options:[2200,22000,23000]},
      {bands:[3,3,2],options:[330,3300,33000]}
    ];
    const {base,R,T}=api.art;
    const value=q=>(q.bands[0]*10+q.bands[1])*10**q.bands[2];
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Two digits × multiplier.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<337||y>=396)return;
        const q=rounds[s.round],i=Math.floor((x-20)/(320/3));
        if(q.options[i]!==value(q)){
          s.errors++;s.note='Check the multiplier band.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect readings.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four resistors decoded!');return;}
        s.round++;s.note='Next resistor ready.';
      },
      draw(){
        const s=api.state,q=rounds[s.round];
        base('#202b39');
        T('POCKET RESISTOR READER',180,25,16,'#ffe1a3');
        T('BENCH '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,49,12,'#d1dfed');
        R(40,81,280,54,'#b8c4ce',5);
        R(70,75,220,66,'#d7ae79',18);
        q.bands.forEach((n,i)=>R(105+i*48,76,20,64,colors[n][1],3));
        R(259,77,12,62,'#c7a64b',3);
        T(q.bands.map(n=>colors[n][0]).join(' · '),180,158,12,'#f6e4c8');
        T('COLOR KEY · DIGIT / POWER OF TEN',180,185,12,'#a6e4d8');
        colors.forEach(([name,c],i)=>{
          const x=22+(i%5)*64,y=200+Math.floor(i/5)*52;
          R(x,y,16,15,c,3);
          T(String(i),x+26,y+8,12,'#ffffff');
          T(name,x+20,y+29,10,'#d4e0ed');
        });
        T('Choose resistance in Ω',180,318,15,'#ffe1a3');
        q.options.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,339,320/3-6,55,'#40536a',9);
          T(String(n),x+160/3,367,17,'#ffffff');
        });
        T(s.note,180,425,12,'#d4e0ed');
      }
    };
  });
})();

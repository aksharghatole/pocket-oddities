(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Barcode Bench','puzzle','▥',
    'Read a miniature binary barcode at the scanner bench.',
    'Read the four bars from left to right. A dark bar is 1 and a light bar is 0. Add the place values to choose the number. Decode four labels before three mistakes.'
  ],api=>{
    const labels=['0101','1010','0011','1100'];
    const choices=[[5,10,3],[8,10,12],[3,6,9],[6,9,12]];
    const {base,R,T}=api.art;
    const decode=bits=>parseInt(bits,2);
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Place values: 8, 4, 2, 1'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<320||y>=390)return;
        const i=Math.floor((x-20)/(320/3));
        if(choices[s.round][i]!==decode(labels[s.round])){
          s.errors++;s.note='Add the dark bars only.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three labels misread.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four labels scanned!');return;}
        s.round++;s.note='Next label ready.';
      },
      draw(){
        const s=api.state,bits=labels[s.round];
        base('#243544');
        T('POCKET BARCODE BENCH',180,30,17,'#ffe0a1');
        T('LABEL '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,58,12,'#d5e2eb');
        R(30,98,300,160,'#edf0df',12);
        [...bits].forEach((bit,i)=>{
          const x=50+i*67;
          R(x,115,58,88,bit==='1'?'#243544':'#d0d7cc',4);
          T(String(8>>i),x+29,228,18,'#243544');
        });
        T('Which number is encoded?',180,291,17,'#ffe0a1');
        choices[s.round].forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,322,320/3-6,66,'#40566d',10);
          T(String(v),x+160/3,355,20,'#ffffff');
        });
        T(s.note,180,422,12,'#d5e2eb');
      }
    };
  });
})();

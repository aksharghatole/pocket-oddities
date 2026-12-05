/* Pocket Hush Lanterns — dim the moth lamps without waking the whole garden. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Hush Lanterns','puzzle','🦋',
    'Three lanterns keep a moon garden awake. Each brass switch dims its own lamp and the next one clockwise.',
    'Tap a lamp switch to toggle it and its neighbor. Make all three dark, then CHECK. Quiet four gardens; three bad checks wake the moths.'
  ],api=>{
    const {base,R,O,T,L}=api.art;
    const gardens=[[1,1,0],[0,1,1],[1,0,1],[1,1,0]];
    const names=['WEST','MOON','EAST'];
    function toggle(s,i){s.lights[i]^=1;s.lights[(i+1)%3]^=1;}
    function check(){
      const s=api.state;if(s.ended)return;
      if(s.lights.every(v=>v===0)){
        s.garden++;s.message='Quiet as velvet. The moths settle.';
        api.addScore(25);api.beep(540+s.garden*60);
        if(s.garden===gardens.length)api.finish(true,'Four gardens asleep. Dawn can wait a little longer.');
        else s.lights=[...gardens[s.garden]];
      }else{
        s.misses++;s.message='Still glowing. '+s.misses+'/3 noisy checks.';
        api.beep(145);
        if(s.misses>=3)api.finish(false,'The moths woke the whole moon garden.');
      }
    }
    return{
      init(){
        const s=api.state;
        Object.assign(s,{t:70,garden:0,misses:0,lights:[...gardens[0]],message:'Switches dim two neighboring lanterns.'});
        api.controls([['WEST','lamp-0',true],['MOON','lamp-1',true],['EAST','lamp-2',true],['CHECK','check',true]]);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name.startsWith('lamp-'))toggle(s,Number(name.slice(5)));
        else if(name==='check')check();
      },
      timeout(){if(!api.state.ended)api.finish(false,'Dawn arrived while the lanterns still glowed.');},
      draw(){
        const s=api.state;base('#202832');
        T('POCKET HUSH LANTERNS',180,34,18,'#f3e8ce');
        T('GARDEN '+Math.min(s.garden+1,gardens.length)+' / '+gardens.length+'     NOISE '+s.misses+'/3',180,64,11,'#b9c7c5');
        R(26,91,308,273,'#37414a',18);
        T('DIM ALL THREE, THEN CHECK',180,122,11,'#ddc77e');
        for(let i=0;i<3;i++){
          const x=83+i*97,on=s.lights[i]===1;
          L(x,174,x,202,'#889397',3);
          O(x,231,36,on?'#f2c969':'#48555b');
          O(x,231,25,on?'#ffe79a':'#303a40');
          if(on){for(let a=0;a<6;a++){const ang=a*Math.PI/3;L(x+Math.cos(ang)*40,231+Math.sin(ang)*40,x+Math.cos(ang)*48,231+Math.sin(ang)*48,'#d8bd74',2);}}
          T(on?'GLOW':'DARK',x,287,10,on?'#f2d583':'#a0b0ad');
          T(names[i],x,309,9,'#e7e1d3');
        }
        T('Each switch changes its lamp and the next.',180,337,10,'#c6d0c9');
        T(s.message,180,396,10,'#e2d5b5');
      }
    };
  });
})();

/* Pocket Kiln Keeper — manage heat and soak time through three ceramic firings. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kiln Keeper','strategy','🏺','Fire three ceramic pieces by reaching the right kiln temperature and holding it for the required soak.','STOKE or VENT in 50° steps. SOAK only when the kiln is within the target band. Complete the bisque, glaze and stoneware firings. Three bad soaks or overheats end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const recipes=[
        {name:'BISQUE FIRING',clay:'Terracotta cup',target:850,soak:2,detail:'Drive off moisture gently.'},
        {name:'GLAZE FIRING',clay:'Blue-glazed bowl',target:1050,soak:2,detail:'Melt the glaze to a smooth glass.'},
        {name:'STONEWARE FIRING',clay:'Stoneware vase',target:1200,soak:3,detail:'Vitrify the clay body.'}
      ];
      function controls(){api.controls([
        ['STOKE +50°','stoke',true],['VENT −50°','vent',true],
        ['SOAK 1 MIN','soak',true],['RESTART','restart']
      ]);}
      function reset(){
        const m=api.state;
        m.t=120;m.elapsed=0;m.round=0;m.temp=700;m.soak=0;
        m.mistakes=0;m.score=0;m.note='Bring the kiln into the target band.';
        m.ended=false;controls();
      }
      function fail(m,message){
        api.finish(false,message);
      }
      function next(m){
        m.round++;m.temp=700;m.soak=0;
        if(m.round===recipes.length){
          api.finish(true,'All three ceramic pieces survived their firing schedules. Masterful kiln work!');
          return;
        }
        m.note='Next load: '+recipes[m.round].clay+'.';
      }
      return {
        init(){reset();},
        action(name){
          const m=api.state;
          if(name==='restart'){reset();return;}
          if(m.ended||m.round>=recipes.length)return;
          const recipe=recipes[m.round];
          if(name==='stoke'){
            m.temp=Math.min(1300,m.temp+50);
            m.note='Heat rising: '+m.temp+'°C.';
            if(m.temp>recipe.target+50){
              m.mistakes++;m.note='Overfire! The clay is stressed ('+m.mistakes+'/3).';
              if(m.mistakes>=3)fail(m,'Three overfires ruined the kiln shift.');
            }
            return;
          }
          if(name==='vent'){
            m.temp=Math.max(650,m.temp-50);
            m.note='Venting heat: '+m.temp+'°C.';
            return;
          }
          if(name!=='soak')return;
          if(Math.abs(m.temp-recipe.target)>25){
            m.mistakes++;m.note='Temperature outside the soak band ('+m.mistakes+'/3).';
            api.beep(180);
            if(m.mistakes>=3)fail(m,'Three unsafe soaks damaged the ceramic loads.');
            return;
          }
          m.soak++;m.note='Soak '+m.soak+' / '+recipe.soak+' minutes at '+m.temp+'°C.';
          api.beep(560);
          if(m.soak>=recipe.soak){
            api.addScore(20);
            next(m);
          }
        },
        timeout(){fail(api.state,'The kiln shift ended before all three firings were complete.');},
        draw(){
          const m=api.state,recipe=recipes[Math.min(m.round,recipes.length-1)];
          base('#211d2c');
          T('POCKET KILN KEEPER',180,35,20,U.yellow);
          T('CERAMIC FIRING SHIFT',180,57,10,U.mint);
          T('LOAD '+Math.min(m.round+1,3)+' / 3',78,86,11,U.white);
          T('MISFIRES '+m.mistakes+' / 3',276,86,11,U.pink);
          R(47,111,266,130,'#493b42',17);
          R(68,132,224,88,'#171b2a',12);
          R(85,149,190,55,'#6b3e3a',8);
          O(180,177,25,'#f08a45');
          O(180,177,15,'#ffd16b');
          T(recipe.clay,180,224,11,U.white);
          T(recipe.name,180,270,14,U.mint);
          T('TARGET '+recipe.target+'°C',180,296,12,U.yellow);
          T('CURRENT '+m.temp+'°C',180,321,17,U.white);
          R(42,337,276,13,'#4b4556',7);
          const fill=Math.max(0,Math.min(1,(m.temp-650)/650));
          R(42,337,276*fill,13,'#f08a45',7);
          const delta=m.temp-recipe.target;
          T(delta===0?'ON TARGET':(delta>0?'+':'')+delta+'°C FROM TARGET',180,369,10,Math.abs(delta)<=25?U.mint:U.pink);
          T('SOAK '+m.soak+' / '+recipe.soak+' MIN',180,397,13,U.yellow);
          R(25,414,310,25,'#343047',8);
          T(m.note,180,431,9,U.white);
          T('STOKE · VENT · HOLD STEADY',180,449,8,U.muted);
        }
      };
    }
  );
})();

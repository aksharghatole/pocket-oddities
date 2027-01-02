/* Pocket Falconry Flight Coach — train three recall flights through changing wind. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Falconry Flight Coach','strategy','🦅','Guide a trained falcon through three recall flights by choosing release height and lure direction against the wind.','Read the wind cue, set the release height, choose the lure direction, then tap RELEASE. A correct flight earns 20 points. Complete all three flights for 60 points; three poor releases or the 100-second field window ends training.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const flights=[
        {name:'HEDGEROW RECALL',height:20,lure:0,wind:'Crosswind from the right',hint:'Keep low; call toward the left'},
        {name:'RIVER RETURN',height:30,lure:2,wind:'A steady breeze from the left',hint:'Gain height; call toward the right'},
        {name:'HILLTOP LANDING',height:25,lure:1,wind:'Wind drops over the ridge',hint:'Settle mid-height; call center'}
      ];
      const lureNames=['LEFT','CENTER','RIGHT'];
      function init(){
        const s=api.state;
        s.t=100;s.elapsed=0;s.flight=0;s.height=15;s.lure=1;s.misses=0;s.note='Read the wind and prepare the first recall.';s.ended=false;
        api.controls([
          ['HEIGHT DOWN','height-down',true],
          ['HEIGHT UP','height-up',true],
          ['LURE LEFT','lure-left',true],
          ['LURE RIGHT','lure-right',true],
          ['RELEASE','release',true]
        ]);
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.flight>=flights.length)return;
        if(name==='height-down'){s.height=Math.max(10,s.height-5);s.note='Release height set to '+s.height+' m.';return;}
        if(name==='height-up'){s.height=Math.min(40,s.height+5);s.note='Release height set to '+s.height+' m.';return;}
        if(name==='lure-left'){s.lure=Math.max(0,s.lure-1);s.note='Lure moved left.';return;}
        if(name==='lure-right'){s.lure=Math.min(2,s.lure+1);s.note='Lure moved right.';return;}
        if(name!=='release')return;
        const f=flights[s.flight];
        if(s.height===f.height&&s.lure===f.lure){
          api.addScore(20);api.beep(560+s.flight*100);s.note='Clean recall — '+f.name+' complete.';s.flight++;
          if(s.flight===flights.length)api.finish(true,'Three clean recalls. The falcon returned safely to the glove.');
        }else{
          s.misses++;s.note='The falcon missed the lure. Adjust height or direction and try again.';api.beep(145);
          if(s.misses>=3)api.finish(false,'Three missed recalls. Training is over for today.');
        }
      }
      return {
        init,
        action,
        tap(x,y){
          if(y<360||y>445)return;
          if(x<72)action('height-down');
          else if(x<144)action('height-up');
          else if(x<216)action('lure-left');
          else if(x<288)action('lure-right');
          else action('release');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The field window closed before the final recall.');},
        draw(){
          const s=api.state,f=flights[Math.min(s.flight,flights.length-1)];
          base('#172b2a');R(0,0,360,450,'#172b2a');
          T('POCKET FALCONRY FLIGHT COACH',180,30,15,'#f4e6c5');
          T('FLIGHT '+Math.min(s.flight+1,3)+' / 3     MISSES '+s.misses+'/3',180,56,10,'#b9d8c8');
          R(20,76,320,280,'#294a3d',16);
          R(20,254,320,102,'#456447',12);
          for(let i=0;i<5;i++)R(34+i*68,100+(i%2)*22,7,118,'#78916a',4);
          T(f.name,180,100,14,'#f6d99b');
          T(f.wind,180,125,10,'#d8e9d5');
          T('TARGET HEIGHT  '+f.height+' m',180,155,12,'#fff0ce');
          const falconX=70+(s.height-10)*5.2;
          O(falconX,220,15,'#c79b62');O(falconX+9,214,5,'#f2d5a1');
          L(falconX-8,231,falconX+14,239,'#e9c78c',3);
          for(let i=0;i<3;i++){
            const x=82+i*98;
            R(x-34,270,68,48,i===s.lure?'#e3c47e':'#587a5a',8);
            T(lureNames[i],x,299,9,i===s.lure?'#283a2b':'#f1e8ce');
          }
          T('YOUR HEIGHT  '+s.height+' m',180,382,13,'#f4e6c5');
          T(f.hint,180,404,10,'#d2e2d0');
          T(s.note,180,430,8,'#f4e6c5');
        }
      };
    }
  );
})();

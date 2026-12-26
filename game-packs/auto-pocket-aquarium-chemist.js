/* Pocket Aquarium Chemist — balance water chemistry for three delicate tanks. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Aquarium Chemist','strategy','🫧','Dose three aquariums to balance pH, dissolved oxygen and nitrate.','Tune each tank using the six dosing controls. Match all three target readings, then check the water. Three rejected tanks or an expired shift ends the challenge.'],
    api => {
      const {base,R,O,T}=api.art;
      const tanks=[
        {name:'CORAL NURSERY',target:[6,8,2],start:[4,5,5],color:'#f29c87'},
        {name:'MOON JELLY BAY',target:[7,6,3],start:[9,4,6],color:'#9bd9ee'},
        {name:'KELP FOREST',target:[8,7,1],start:[6,9,4],color:'#8ed2a2'}
      ];
      const labels=['pH','OXYGEN','NITRATE'];
      function reset(s){
        s.tank=0;s.values=tanks[0].start.slice();s.mistakes=0;s.score=0;
        s.t=120;s.elapsed=0;s.ended=false;s.history=[];
        s.note='Adjust the readings, then check the water.';
      }
      function check(s){
        if(s.ended)return;
        const target=tanks[s.tank].target;
        if(s.values.every((v,i)=>v===target[i])){
          s.history.push(tanks[s.tank].name);api.addScore(75);api.beep(760);
          s.tank++;
          if(s.tank===tanks.length){api.finish(true,'All three habitats are chemically balanced. The aquatic life is thriving!');return;}
          s.values=tanks[s.tank].start.slice();s.note='Excellent. Next habitat: '+tanks[s.tank].name+'.';
        }else{
          s.mistakes++;api.beep(160);
          s.note='Not balanced yet. Compare each reading with the target.';
          if(s.mistakes>=3)api.finish(false,'Three tanks were rejected. Review the target readings and dose carefully.');
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['pH −','ph-down'],['pH +','ph-up'],['OXYGEN −','oxygen-down'],['OXYGEN +','oxygen-up'],['NITRATE −','nitrate-down'],['NITRATE +','nitrate-up'],['CHECK WATER','check'],['RESTART','restart']]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          const actions={'ph-down':[0,-1],'ph-up':[0,1],'oxygen-down':[1,-1],'oxygen-up':[1,1],'nitrate-down':[2,-1],'nitrate-up':[2,1]};
          if(actions[name]){
            const [index,delta]=actions[name];
            s.values[index]=Math.max(0,Math.min(10,s.values[index]+delta));
            s.note=labels[index]+' adjusted to '+s.values[index]+'.';
            api.beep(430+index*90);return;
          }
          if(name==='check')check(s);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)api.finish(false,'The water lab shift ended before every habitat was balanced.');
        },
        draw(){
          const s=api.state,tank=tanks[s.tank]||tanks[2];
          base('#102c3b');
          T('AQUARIUM CHEMIST',180,37,21,'#bcecf0');
          T('TANK '+(s.tank+1)+' / 3',180,65,12,'#f4d78b');
          R(32,83,296,90,'#1d5261',13);
          O(180,127,28,tank.color);O(180,127,11,'#d5f5ef');
          T(tank.name,180,164,11,'#ffffff');
          T('TARGET',86,205,11,'#f4d78b');T('YOUR WATER',270,205,11,'#bcecf0');
          labels.forEach((label,i)=>{
            const y=238+i*49;R(37,y-19,286,39,'#1b4351',8);
            T(label,50,y+4,12,'#d2e9e8','left');
            T(String(tank.target[i]),166,y+4,16,'#f4d78b');
            T(String(s.values[i]),272,y+4,17,s.values[i]===tank.target[i]?'#9ce4ae':'#ffffff');
          });
          R(37,394,286,27,'#1b4351',8);
          T('REJECTIONS '+s.mistakes+'/3',105,412,11,'#f4d78b');
          T('TIME '+Math.ceil(s.t)+'s',260,412,11,'#ffffff');
          T(s.note,180,443,10,'#bcecf0');
        }
      };
    }
  );
})();

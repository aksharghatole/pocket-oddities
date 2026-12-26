/* Pocket Lightning Rod Engineer — protect a hilltop settlement from three storm fronts. */
(() => {
  'use strict';
  const rounds = [
    {name:'COPPER HILL',houses:[2,12,22],blocked:[0,4,20,24],solution:[1,11,21],front:'NORTH-WEST FRONT'},
    {name:'WINDWARD ROW',houses:[6,16,18],blocked:[0,2,22,24],solution:[5,15,19],front:'CROSSWIND FRONT'},
    {name:'HIGH MEADOW',houses:[4,12,20],blocked:[0,8,16,24],solution:[3,11,21],front:'SOUTHERN FRONT'}
  ];
  const cell = i => ({r:Math.floor(i/5),c:i%5});
  const protectedHouse = (house, rods) => rods.some(rod => {
    const a=cell(house),b=cell(rod);
    return Math.abs(a.r-b.r)+Math.abs(a.c-b.c)<=1;
  });
  const safe = (round,rods) => round.houses.every(h=>protectedHouse(h,rods));
  window.PocketOddities.register(
    ['Pocket Lightning Rod Engineer','strategy','⚡','Place grounded lightning rods to protect three hilltop settlements from incoming storm fronts.','Each map has three buildings, blocked ground and five-by-five construction sites. Place exactly three rods so every building has a rod in an adjacent cell, then test the grid. Complete all three storm fronts. Three failed inspections or a 105-second timer end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function reset(s){
        Object.assign(s,{stage:0,rods:[],mistakes:0,elapsed:0,remaining:105,score:0,ended:false,note:'Place three rods beside the buildings.',lastSafe:null});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function inspect(){
        const s=api.state;if(s.ended)return;
        const round=rounds[s.stage];
        if(s.rods.length!==3){s.note='Place exactly three rods before testing the grid.';return;}
        s.lastSafe=safe(round,s.rods);
        if(s.lastSafe){
          api.addScore(20);api.beep(620+s.stage*70);s.stage++;
          if(s.stage===rounds.length){finish(true,'All three storm fronts grounded. The settlement is safe!');return;}
          s.rods=[];s.lastSafe=null;s.note=rounds[s.stage].front+': build a new protection grid.';
        }else{
          s.mistakes++;api.beep(160);s.note='A building is outside the grounding zone. Reposition the rods.';
          if(s.mistakes>=3)finish(false,'Three storm inspections failed. The settlement was evacuated.');
        }
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='test'){inspect();return;}
        if(name==='clear'){s.rods=[];s.lastSafe=null;s.note='Grid cleared. Place three grounded rods.';return;}
        const match=/^site-(\d+)$/.exec(String(name));if(!match)return;
        const i=Number(match[1]),round=rounds[s.stage];
        if(i<0||i>=25||round.blocked.includes(i)||round.houses.includes(i))return;
        const at=s.rods.indexOf(i);
        if(at>=0){s.rods.splice(at,1);s.note='Rod removed from site '+(i+1)+'.';}
        else if(s.rods.length<3){s.rods.push(i);s.note=s.rods.length+'/3 rods installed.';}
        else{s.note='Three rods maximum. Remove one before moving it.';}
        s.lastSafe=null;
      }
      return {
        init(){reset(api.state);api.controls([['TEST GRID','test',true],['CLEAR RODS','clear'],['RESTART','restart']]);},
        action,
        tap(x,y){
          const s=api.state;if(s.ended||x<30||x>330||y<130||y>390)return;
          const col=Math.floor((x-30)/60),row=Math.floor((y-130)/52);
          if(col<0||col>4||row<0||row>4)return;
          action('site-'+(row*5+col));
        },
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,105-s.elapsed);if(s.remaining<=0)finish(false,'The storm arrived before the protection grid was complete.');},
        timeout(){finish(false,'The storm arrived before the protection grid was complete.');},
        draw(){
          const s=api.state,round=rounds[Math.min(s.stage,2)];
          base('#152633');R(0,0,360,450,'#152633');
          T('LIGHTNING ROD ENGINEER',180,25,17,'#f6e4b4');
          T('FRONT '+Math.min(s.stage+1,3)+'/3 · '+round.name,180,48,10,'#b9d8dc');
          T('SCORE '+s.score+'   MISSES '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,68,9,'#f0ca8a');
          R(24,82,312,32,'#263e4c',7);T(round.front+' · 3 BUILDINGS',180,102,10,'#e4e9d8');
          for(let i=0;i<25;i++){
            const row=Math.floor(i/5),col=i%5,x=30+col*60,y=130+row*52;
            const house=round.houses.includes(i),blocked=round.blocked.includes(i),rod=s.rods.includes(i);
            R(x+3,y+3,54,46,blocked?'#3d4a50':house?'#8b6651':rod?'#b38a45':'#31534f',7);
            if(blocked){T('ROCK',x+30,y+27,8,'#c1c8c1');}
            else if(house){R(x+15,y+17,30,22,'#e6c98b',3);T('⌂',x+30,y+27,17,'#24353b');}
            else if(rod){L(x+30,y+12,x+30,y+37,'#f7efc8',4);L(x+21,y+18,x+39,y+18,'#f7efc8',3);L(x+20,y+39,x+40,y+39,'#f7efc8',2);}
            else{T(String(i+1),x+30,y+27,8,'#9ab7ae');}
          }
          R(28,398,304,27,'#263e4c',7);
          T('BUILDINGS '+round.houses.length+' · RODS '+s.rods.length+'/3',180,416,10,'#dce8dd');
          T(s.note,180,440,8,s.mistakes?'#ffb09d':'#c6dcd2');
          if(s.lastSafe!==null)T(s.lastSafe?'GRID GROUNDED':'WEAK SPOT FOUND',180,382,10,s.lastSafe?'#9df0bf':'#ffad9a');
        }
      };
    }
  );
})();
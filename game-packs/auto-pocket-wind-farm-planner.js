/* Pocket Wind Farm Planner — place turbines where the wind can reach them cleanly. */
(() => {
  'use strict';
  const farms = [
    {name:'COASTAL RIDGE',wind:'WEST → EAST',axis:'row',target:25,blocked:4,values:[9,7,8,8,0,9,7,9,8],hint:'Spread turbines across separate wind lanes.'},
    {name:'HIGH MOOR',wind:'SOUTH → NORTH',axis:'column',target:24,blocked:2,values:[8,7,0,9,8,7,8,9,8],hint:'Keep each turbine in a different northbound lane.'},
    {name:'RED MESA',wind:'NORTHWEST → SOUTHEAST',axis:'diagonal',target:25,blocked:6,values:[8,9,7,9,8,8,0,8,9],hint:'Avoid placing turbines on the same diagonal wind path.'}
  ];
  const cellAt = index => ({row:Math.floor(index/3),col:index%3});
  function hasWake(a,b,axis) {
    const p=cellAt(a),q=cellAt(b);
    if(axis==='row') return p.row===q.row;
    if(axis==='column') return p.col===q.col;
    return p.col-p.row===q.col-q.row;
  }
  function output(farm,selected) {
    let total=selected.reduce((sum,index)=>sum+farm.values[index],0);
    for(let i=0;i<selected.length;i++) for(let j=i+1;j<selected.length;j++) {
      if(hasWake(selected[i],selected[j],farm.axis)) total-=4;
    }
    return total;
  }
  window.PocketOddities.register([
    'Pocket Wind Farm Planner',
    'strategy',
    '🌬️',
    'Place three turbines on a ridge while avoiding blocked ground and wake interference.',
    'Choose exactly three turbine sites. Each site shows its wind potential. Turbines sharing a wind lane create wake loss, so spread them across the map. Reach the farm target on all three sites. Three failed inspections, a 110-second timer, and a restart are included.'
  ], api => {
    const {base,R,O,L,T}=api.art;
    function reset(s) {
      Object.assign(s,{stage:0,selected:[],mistakes:0,score:0,elapsed:0,remaining:110,ended:false,note:'Choose three sites, then inspect the array.',lastOutput:null});
    }
    function finish(won,message) {
      if(!api.state.ended) api.finish(won,message);
    }
    function inspect() {
      const s=api.state;
      if(s.ended)return;
      const farm=farms[s.stage];
      if(s.selected.length!==3) {s.note='Choose exactly three turbine sites before inspection.';return;}
      const result=output(farm,s.selected);
      s.lastOutput=result;
      if(result>=farm.target) {
        api.addScore(20);api.beep(590+s.stage*90);s.stage++;
        if(s.stage===farms.length) {finish(true,'Three wind farms commissioned. Every turbine has room to breathe.');return;}
        s.selected=[];s.lastOutput=null;s.note=farms[s.stage].name+': plan a fresh turbine layout.';
      } else {
        s.mistakes++;api.beep(150);
        s.note='Only '+result+' / '+farm.target+' MW. Check the wake lanes and try again.';
        if(s.mistakes>=3)finish(false,'Three underpowered arrays. The planning shift is over.');
      }
    }
    function action(name) {
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(s.ended)return;
      if(name==='inspect'){inspect();return;}
      if(name==='clear'){s.selected=[];s.lastOutput=null;s.note='Layout cleared. Choose three different sites.';return;}
      const match=/^site-(\d)$/.exec(String(name));
      if(!match)return;
      const index=Number(match[1]),farm=farms[s.stage];
      if(index<0||index>8||index===farm.blocked)return;
      const at=s.selected.indexOf(index);
      if(at>=0){s.selected.splice(at,1);s.note='Turbine removed from site '+(index+1)+'.';}
      else if(s.selected.length<3){s.selected.push(index);s.note=s.selected.length+'/3 turbine sites selected.';}
      else{s.note='Three turbines maximum. Remove one before choosing another.';}
      s.lastOutput=null;
    }
    return {
      init() {
        reset(api.state);
        api.controls([['INSPECT ARRAY','inspect',true],['CLEAR LAYOUT','clear'],['RESTART','restart']]);
      },
      action,
      tap(x,y) {
        const s=api.state;if(s.ended||y<126||y>382||x<24||x>336)return;
        const col=Math.floor((x-24)/104),row=Math.floor((y-126)/86);
        if(col<0||col>2||row<0||row>2)return;
        action('site-'+(row*3+col));
      },
      update(dt) {
        const s=api.state;if(s.ended)return;
        s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,110-s.elapsed);
        if(s.remaining<=0)finish(false,'The wind survey window closed before all three farms were commissioned.');
      },
      timeout(){finish(false,'The wind survey window closed before all three farms were commissioned.');},
      draw() {
        const s=api.state,farm=farms[Math.min(s.stage,farms.length-1)];
        base('#14242b');R(0,0,360,450,'#14242b');
        T('WIND FARM PLANNER',180,25,17,'#f1e7cc');
        T('SITE '+Math.min(s.stage+1,3)+'/3  ·  '+farm.name,180,48,10,'#a9d6d1');
        T('SCORE '+s.score+'   ERRORS '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,68,9,'#f1c98d');
        R(24,82,312,35,'#203c42',7);
        T('WIND '+farm.wind,180,104,10,'#d8e7d8');
        T('TARGET '+farm.target+' MW  ·  SELECTED '+s.selected.length+'/3',180,119,9,'#f1e7cc');
        for(let i=0;i<9;i++){
          const row=Math.floor(i/3),col=i%3,x=24+col*104,y=126+row*86;
          const blocked=i===farm.blocked,selected=s.selected.includes(i);
          const fill=blocked?'#414c50':selected?'#c6a75c':'#31534e';
          R(x+3,y+3,94,76,fill,8);
          if(blocked){
            T('NO BUILD',x+50,y+35,10,'#e3c9bd');
            T('ROCK',x+50,y+51,8,'#aeb8b4');
          }else{
            O(x+50,y+27,selected?15:11,selected?'#f5e9c7':'#8eb8a2');
            L(x+50,y+16,x+50,y+39,'#18332f',2);
            T(farm.values[i]+' MW',x+50,y+57,11,'#fff3d8');
            T(selected?'TURBINE':'SITE '+(i+1),x+50,y+70,7,'#18332f');
          }
        }
        R(28,390,304,35,'#203c42',7);
        T(s.lastOutput===null?'Tap sites to place turbines':('LAST ARRAY OUTPUT  '+s.lastOutput+' MW'),180,412,10,'#d9e8dd');
        T(s.note,180,438,8,'#d9e8dd');
      }
    };
  });
})();

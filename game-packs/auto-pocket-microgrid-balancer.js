/* Pocket Microgrid Balancer — keep essential services powered within a finite generation budget. */
(() => {
  'use strict';
  const rounds = [
    {name:'ISLAND DAWN',budget:12,min:10,loads:[
      {name:'CLINIC',kw:5,required:true},{name:'WATER PUMP',kw:4},{name:'HOMES',kw:3},{name:'WORKSHOP',kw:5},{name:'EV CHARGER',kw:4}
    ]},
    {name:'HEATWAVE PEAK',budget:15,min:13,loads:[
      {name:'HOSPITAL',kw:6,required:true},{name:'COOLING CENTRE',kw:5,required:true},{name:'BAKERY',kw:3},{name:'STREETLIGHTS',kw:2},{name:'WATER PUMP',kw:4}
    ]},
    {name:'STORM ISLAND',budget:11,min:10,loads:[
      {name:'RADIO BEACON',kw:3,required:true},{name:'EMERGENCY LIGHTS',kw:2,required:true},{name:'WATER PUMP',kw:3},{name:'HOMES',kw:2},{name:'TELECOM RELAY',kw:3}
    ]}
  ];
  window.PocketOddities.register([
    'Pocket Microgrid Balancer','strategy','⚡',
    'Keep a small island grid stable by choosing which services receive power without exceeding the live generation budget.',
    'Select loads to switch them on. Required emergency services must stay powered, and total demand must reach the minimum while staying at or below available generation. Dispatch all three grid plans for 60 points. Three failed dispatches end the shift.'
  ], api => {
    const {base,R,T,panel}=api.art;
    function controls(){
      const r=rounds[api.state.round];
      api.controls(r.loads.map((load,i)=>[load.name+' · '+load.kw+' kW','load-'+i,true])
        .concat([['DISPATCH POWER','dispatch',true],['CLEAR LOADS','clear'],['RESTART','restart']]));
    }
    function requiredFor(round){return rounds[round].loads.flatMap((load,i)=>load.required?[i]:[]);}
    function reset(s){
      Object.assign(s,{round:0,selected:requiredFor(0),misses:0,elapsed:0,t:105,score:0,ended:false,note:'Essential services are on. Add loads to meet demand, then dispatch.'});
      controls();
    }
    function finish(won,message){if(!api.state.ended)api.finish(won,message);}
    function action(name){
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(s.ended)return;
      if(name==='clear'){s.selected=requiredFor(s.round);s.note='Optional loads switched off. Essential services remain powered.';return;}
      const match=/^load-([0-4])$/.exec(String(name));
      if(match){
        const index=Number(match[1]),loads=rounds[s.round].loads;
        if(index>=loads.length)return;
        if(loads[index].required){s.note=loads[index].name+' is essential and remains powered.';return;}
        s.selected=s.selected.includes(index)?s.selected.filter(x=>x!==index):s.selected.concat(index);
        s.note=loads[index].name+(s.selected.includes(index)?' switched on.':' switched off.');
        return;
      }
      if(name!=='dispatch')return;
      const r=rounds[s.round],demand=s.selected.reduce((sum,i)=>sum+r.loads[i].kw,0);
      const essentials=r.loads.every((load,i)=>!load.required||s.selected.includes(i));
      if(essentials&&demand>=r.min&&demand<=r.budget){
        api.addScore(20);api.beep(650+s.round*70);s.round++;
        if(s.round===rounds.length){finish(true,'All three island grids are balanced. Essential services stayed online without overloading generation.');return;}
        s.selected=requiredFor(s.round);s.note='Stable grid. New weather and generation conditions loaded.';controls();
      }else{
        s.misses++;api.beep(170);
        const why=!essentials?'An essential service is offline.':demand<r.min?'Too little demand is being served.':'Generation limit exceeded.';
        s.note=why+' Rebalance the grid and try again.';
        if(s.misses>=3)finish(false,'Three dispatch plans destabilized the microgrid. The shift is over.');
      }
    }
    function update(dt){
      const s=api.state;if(s.ended)return;
      s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.t=Math.max(0,105-s.elapsed);
      if(s.t<=0)finish(false,'The island control window expired.');
    }
    function draw(){
      const s=api.state,r=rounds[Math.min(s.round,2)];
      base('#102a35');R(12,12,336,426,'#1b3c46',17);
      T('MICROGRID BALANCER',180,38,19,'#e3f7e9');
      T('GRID '+Math.min(s.round+1,3)+' / 3  ·  ERRORS '+s.misses+'/3',180,65,11,'#f2d38d');
      panel(26,83,308,56,'#28515a');
      T(r.name,180,105,14,'#ffffff');T('GENERATION LIMIT  '+r.budget+' kW',180,126,11,'#a9e8d4');
      T('SELECT LOADS · REQUIRED SERVICES STAY ON',180,164,10,'#d7e9e3');
      r.loads.forEach((load,i)=>{
        const y=178+i*40,on=s.selected.includes(i);
        R(27,y,306,34,on?'#356e59':'#294b55',7);
        T((load.required?'● ':'')+load.name,111,y+21,10,on?'#ffffff':'#dcebe5');
        T(load.kw+' kW',285,y+21,11,'#f5d891');
        if(on)R(31,y+5,5,24,'#a6f0bf',2);
      });
      const demand=s.selected.reduce((sum,i)=>sum+r.loads[i].kw,0);
      T('LIVE DEMAND  '+demand+' kW',180,400,12,'#b6f2d1');
      T('TARGET '+r.min+'–'+r.budget+' kW  ·  '+Math.ceil(s.t)+'s',180,419,10,'#f2d38d');
      T(s.note,180,439,8,'#dcebe5');
    }
    return{init(){reset(api.state);},action,update,draw,timeout(){finish(false,'The island control window expired.');}};
  });
})();

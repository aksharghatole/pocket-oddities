/* Pocket Grid Load Dispatcher — route appliance demand across three feeders without overloading the network. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Grid Load Dispatcher','strategy','⚡',
      'Balance a small neighbourhood power network by assigning six appliance loads to three feeder circuits.',
      'Tap an appliance card, then tap a feeder to assign it. Keep every feeder below its capacity and keep the heaviest and lightest feeder within 3 kW. Certify each of three districts. You can reassign loads or undo your last assignment. Three unsafe certifications end the shift.'
    ],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const rounds=[
        {name:'RIVERSIDE CLINIC',loads:[['X-RAY',4],['VENTILATION',3],['AUTOCLAVE',2],['LIGHTS',2],['LAB FRIDGE',1],['NETWORK',1]],caps:[7,6,5]},
        {name:'MARKET ARCADE',loads:[['COLD STORE',5],['LIFT',4],['OVENS',3],['SIGNAGE',2],['PUMPS',2],['CASH DESK',1]],caps:[8,7,6]},
        {name:'NIGHT STATION',loads:[['PLATFORM HVAC',6],['ESCALATOR',4],['SIGNALS',3],['TICKET HALL',2],['CHARGERS',2],['SECURITY',1]],caps:[9,7,6]}
      ];
      const feeders=['FEEDER A','FEEDER B','FEEDER C'];
      const colors=['#72cdb4','#8ba9ed','#e9b36f'];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(m){
        m.round=0;m.assignments=Array(6).fill(-1);m.selected=-1;m.history=[];
        m.mistakes=0;m.score=0;m.timeLeft=120;m.elapsed=0;m.done=false;
        m.note='Tap an appliance, then choose a feeder.';
      }
      function totals(m){
        const sums=[0,0,0];
        m.assignments.forEach((f,i)=>{if(f>=0)sums[f]+=rounds[m.round].loads[i][1];});
        return sums;
      }
      function finish(m,won,message){m.done=true;api.finish(won,message);}
      function assign(m,feeder){
        if(m.done)return;
        if(m.selected<0){m.note='Choose an appliance card first.';return;}
        const item=m.selected,previous=m.assignments[item];
        if(previous===feeder){m.note='That appliance is already on this feeder.';return;}
        m.history.push({item,previous});
        m.assignments[item]=feeder;m.selected=-1;
        const sum=totals(m)[feeder];
        m.note=rounds[m.round].loads[item][0]+' routed to '+feeders[feeder]+'. Feeder load: '+sum+' kW.';
        api.beep(420+feeder*70);
      }
      function certify(m){
        if(m.done)return;
        if(m.assignments.some(f=>f<0)){m.note='Assign all six appliances before certification.';api.beep(180);return;}
        const sums=totals(m),caps=rounds[m.round].caps;
        const overload=sums.some((v,i)=>v>caps[i]);
        const spread=Math.max(...sums)-Math.min(...sums);
        if(!overload&&spread<=3){
          api.addScore(20);api.beep(700);
          if(m.round===rounds.length-1){finish(m,true,'All three districts are balanced. The neighbourhood grid is stable!');return;}
          m.round++;m.assignments=Array(6).fill(-1);m.selected=-1;m.history=[];
          m.note='District balanced. Next: '+rounds[m.round].name+'.';
        }else{
          m.mistakes++;api.beep(150);
          const bad=sums.findIndex((v,i)=>v>caps[i]);
          m.note=overload?feeders[bad]+' is overloaded. Move some demand.':'Feeder imbalance is '+spread+' kW. Keep the spread at 3 kW or less.';
          if(m.mistakes>=3)finish(m,false,'Three unsafe grid certifications. The dispatcher shift is over.');
        }
      }
      return {
        init(){
          const m=api.state;reset(m);
          api.controls([['CERTIFY LOADS','certify',true],['UNDO LAST','undo'],['RESTART','restart']]);
        },
        action(name){
          const m=api.state;if(m.done)return;
          if(name==='restart'){reset(m);return;}
          if(name==='certify'){certify(m);return;}
          if(name==='undo'){
            const last=m.history.pop();
            if(!last){m.note='Nothing to undo yet.';return;}
            m.assignments[last.item]=last.previous;m.selected=last.item;
            m.note='Last routing undone. Choose a feeder.';
          }
        },
        tap(x,y){
          const m=api.state;if(m.done)return;
          const round=rounds[m.round];
          if(y>=116&&y<=326){
            const col=x<180?0:1,row=clamp(Math.floor((y-116)/70),0,2);
            const index=row*2+col;
            if(x>=22&&x<=338){
              m.selected=index;
              const [name,kw]=round.loads[index];
              m.note=name+' · '+kw+' kW selected. Tap a feeder below.';
            }
            return;
          }
          if(y>=338&&y<=423){
            const feeder=x<120?0:x<240?1:2;
            assign(m,feeder);
          }
        },
        update(dt){
          const m=api.state;if(m.done)return;
          dt=clamp(Number(dt)||0,0,.25);m.elapsed+=dt;m.timeLeft=Math.max(0,m.timeLeft-dt);
          if(m.timeLeft<=0)finish(m,false,'The dispatch window closed before the network was balanced.');
        },
        timeout(){const m=api.state;if(!m.done)finish(m,false,'The dispatch window closed before the network was balanced.');},
        draw(){
          const m=api.state,round=rounds[m.round],sums=totals(m);
          base('#142438');R(0,0,360,450,'#142438');
          T('GRID LOAD DISPATCH',180,29,20,U.yellow);
          T('DISTRICT '+(m.round+1)+'/3  ·  MISSES '+m.mistakes+'/3',180,54,11,U.white);
          T(round.name,180,79,12,U.mint);
          T('TIME '+Math.ceil(m.timeLeft)+'s',180,96,9,U.yellow);
          round.loads.forEach(([name,kw],i)=>{
            const col=i%2,row=Math.floor(i/2),x=col?190:20,y=111+row*70;
            const assigned=m.assignments[i],active=m.selected===i;
            R(x,y,150,60,active?'#425b72':'#263d55',10);
            R(x+7,y+8,6,44,assigned<0?'#7c91a8':colors[assigned],3);
            T(name,x+81,y+25,10,U.white);
            T(kw+' kW'+(assigned>=0?'  → '+String.fromCharCode(65+assigned):''),x+81,y+44,11,assigned>=0?colors[assigned]:U.yellow);
          });
          T('ASSIGN TO A FEEDER',180,337,11,U.muted);
          feeders.forEach((name,i)=>{
            const x=8+i*116,load=sums[i],cap=round.caps[i],over=load>cap;
            R(x,350,108,70,over?'#70424a':'#29465a',10);
            T(name,x+54,367,10,U.white);
            T(load+'/'+cap+' kW',x+54,388,14,over?U.pink:colors[i]);
            R(x+12,400,84,6,'#162b3c',3);
            R(x+12,400,84*Math.min(1,load/cap),6,over?U.pink:colors[i],3);
          });
          R(24,428,312,17,'#263d55',7);
          T(m.note,180,439,9,U.white);
        }
      };
    }
  );
})();
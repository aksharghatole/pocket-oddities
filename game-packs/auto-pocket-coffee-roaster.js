/* Pocket Coffee Roaster — profile-driven roast control with heat and airflow balancing. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Coffee Roaster','strategy','☕','Roast three small-batch coffees by matching each bean profile’s heat and airflow.','Read the roast card, set the heat and airflow, then start the drum. Match both settings to finish each batch without wasting the beans.'],
    api => {
      const {base,R,T,O}=api.art, U=api.colors;
      const orders=[
        {name:'HIGHLAND LIGHT',heat:2,air:4,duration:2.5,tag:'Citrus · floral'},
        {name:'CARAMEL MEDIUM',heat:3,air:3,duration:3,tag:'Toffee · balanced'},
        {name:'NIGHT MARKET DARK',heat:4,air:2,duration:3.5,tag:'Cocoa · bold'}
      ];
      function restart(m){
        m.heat=3;m.air=3;m.order=0;m.active=false;m.progress=0;
        m.remaining=100;m.rejects=0;m.roastCount=0;m.note='Set the roast profile, then start the drum.';
        m.elapsed=0;m.score=0;m.ended=false;
      }
      return {
        init(){
          const m=api.state;restart(m);
          api.controls([
            ['HEAT −','heat-down'],['HEAT +','heat-up'],
            ['AIR −','air-down'],['AIR +','air-up'],
            ['START ROAST','roast'],['RESTART','restart']
          ]);
        },
        action(name){
          const m=api.state;
          if(name==='restart'){restart(m);return;}
          if(m.ended)return;
          if(name==='heat-down'&&!m.active)m.heat=Math.max(1,m.heat-1);
          if(name==='heat-up'&&!m.active)m.heat=Math.min(5,m.heat+1);
          if(name==='air-down'&&!m.active)m.air=Math.max(1,m.air-1);
          if(name==='air-up'&&!m.active)m.air=Math.min(5,m.air+1);
          if(name==='roast'&&!m.active){
            const order=orders[m.order];
            if(m.heat!==order.heat||m.air!==order.air){
              m.rejects++;m.note='Profile mismatch. Adjust heat and airflow before roasting.';
              api.beep(170);
              if(m.rejects>=3)api.finish(false,'Three batches were wasted. Check both roast settings before starting.');
              return;
            }
            m.active=true;m.progress=0;m.note='Drum spinning · hold the profile steady.';
          }
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          const step=Math.max(0,Math.min(.25,dt||0));
          m.remaining=Math.max(0,m.remaining-step);
          if(m.active){
            const order=orders[m.order];
            m.progress+=step;
            if(m.progress>=order.duration){
              m.active=false;m.progress=0;m.roastCount++;api.addScore(20);
              if(m.order===orders.length-1){
                api.finish(true,'Three balanced batches, three beautiful roasts. The café is ready to open!');
                return;
              }
              m.order++;m.note='Batch complete. Read the next bean profile.';
            }
          }
          if(m.remaining<=0)api.finish(false,'The roasting shift ended before all three batches were ready.');
        },
        draw(){
          const m=api.state,order=orders[m.order];
          base('#211b25');
          T('POCKET COFFEE ROASTER',180,37,19,U.yellow);
          T(m.ended?'SHIFT COMPLETE':order.name,180,68,14,U.white);
          R(25,91,310,104,'#382b34',15);
          T('BEAN PROFILE',180,112,10,U.muted);
          T(order.tag,180,137,17,U.mint);
          T('HEAT  '+order.heat+' / 5     AIRFLOW  '+order.air+' / 5',180,171,12,U.white);
          R(34,218,292,104,'#493641',15);
          O(180,268,40,'#b87948');
          O(180,268,29,'#39252a');
          T(m.active?'ROASTING':'DRUM',180,273,13,U.white);
          R(54,315,252,9,'#594b58',5);
          R(54,315,252*(m.active?m.progress/order.duration:0),9,U.orange||'#f2a65a',5);
          T('HEAT  '+m.heat+'     AIRFLOW  '+m.air,180,356,16,U.yellow);
          T(m.active?'BATCH '+(m.order+1)+' · '+Math.floor(m.progress/order.duration*100)+'%':'BATCH '+(m.order+1)+' OF 3',180,384,13,U.mint);
          T('WASTED '+m.rejects+'/3   ·   TIME '+Math.ceil(m.remaining)+'s',180,409,12,U.white);
          T(m.note,180,438,10,U.muted);
        }
      };
    }
  );
})();

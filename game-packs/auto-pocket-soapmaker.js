/* Pocket Soapmaker — formulate, trace and pour three small-batch soaps. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Soapmaker','strategy','🧼','Run a tiny cold-process soap studio: balance oils, lye strength and pour temperature for three customer recipes.','Read each order, cycle the oil blend, lye strength and batch temperature, then pour. Match all three settings to save the batch. Three ruined batches or the 100-second studio timer ends the shift.'],
    api => {
      const {base,R,O,T}=api.art, U=api.colors;
      const orders=[
        {name:'GENTLE OAT BAR',oil:2,lye:0,temp:0,oilName:'Olive-rich',lyeName:'29% · mild',tempName:'38°C · cool'},
        {name:'HARDWARE SCRUB BAR',oil:1,lye:2,temp:2,oilName:'Balanced',lyeName:'33% · firm',tempName:'42°C · warm'},
        {name:'SHEA COMFORT BAR',oil:0,lye:1,temp:1,oilName:'Shea-rich',lyeName:'31% · creamy',tempName:'40°C · steady'}
      ];
      const oils=['Shea-rich','Olive-rich','Balanced'];
      const lyes=['29% · mild','31% · creamy','33% · firm'];
      const temps=['38°C · cool','40°C · steady','42°C · warm'];
      return {
        init(){
          const m=api.state;
          m.t=100;m.elapsed=0;m.score=0;m.order=0;m.mistakes=0;
          m.oil=0;m.lye=0;m.temp=0;m.note='Set all three dials, then pour.';
          m.last='';m.ended=false;
          api.controls([['OIL BLEND','oil'],['LYE STRENGTH','lye'],['BATCH TEMP','temp'],['POUR SOAP','pour',true]]);
        },
        action(name){
          const m=api.state;
          if(m.ended)return;
          if(name==='oil'){m.oil=(m.oil+1)%3;m.note='Oil blend: '+oils[m.oil];return;}
          if(name==='lye'){m.lye=(m.lye+1)%3;m.note='Lye strength: '+lyes[m.lye];return;}
          if(name==='temp'){m.temp=(m.temp+1)%3;m.note='Batch temperature: '+temps[m.temp];return;}
          if(name!=='pour')return;
          const p=orders[m.order];
          if(m.oil===p.oil&&m.lye===p.lye&&m.temp===p.temp){
            api.addScore(20);m.last='GOOD TRACE · BATCH SAVED';m.order++;
            if(m.order===orders.length){m.ended=true;api.finish(true,'Three clean batches! Your soap studio earned 60 points.');return;}
            m.oil=0;m.lye=0;m.temp=0;m.note='Next order: '+orders[m.order].name;
          }else{
            m.mistakes++;m.last='FALSE TRACE · CHECK THE ORDER';
            m.note='That batch separated. Adjust the dials and try again.';
            api.beep(170);
            if(m.mistakes>=3){m.ended=true;api.finish(false,'Three batches separated. Recheck the recipe card and try again.');}
          }
        },
        timeout(){const m=api.state;if(!m.ended){m.ended=true;api.finish(false,'The studio timer ran out before the orders were finished.');}},
        draw(){
          const m=api.state,p=orders[Math.min(m.order,orders.length-1)];
          base('#202b32');
          T('POCKET SOAPMAKER',180,34,20,U.yellow);
          T('COLD-PROCESS STUDIO',180,57,11,U.mint);
          R(22,78,316,92,'#34444b',14);
          T('CUSTOMER ORDER '+Math.min(m.order+1,3)+' / 3',180,98,11,U.mint);
          T(p.name,180,123,18,U.white);
          T('OIL  '+p.oilName+'   ·   LYE  '+p.lyeName,180,145,10,U.yellow);
          T('TEMP  '+p.tempName,180,160,10,U.yellow);
          const cards=[['OIL BLEND',oils[m.oil],m.oil],['LYE STRENGTH',lyes[m.lye],m.lye],['BATCH TEMP',temps[m.temp],m.temp]];
          cards.forEach((c,i)=>{
            const y=190+i*58;
            R(28,y,304,48,'#40535a',10);
            T(c[0],43,y+16,10,U.mint,'left');
            T(c[1],43,y+35,15,U.white,'left');
            for(let j=0;j<3;j++)O(294+j*13,y+24,4,j===c[2]?U.yellow:'#718087');
          });
          R(28,372,304,42,'#34444b',10);
          T('SAVED '+m.score+' / 60     SPOILED '+m.mistakes+' / 3',180,398,11,U.white);
          T(m.last||m.note,180,439,10,m.mistakes?U.yellow:U.muted);
        }
      };
    }
  );
})();

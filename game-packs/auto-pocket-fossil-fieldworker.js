/* Pocket Fossil Fieldworker — choose a safe tool and pressure to expose each fossil layer. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fossil Fieldworker','puzzle','🦴','Carefully excavate three fossils without damaging their delicate surfaces.','Each layer shows its sediment. Choose the matching tool and pressure, then clear it. Loose sediment needs a soft brush at light pressure; compact clay needs a pick at firm pressure; limestone needs a pick at light pressure. Three damaged layers end the dig.'],
    api => {
      const {base,R,O,T}=api.art, U=api.colors;
      const digs=[
        {name:'AMMONITE',layers:[['LOOSE SEDIMENT','brush','light'],['COMPACT CLAY','pick','firm'],['LIMESTONE','pick','light']]},
        {name:'TRILOBITE',layers:[['COMPACT CLAY','pick','firm'],['LOOSE SEDIMENT','brush','light'],['LIMESTONE','pick','light']]},
        {name:'FERN IMPRESSION',layers:[['LIMESTONE','pick','light'],['COMPACT CLAY','pick','firm'],['LOOSE SEDIMENT','brush','light']]}
      ];
      const toolLabel={brush:'SOFT BRUSH',pick:'MICRO PICK'};
      const pressureLabel={light:'LIGHT',firm:'FIRM'};
      function controls(){
        api.controls([
          ['SOFT BRUSH','tool-brush'],['MICRO PICK','tool-pick'],
          ['LIGHT PRESSURE','pressure-light'],['FIRM PRESSURE','pressure-firm'],
          ['CLEAR LAYER','clear',true]
        ]);
      }
      function current(m){return digs[m.specimen].layers[m.layer];}
      function completeLayer(m){
        m.layer++;
        if(m.layer===3){
          api.addScore(20);
          m.note=digs[m.specimen].name+' safely exposed!';
          m.specimen++;
          m.layer=0;
          if(m.specimen===digs.length){
            api.finish(true,'All three fossils recovered intact. Excellent fieldwork!');
            return;
          }
          m.note='New specimen: '+digs[m.specimen].name+'. Read the sediment before clearing.';
        }else{
          m.note='Layer cleared cleanly. One layer deeper.';
        }
      }
      return {
        init(){
          const m=api.state;
          m.t=120;m.specimen=0;m.layer=0;m.tool='brush';m.pressure='light';
          m.misses=0;m.note='Inspect the first sediment layer.';m.lastAction='';
          controls();
        },
        action(name){
          const m=api.state;
          if(m.ended||m.specimen>=digs.length)return;
          if(name==='tool-brush'){m.tool='brush';m.note='Soft brush selected.';return;}
          if(name==='tool-pick'){m.tool='pick';m.note='Micro pick selected.';return;}
          if(name==='pressure-light'){m.pressure='light';m.note='Light pressure selected.';return;}
          if(name==='pressure-firm'){m.pressure='firm';m.note='Firm pressure selected.';return;}
          if(name!=='clear')return;
          const target=current(m);
          if(m.tool===target[1]&&m.pressure===target[2]){
            m.lastAction='CLEAN';completeLayer(m);
          }else{
            m.misses++;m.lastAction='DAMAGE';
            m.note='Too much force or the wrong tool. Re-read the layer.';
            api.beep?.(160);
            if(m.misses>=3)api.finish(false,'Three layers were damaged. Slow down and match tool and pressure to the sediment.');
          }
        },
        tap(x,y){
          if(y>365)this.action('clear');
        },
        timeout(){
          const m=api.state;
          if(!m.ended)api.finish(false,'The field session ended before all fossils were recovered.');
        },
        draw(){
          const m=api.state,dig=digs[Math.min(m.specimen,2)],layer=dig.layers[Math.min(m.layer,2)];
          base('#202b36');
          T('POCKET FOSSIL FIELDWORKER',180,38,17,U.yellow);
          T('SPECIMEN '+Math.min(m.specimen+1,3)+' / 3 · '+dig.name,180,69,12,U.white);
          R(30,96,300,174,'#344653',18);
          R(48,119,264,126,'#8c7657',12);
          O(180,181,42,'#6e5b43');
          O(180,181,29,'#b79b6e');
          T(m.specimen>=3?'RECOVERED':layer[0],180,137,12,U.white);
          T(m.specimen>=3?'':('LAYER '+(m.layer+1)+' / 3'),180,229,11,U.yellow);
          R(30,287,300,72,'#344653',14);
          T('TOOL: '+toolLabel[m.tool],105,312,12,m.tool==='brush'?U.mint:U.yellow);
          T('PRESSURE: '+pressureLabel[m.pressure],245,312,12,m.pressure==='light'?U.mint:U.orange);
          T('BEST MATCH: '+(m.specimen<3?(layer[1]==='brush'?'SOFT BRUSH':'MICRO PICK')+' · '+(layer[2]==='light'?'LIGHT':'FIRM'):'DONE'),180,340,11,U.white);
          T(m.note,180,387,11,m.misses>=2?U.orange:U.white);
          T('FOSSILS '+m.score+'/60   ·   DAMAGE '+m.misses+'/3',180,430,12,U.yellow);
          if(m.lastAction==='CLEAN')T('✓ CLEAN LAYER',180,408,10,U.mint);
          if(m.lastAction==='DAMAGE')T('! SPECIMEN AT RISK',180,408,10,U.orange);
        }
      };
    }
  );
})();

/* Pocket Moonlit Menagerie — find a quiet, comfortable moon-garden for every creature. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Moonlit Menagerie',
    'puzzle',
    '🦉',
    'Settle five nocturnal visitors into the moon-garden plots that fit their needs.',
    'Tap a creature, then a plot. Each creature needs the two listed habitat traits. A plot holds one visitor. Place all five in fitting plots before the moon timer runs out; tap an occupied plot to move its creature back.'
  ], api => {
    const {base,R,O,T,panel}=api.art;
    const traits=['GLOW','MIST','HOLLOW','REED','MOSS'];
    const plots=[
      {name:'LANTERN FERN', traits:['GLOW','MOSS'], color:'#e6bf72'},
      {name:'MIST POOL', traits:['MIST','REED'], color:'#83c9d6'},
      {name:'OLD OAK', traits:['HOLLOW','MOSS'], color:'#a9c78a'},
      {name:'REED COVE', traits:['REED','GLOW'], color:'#93b4df'},
      {name:'CLOUD CAVE', traits:['MIST','HOLLOW'], color:'#b8a4e2'}
    ];
    const guests=[
      {name:'MOSS OWL', glyph:'◉', needs:['HOLLOW','MOSS']},
      {name:'LANTERN MOTH', glyph:'✦', needs:['GLOW','REED']},
      {name:'REED FROG', glyph:'●', needs:['MIST','REED']},
      {name:'CLOUD BAT', glyph:'◌', needs:['MIST','HOLLOW']},
      {name:'FERN SNAIL', glyph:'◔', needs:['GLOW','MOSS']}
    ];
    const state=()=>api.state;
    function removeFromPlot(plot){
      const m=state(), guest=m.slots[plot];
      if(guest===null)return;
      m.slots[plot]=null;m.placed[guest]=false;
    }
    function choosePlot(plot){
      const m=state();
      if(m.ended||plot<0||plot>=plots.length)return;
      if(m.slots[plot]!==null){removeFromPlot(plot);m.note='Visitor returned to the moonlit path.';api.beep(280);return;}
      if(m.selected===null){m.note='Choose a visitor first.';api.beep(190);return;}
      const guest=m.selected, needs=guests[guest].needs;
      if(!needs.every(trait=>plots[plot].traits.includes(trait))){m.note=guests[guest].name+' needs '+needs.join(' + ')+'.';api.beep(180);return;}
      m.slots[plot]=guest;m.placed[guest]=true;m.selected=null;
      api.addScore(10);api.beep(420+plot*45);
      const remaining=m.placed.filter(value=>!value).length;
      m.note=remaining===0?'Every visitor found a restful plot.':'A perfect fit! '+remaining+' visitor'+(remaining===1?'':'s')+' still wandering.';
      if(remaining===0)api.finish(true,'The whole moon-garden settles into a peaceful hush.');
    }
    return {
      init(){
        Object.assign(state(),{t:70,selected:null,slots:Array(plots.length).fill(null),placed:Array(guests.length).fill(false),ended:false,note:'Tap a wandering visitor to read its habitat needs.'});
        api.controls([['UNSELECT','clear']]);
      },
      action(name){if(name==='clear'&&!state().ended){state().selected=null;state().note='Visitor unselected.';}},
      tap(x,y){
        const m=state();if(m.ended)return;
        if(y>=90&&y<236){const index=Math.floor((y-90)/29);if(index<0||index>=guests.length)return;
          if(m.placed[index]){m.note='That visitor is already resting. Tap its plot to move it.';return;}
          m.selected=m.selected===index?null:index;
          m.note=m.selected===null?'Visitor unselected.':guests[index].name+' needs '+guests[index].needs.join(' + ')+'.';
          api.beep(m.selected===null?230:360);return;
        }
        if(y>=260&&y<424){const index=Math.floor((y-260)/32);choosePlot(index);}
      },
      update(dt){const m=state();if(!m.ended){m.t=Math.max(0,m.t-dt);if(m.t===0)api.finish(false,'Dawn arrived before everyone found a safe plot.');}},
      draw(){
        const m=state();base('#121a2c');R(0,0,360,450,'#121a2c');
        T('MOONLIT MENAGERIE',180,28,19,'#f3d798');
        T('NIGHT '+Math.ceil(m.t)+'s  ·  RESTING '+m.placed.filter(Boolean).length+'/5',180,54,10,'#9dc9d1');
        panel(22,68,316,174,'#202c42');
        T('WANDERING VISITORS',180,84,10,'#b7c6d6');
        guests.forEach((guest,index)=>{
          const y=105+index*27,active=m.selected===index;
          R(34,y-12,292,22,active?'#42516c':'#29364d',5);
          O(49,y-1,7,active?'#f3d798':m.placed[index]?'#84c6aa':'#95a8c3');
          T(guest.glyph,49,y,9,'#162137');
          T(guest.name,68,y+2,9,active?'#f3d798':m.placed[index]?'#89d2ad':'#e2e8ed');
          T(guest.needs.join(' + '),249,y+2,8,'#bdcadd');
          if(m.placed[index])T('RESTING',301,y+2,6,'#91d5ae');
        });
        T('MOON-GARDEN PLOTS',180,258,11,'#f3d798');
        plots.forEach((plot,index)=>{
          const y=278+index*30,guest=m.slots[index];
          R(28,y-12,304,25,guest===null?'#25344a':'#334357',6);
          O(46,y,7,plot.color);
          T(plot.name,64,y+3,9,'#f0e9d9');
          T(plot.traits.join(' · '),174,y+3,8,'#b6c8d2');
          T(guest===null?'EMPTY':guests[guest].glyph+' '+guests[guest].name,275,y+3,8,guest===null?'#72879e':'#9ad7ba');
        });
        panel(22,434,316,12,'#202c42');
        T(m.note,180,443,8,m.note.includes('needs')?'#f1b58f':'#c8d4df');
      }
    };
  });
})();

/* Pocket Pumpkin Carver — follow the stencil and make a face one careful cut at a time. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pumpkin Carver','weird','🎃','Carve four tiny jack-o’-lanterns from their stencils.','Read the glowing stencil and tap the matching cut: EYES, NOSE, or GRIN. Four clean cuts finish the pumpkin. Three stray cuts ruin the harvest.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const cuts=[
        {name:'EYES',mark:'••',color:'#ffe18a'},
        {name:'GRIN',mark:'⌣',color:'#b5f0a6'},
        {name:'NOSE',mark:'◆',color:'#a7e5ef'},
        {name:'GRIN',mark:'⌣',color:'#b5f0a6'}
      ];
      function carve(name) {
        const s=api.state;
        if(s.ended)return;
        if(name===cuts[s.cut].name) {
          s.done.push(name);s.cut++;api.addScore(25);api.beep(520+s.cut*60);
          s.note='Clean cut! Follow the next stencil.';
          if(s.cut===cuts.length)api.finish(true,'A bright little lantern, carved without a single slip!');
        } else {
          s.slips++;api.beep(145);s.note='Oops, stray cut · '+s.slips+'/3.';
          if(s.slips>=3)api.finish(false,'Three stray cuts split the pumpkin shell.');
        }
      }
      return {
        init() {
          const s=api.state;
          s.t=60;s.cut=0;s.slips=0;s.done=[];s.note='Carve only the glowing feature.';
          api.controls([['EYES','eyes',true],['NOSE','nose',true],['GRIN','grin',true]]);
        },
        action(name){if(name==='eyes')carve('EYES');if(name==='nose')carve('NOSE');if(name==='grin')carve('GRIN');},
        timeout(){if(!api.state.ended)api.finish(false,'The candle went out before the carving was finished.');},
        draw() {
          const s=api.state,cutsLeft=Math.min(s.cut,cuts.length-1),goal=cuts[cutsLeft];
          base('#211a2b');
          T('POCKET PUMPKIN CARVER',180,34,20,'#ffe5ba');
          T('CUT '+s.cut+'/4     SLIPS '+s.slips+'/3',180,66,12,'#ecd9c8');
          R(43,103,274,246,'#392b37',20);
          O(180,222,86,'#e88b3f');
          O(151,196,18,'#f3b45e');O(209,196,18,'#f3b45e');
          if(s.done.includes('EYES')){O(151,197,9,'#30243a');O(209,197,9,'#30243a');}
          if(s.done.includes('NOSE'))T('◆',180,225,27,'#30243a');
          if(s.done.filter(x=>x==='GRIN').length>0){L(145,255,165,271,'#30243a',5);L(165,271,180,274,'#30243a',5);L(180,274,196,271,'#30243a',5);L(196,271,215,255,'#30243a',5);}
          if(s.cut<cuts.length) {
            R(71,119,218,48,'#263541',13);
            T('STENCIL: '+goal.name,180,143,18,goal.color);
          } else T('LANTERN READY',180,143,18,'#ffe18a');
          L(165,139,172,120,'#6a9c55',6);L(172,120,195,117,'#6a9c55',6);
          T(s.note,180,377,11,'#f3eaf0');
          T('Slow hands · bright pumpkin',180,411,11,'#cbbbd0');
        }
      };
    }
  );
})();

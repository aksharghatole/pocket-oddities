/* Pocket Apology Bureau — mend tiny surreal grievances with thoughtful replies. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Apology Bureau','weird','📝','Hear three impossible complaints and choose the response that actually helps.','Read each tiny grievance and choose a helpful reply: own the problem, make it personal, or redirect kindly. A thoughtful answer earns trust; dismissive answers use up patience. Resolve all three callers before the desk closes.'],
    api=>{
      const {base,R,T}=api.art,C=api.colors;
      const callers=[
        {name:'MRS. LUNE',issue:'The moon keeps spilling silver light into my soup.',hint:'Own the mess and offer a practical fix.',answer:'own'},
        {name:'MR. TICK',issue:'My clock charged me for a sixty-first second.',hint:'Acknowledge the exact thing that went wrong.',answer:'redirect'},
        {name:'THE MIRROR',issue:'My reflection waved before I did.',hint:'Make the strange visitor feel heard.',answer:'personal'}
      ];
      function finishAnswer(choice){
        const s=api.state;
        if(s.ended)return;
        const caller=callers[s.level-1];
        if(choice===caller.answer){
          s.note='That helped. The caller leaves a little lighter.';
          s.trust++;
          api.addScore(30);
          api.beep(620);
          if(s.level===callers.length){api.finish(true,'Three callers heard a real apology. The bureau closes with trust intact.');return;}
          s.level++;
          return;
        }
        s.mistakes++;
        s.note='That reply missed the heart of it. Try listening again.';
        api.beep(180);
        if(s.mistakes>=3)api.finish(false,'Three replies missed the mark. The waiting room emptied.');
      }
      return {
        init(){
          const s=api.state;s.level=1;s.mistakes=0;s.trust=0;s.t=90;s.note='Every strange complaint deserves a real answer.';
          api.controls([['A · Own the problem','own',true],['B · Make it personal','personal',true],['C · Redirect kindly','redirect',true]]);
        },
        action(name){if(['own','personal','redirect'].includes(name))finishAnswer(name);},
        timeout(){if(!api.state.ended)api.finish(false,'The desk closed before every caller felt heard.');},
        draw(){
          const s=api.state,c=callers[s.level-1];
          base('#20202c');
          T('POCKET APOLOGY BUREAU',180,30,17,C.yellow);
          T('CALLER '+s.level+' / '+callers.length+'     TRUST '+s.trust+'     MISSES '+s.mistakes+'/3',180,58,10,C.mint);
          R(24,82,312,145,'#323243',12);
          T(c.name,180,107,15,C.yellow);
          T('“'+c.issue+'”',180,145,13,C.white);
          T(c.hint,180,179,11,C.mint);
          R(24,245,312,102,'#292938',12);
          T('A little desk rule:',180,270,11,C.muted);
          T('Listen first. Repair what you can.',180,298,13,C.white);
          T('A  OWN IT     B  PERSONAL     C  REDIRECT',180,372,11,C.yellow);
          T(s.note,180,415,10,C.white);
          T('Choose a reply below',180,438,10,C.muted);
        }
      };
    }
  );
})();

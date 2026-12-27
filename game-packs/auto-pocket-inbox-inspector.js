/* Pocket Inbox Inspector — investigate sender, link and message clues before deciding. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Inbox Inspector','puzzle','📨','Protect a small community inbox by inspecting suspicious messages before you report or trust them.','Inspect all three clues on each message: sender, link destination and message wording. The trusted domains are maple-library.example and cloudnote.example. Report phishing or mark a legitimate message safe. Three wrong decisions end the shift.'],
    api => {
      const {base,R,T}=api.art;
      const trusted=['maple-library.example','cloudnote.example'];
      const messages=[
        {subject:'Delivery exception',sender:'billing@parcel-help.example',link:'parcel-help.example/pay',body:'Pay a redelivery fee within 20 minutes.',phish:true},
        {subject:'Your library hold is ready',sender:'holds@maple-library.example',link:'maple-library.example/holds',body:'Your book is ready. No payment or password needed.',phish:false},
        {subject:'Storage account warning',sender:'security@cloudnote-alert.example',link:'cloudnote-verify.example/sign-in',body:'Account closes in 10 minutes. Re-enter your password.',phish:true}
      ];
      function reset(s){
        s.round=0;s.mistakes=0;s.score=0;s.elapsed=0;s.t=105;s.ended=false;
        s.seen=[false,false,false];s.note='Inspect the sender, link and message before deciding.';
      }
      function inspect(s,index){
        if(s.ended||index<0||index>2)return;
        s.seen[index]=true;
        const labels=['Sender inspected. Check whether the domain is trusted.','Link inspected. Compare its host with the trusted domains.','Message inspected. Look for pressure, payment or password requests.'];
        s.note=labels[index];
        api.beep(390+index*65);
      }
      function decide(s,report){
        if(s.ended)return;
        if(!s.seen.every(Boolean)){s.note='Inspect all three clues before making a decision.';return;}
        const message=messages[s.round];
        if(report===message.phish){
          api.addScore(20);api.beep(640+s.round*40);
          if(s.round===messages.length-1){api.finish(true,'Three messages handled correctly. The community inbox is safe!');return;}
          s.round++;s.seen=[false,false,false];s.note='Correct decision. A new message has arrived.';
        }else{
          s.mistakes++;api.beep(150);
          s.note='That decision was unsafe. Review the clues and try again · '+s.mistakes+'/3 mistakes.';
          if(s.mistakes>=3)api.finish(false,'Three unsafe inbox decisions. The phishing crew got through.');
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['INSPECT SENDER','inspect-sender',true],
            ['INSPECT LINK','inspect-link',true],
            ['INSPECT MESSAGE','inspect-message',true],
            ['REPORT PHISH','report',true],
            ['MARK SAFE','safe',true],
            ['RESTART','restart',false]
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='inspect-sender')inspect(s,0);
          else if(name==='inspect-link')inspect(s,1);
          else if(name==='inspect-message')inspect(s,2);
          else if(name==='report')decide(s,true);
          else if(name==='safe')decide(s,false);
        },
        tap(x,y){
          const s=api.state;if(s.ended)return;
          if(y>=170&&y<225)inspect(s,0);
          else if(y>=235&&y<290)inspect(s,1);
          else if(y>=300&&y<355)inspect(s,2);
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The inbox shift ended before all messages were checked.');},
        draw(){
          const s=api.state,m=messages[Math.min(s.round,messages.length-1)];
          base('#172538');
          T('POCKET INBOX INSPECTOR',180,29,18,'#f4dfa4');
          T('MESSAGE '+(s.round+1)+'/3   ·   MISTAKES '+s.mistakes+'/3',180,55,11,'#b8d9d2');
          R(19,76,322,63,'#2a4056',11);
          T('TRUSTED DOMAINS',180,94,9,'#9cc9c4');
          T(trusted.join('  ·  '),180,119,10,'#ffffff');
          R(19,148,322,219,'#26394f',13);
          T('SUBJECT  ·  '+m.subject,180,169,12,'#f4dfa4');
          const rows=[
            {y:185,label:'1  SENDER',value:m.sender},
            {y:247,label:'2  LINK DESTINATION',value:m.link},
            {y:309,label:'3  MESSAGE WORDING',value:m.body}
          ];
          rows.forEach((row,i)=>{
            R(29,row.y,302,55,s.seen[i]?'#355c5a':'#1b2b40',8);
            T(row.label,43,row.y+16,9,s.seen[i]?'#a7e4cb':'#d8c99e');
            T(s.seen[i]?row.value:'Tap INSPECT '+['SENDER','LINK','MESSAGE'][i]+' to reveal',180,row.y+38,10,s.seen[i]?'#ffffff':'#92a5b9');
          });
          const count=s.seen.filter(Boolean).length;
          R(29,379,302,27,'#2a4056',7);
          T(count===3?'ALL CLUES CHECKED · MAKE YOUR DECISION':'CLUES INSPECTED '+count+'/3',180,397,10,count===3?'#a7e4cb':'#d8c99e');
          T(s.note,180,430,9,'#ffffff');
        }
      };
    }
  );
})();

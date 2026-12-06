/* Pocket Timezone Courier — deliver four messages in real-world departure order. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Timezone Courier','puzzle','🌐','Four messages are stamped with local departure times. Convert each to UTC and dispatch them in true chronological order.','Tap the message that leaves next in UTC. The local clock and UTC offset are shown on every card. Deliver four messages in each of three rounds; three out-of-order dispatches end the shift.'],
    api => {
      const {base,R,O,T}=api.art,U=api.colors;
      const rounds=[
        [
          {city:'DELHI',time:'12:45',offset:330,label:'UTC+05:30'},
          {city:'NEW YORK',time:'02:20',offset:-240,label:'UTC−04:00'},
          {city:'NAIROBI',time:'09:10',offset:180,label:'UTC+03:00'},
          {city:'REYKJAVIK',time:'06:40',offset:0,label:'UTC+00:00'}
        ],
        [
          {city:'TOKYO',time:'23:20',offset:540,label:'UTC+09:00'},
          {city:'HONOLULU',time:'03:10',offset:-600,label:'UTC−10:00'},
          {city:'CAIRO',time:'16:30',offset:120,label:'UTC+02:00'},
          {city:'DENVER',time:'07:45',offset:-360,label:'UTC−06:00'}
        ],
        [
          {city:'AUCKLAND',time:'14:05',offset:780,label:'UTC+13:00'},
          {city:'LISBON',time:'11:50',offset:0,label:'UTC+00:00'},
          {city:'LOS ANGELES',time:'04:30',offset:-480,label:'UTC−08:00'},
          {city:'KATHMANDU',time:'18:20',offset:345,label:'UTC+05:45'}
        ]
      ];
      const palette=['#f2a36f','#70c9ae','#a89be8','#edcb72'];
      const utcMinutes=flight=>{
        const [h,m]=flight.time.split(':').map(Number);
        return h*60+m-flight.offset;
      };
      const startRound=m=>{
        m.cards=rounds[m.round].map((flight,index)=>({...flight,index,done:false}));
        m.order=m.cards.map(f=>f.index).sort((a,b)=>utcMinutes(m.cards[a])-utcMinutes(m.cards[b]));
        m.next=0;
      };
      const pick=(m,index)=>{
        if(m.ended||m.cards[index]?.done)return;
        if(index===m.order[m.next]){
          m.cards[index].done=true;m.next++;m.note=m.cards[index].city+' dispatched in UTC order.';api.addScore(10);api.beep(460+m.next*45);
          if(m.next===4){
            m.round++;
            if(m.round===rounds.length)api.finish(true,'All twelve messages reached the right clock before their windows closed.');
            else{m.level=m.round+1;startRound(m);m.note='Next dispatch window: round '+(m.round+1)+'.';}
          }
        }else{
          m.mistakes++;m.note='That message is not next yet. Convert local time to UTC.';api.beep(160);
          if(m.mistakes>=3)api.finish(false,'Three messages left out of sequence. The dispatch windows closed.');
        }
      };
      return {
        init(){
          const m=api.state;m.t=90;m.round=0;m.mistakes=0;m.note='Find the earliest UTC departure.';
          startRound(m);
        },
        tap(x,y){
          const col=x<180?0:1,row=y<286?0:1,index=row*2+col;
          if(x<18||x>342||y<178||y>390)return;
          pick(api.state,index);
        },
        timeout(){api.finish(false,'The last dispatch window closed before all messages were sorted.')},
        draw(){
          const m=api.state;base('#17263a');
          T('TIMEZONE COURIER',180,35,20,U.white);
          T('ROUND '+(m.round+1)+' / 3   ·   NEXT '+(m.next+1)+' / 4',180,69,12,U.mint);
          T('DISPATCHED IN UTC ORDER',180,102,11,U.muted);
          m.cards.forEach((flight,i)=>{
            const col=i%2,row=Math.floor(i/2),x=24+col*160,y=148+row*120,done=flight.done;
            R(x,y,148,104,done?'#304b4b':'#263c50',12);
            R(x+7,y+8,5,88,palette[i],3);
            T(flight.city,x+80,y+27,11,done?U.mint:U.white);
            T(flight.time,x+80,y+56,22,done?U.mint:U.yellow);
            T(flight.label,x+80,y+82,11,U.muted);
            if(done)T('✓',x+132,y+12,12,U.mint);
          });
          T('OUT OF ORDER: '+m.mistakes+' / 3',180,406,13,m.mistakes?U.yellow:U.muted);
          T(m.note,180,434,10,U.white);
        }
      };
    }
  );
})();

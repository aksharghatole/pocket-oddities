/* Pocket Bookbinder — sew signatures, glue the spine, then case in each handmade book. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bookbinder','puzzle','📚','Bind three small books by choosing the right sewing structure, thread tension and spine adhesive.','Choose the binding style and thread tension, sew the signatures, apply the correct glue coats, then case in the cover. Complete three books for 60 points. Three spoiled bindings or the 120-second workshop timer ends the shift.'],
    api => {
      const {base,R,T,L}=api.art;
      const books=[
        {name:'POCKET ZINE',style:0,tension:2,glue:1,mark:'Z'},
        {name:'FIELD GUIDE',style:1,tension:3,glue:2,mark:'F'},
        {name:'POETRY FOLIO',style:2,tension:2,glue:3,mark:'P'}
      ];
      const styles=['SADDLE STITCH','KETTLE STITCH','LINK STITCH'];
      const controls=[
        ['STYLE PREV','style-prev',true],['STYLE NEXT','style-next',true],
        ['TENSION −','tension-down',true],['TENSION +','tension-up',true],
        ['GLUE −','glue-down',true],['GLUE +','glue-up',true],
        ['SEW SIGNATURES','sew',true],['GLUE SPINE','glue',true],['CASE IN','case-in',true]
      ];
      function clearBook(s){s.style=0;s.tension=1;s.glue=0;s.sewn=false;s.glued=false;}
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=120;s.level=1;
        s.book=0;s.mistakes=0;clearBook(s);
        s.note='Set the stitch, tension and glue before binding.';
      }
      function spoil(s,message){
        s.mistakes++;clearBook(s);s.note=message+' · '+s.mistakes+'/3 spoiled bindings';
        api.beep(165);
        if(s.mistakes>=3)api.finish(false,'Three bindings were spoiled. Reset the bindery and try again.');
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.book>=books.length)return;
        const b=books[s.book];
        if(name==='style-prev'||name==='style-next'||name==='tension-down'||name==='tension-up'||name==='glue-down'||name==='glue-up'){
          if(s.sewn){spoil(s,'Settings cannot change after sewing');return;}
          if(name==='style-prev')s.style=(s.style+styles.length-1)%styles.length;
          if(name==='style-next')s.style=(s.style+1)%styles.length;
          if(name==='tension-down')s.tension=api.helpers.clamp(s.tension-1,1,4);
          if(name==='tension-up')s.tension=api.helpers.clamp(s.tension+1,1,4);
          if(name==='glue-down')s.glue=api.helpers.clamp(s.glue-1,0,4);
          if(name==='glue-up')s.glue=api.helpers.clamp(s.glue+1,0,4);
          s.note=styles[s.style]+' · TENSION '+s.tension+' · GLUE '+s.glue;
        }else if(name==='sew'){
          if(s.sewn){spoil(s,'These signatures are already sewn');return;}
          if(s.style!==b.style||s.tension!==b.tension){spoil(s,'Stitch structure or thread tension is wrong');return;}
          s.sewn=true;s.note='Signatures sewn. Apply '+b.glue+' glue coat(s) to the spine.';api.beep(390);
        }else if(name==='glue'){
          if(!s.sewn){spoil(s,'Sew the signatures before gluing');return;}
          if(s.glued){spoil(s,'The spine is already glued');return;}
          if(s.glue!==b.glue){spoil(s,'The adhesive layer is too thin or too heavy');return;}
          s.glued=true;s.note='Spine set. Case in the cover to finish the book.';api.beep(470);
        }else if(name==='case-in'){
          if(!s.glued){spoil(s,'Glue the spine before casing in');return;}
          api.addScore(20);s.book++;s.level=s.book+1;
          if(s.book===books.length){api.finish(true,'Three sound bindings complete. The bindery is ready for its next edition!');return;}
          clearBook(s);s.note=books[s.book].name+' · prepare the next binding.';api.beep(620);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The bindery shift ended before the books were finished.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The bindery shift ended before the books were finished.');},
        draw(){
          const s=api.state,b=books[Math.min(s.book,books.length-1)];
          base('#202b37');
          R(0,0,360,450,'#202b37');
          T('POCKET BOOKBINDER',180,34,20,'#f1d9a6');
          T('BOOK '+Math.min(s.book+1,3)+' / 3 · '+b.name,180,60,11,'#b9d6d0');
          T('SPOILED '+s.mistakes+'/3',180,80,10,'#f0a6a6');
          R(28,99,304,181,'#344553',14);
          R(78,124,204,125,'#d8c29b',7);
          R(91,135,178,102,'#f5e9ce',4);
          R(170,135,20,102,'#8c5d42',2);
          for(let y=151;y<=221;y+=14)L(177,y,183,y,'#f4d9a6',2);
          R(84,121,192,7,'#a87952',3);
          T(b.mark,180,193,42,'#8b563c');
          T(s.sewn?(s.glued?'SPINE GLUED · READY TO CASE':'SIGNATURES SEWN'):'OPEN SIGNATURES',180,264,10,'#f1d9a6');
          R(28,296,304,78,'#344553',11);
          T('TARGET  '+styles[b.style],180,316,10,'#f1d9a6');
          T('TENSION '+b.tension+'  ·  GLUE '+b.glue+' COAT(S)',180,337,10,'#f1d9a6');
          T('SET  '+styles[s.style]+' · T'+s.tension+' · G'+s.glue,180,359,9,'#b9d6d0');
          R(28,389,304,34,'#465969',9);
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,411,12,'#fff0cf');
          T(s.note,180,444,9,'#d9e4df');
        }
      };
    }
  );
})();

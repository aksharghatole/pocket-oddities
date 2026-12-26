import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-screenprint-registration.js',import.meta.url),'utf8');
function boot(){
  let metadata, factory, buttons=[], outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,metadata,buttons,outcome:()=>outcome};
}
function align(g){
  const solve=[
    [['x-left',2],['y-down',1],['plate-1'],['x-right',1],['y-up',2],['plate-2'],['x-left',1],['y-up',1]],
    [['plate-0'],['x-right',2],['y-up',1],['plate-1'],['x-left',1],['y-down',2],['plate-2'],['x-left',2],['y-up',1]],
    [['plate-0'],['x-left',1],['y-up',2],['plate-1'],['x-right',2],['y-down',1],['plate-2'],['x-left',2],['y-down',2]]
  ];
  for(const round of solve){
    for(const [name,count=1] of round) for(let i=0;i<count;i++) g.game.action(name);
    g.game.action('proof');
  }
}
test('registers one puzzle pack and accessible plate controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Screenprint Registration','puzzle']);
  expect(g.buttons.map(b=>b[1])).toEqual(['plate-0','plate-1','plate-2','x-left','x-right','y-up','y-down','proof','restart']);
});
test('aligns all nine ink plates across three editions for 60 points',()=>{
  const g=boot();align(g);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.job).toBe(3);
});
test('rejects a proof while any plate remains misregistered',()=>{
  const g=boot();g.game.action('proof');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.job).toBe(0);
});
test('three bad proofs end the print shift',()=>{
  const g=boot();for(let i=0;i<3;i++)g.game.action('proof');
  expect(g.outcome()?.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});
test('nudges are bounded and selection changes the active plate',()=>{
  const g=boot();for(let i=0;i<8;i++)g.game.action('x-left');
  expect(g.state.offsets[0].x).toBe(-3);
  g.game.action('plate-2');g.game.action('y-down');
  expect(g.state.offsets[2].y).toBe(2);
});
test('restart restores the first edition and all offsets',()=>{
  const g=boot();g.game.action('proof');g.game.action('restart');
  expect(g.state.job).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.mistakes).toBe(0);expect(g.state.remaining).toBe(120);
  expect(g.state.offsets.map(p=>[p.x,p.y])).toEqual([[2,-1],[-1,2],[1,1]]);
});
test('timeout ends an unfinished edition',()=>{
  const g=boot();g.game.update(121);
  expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen can align plates and print all editions',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Screenprint Registration');
  await page.getByRole('button',{name:'Play Pocket Screenprint Registration',exact:true}).tap();
  const tap=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  const move=async(plate,ops)=>{await tap(plate);for(const [button,n=1] of ops)for(let i=0;i<n;i++)await tap(button);};
  await move('CYAN PLATE',[['X LEFT',2],['Y DOWN',1]]);
  await move('MAGENTA PLATE',[['X RIGHT',1],['Y UP',2]]);
  await move('YELLOW PLATE',[['X LEFT',1],['Y UP',1]]);
  await tap('PULL PROOF');
  await move('CYAN PLATE',[['X RIGHT',2],['Y UP',1]]);
  await move('MAGENTA PLATE',[['X LEFT',1],['Y DOWN',2]]);
  await move('YELLOW PLATE',[['X LEFT',2],['Y UP',1]]);
  await tap('PULL PROOF');
  await move('CYAN PLATE',[['X LEFT',1],['Y UP',2]]);
  await move('MAGENTA PLATE',[['X RIGHT',2],['Y DOWN',1]]);
  await move('YELLOW PLATE',[['X LEFT',2],['Y DOWN',2]]);
  await tap('PULL PROOF');
  await expect(page.locator('#score')).toHaveText('60');
});

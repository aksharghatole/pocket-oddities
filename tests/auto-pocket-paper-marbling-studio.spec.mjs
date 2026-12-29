import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-paper-marbling-studio.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,controls=[],outcome=null;
  const state={score:0,elapsed:0,ended:false};
  const api={state,colors:{},art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),
    controls(rows){controls=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return {metadata,game,state,controls,outcome:()=>outcome};
}
function lay(g,sequence){for(const ink of sequence)g.game.action('ink-'+ink);g.game.action('print');}
test('registers one marbling puzzle with touch-friendly ink and print controls',()=>{
  const g=boot();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Paper Marbling Studio','puzzle']);
  expect(g.controls.map(x=>x[1])).toEqual(['ink-0','ink-1','ink-2','ink-3','undo','print','restart']);
});
test('completes all three exact ink patterns for 60 points',()=>{
  const g=boot();
  lay(g,[0,2,1,3]);lay(g,[1,3,2,0]);lay(g,[3,0,2,1]);
  expect(g.state.print).toBe(3);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('rejects incomplete sheets without consuming a mistake',()=>{
  const g=boot();g.game.action('ink-0');g.game.action('print');
  expect(g.state.errors).toBe(0);expect(g.state.print).toBe(0);
});
test('undo removes only the latest ink drop',()=>{
  const g=boot();g.game.action('ink-0');g.game.action('ink-2');g.game.action('undo');
  expect(g.state.drops).toEqual([0]);
});
test('wrong sequence is rejected and can be corrected',()=>{
  const g=boot();lay(g,[0,1,2,3]);
  expect(g.state.errors).toBe(1);expect(g.state.print).toBe(0);
  g.game.action('restart');lay(g,[0,2,1,3]);
  expect(g.state.print).toBe(1);
});
test('three rejected sheets end the studio session',()=>{
  const g=boot();for(let i=0;i<3;i++)lay(g,[3,3,3,3]);
  expect(g.state.errors).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('restart resets score, timer, print index, drops and mistakes',()=>{
  const g=boot();lay(g,[0,2,1,3]);g.game.update(8);g.game.action('restart');
  expect(g.state.print).toBe(0);expect(g.state.drops).toEqual([]);
  expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends the session and blocks later ink input',()=>{
  const g=boot();g.game.update(121);g.game.action('ink-1');
  expect(g.outcome()?.won).toBe(false);expect(g.state.drops).toEqual([]);
});
test('320px Android touchscreen completes all three paper-marble prints',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paper Marbling Studio');
  await page.getByRole('button',{name:'Play Pocket Paper Marbling Studio',exact:true}).tap();
  const tapInk=async sequence=>{for(const ink of sequence)await page.getByRole('button',{name:['AZURE','CORAL','GOLD','VIOLET'][ink],exact:true}).tap();await page.getByRole('button',{name:'PRINT SHEET',exact:true}).tap();};
  await tapInk([0,2,1,3]);await tapInk([1,3,2,0]);await tapInk([3,0,2,1]);
  await expect(page.locator('#score')).toHaveText('60');
});

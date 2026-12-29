import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-rain-shadow-mapper.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null;
  const state={score:0,ended:false,elapsed:0};
  const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
    art:Object.fromEntries(['base','R','O','L','T'].map(name=>[name,()=>{}])),
    controls(rows){buttons=rows;},addScore(value=1){state.score+=value;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
test('registers the mapper and five touch controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Rain Shadow Mapper');
  expect(g.buttons().map(x=>x[0])).toEqual(['WEST SLOPE','EAST SLOPE','NORTH SLOPE','SOUTH SLOPE','RESTART']);
  expect(g.state.t).toBe(100);
});
test('three correct leeward slopes earn exactly 60 points',()=>{
  const g=boot();
  g.game.action('east');
  expect(g.state.score).toBe(20);expect(g.state.level).toBe(1);
  g.game.action('west');
  expect(g.state.score).toBe(40);expect(g.state.level).toBe(2);
  g.game.action('north');
  expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('incorrect slope records a miss without advancing',()=>{
  const g=boot();g.game.action('west');
  expect(g.state.errors).toBe(1);expect(g.state.level).toBe(0);expect(g.state.score).toBe(0);
});
test('three incorrect readings end the survey',()=>{
  const g=boot();g.game.action('west');g.game.action('west');g.game.action('west');
  expect(g.state.errors).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('restart restores the first survey and clears score and errors',()=>{
  const g=boot();g.game.action('east');g.game.action('west');g.game.action('restart');
  expect(g.state.level).toBe(0);expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.ended).toBe(false);
});
test('timer ends the survey',()=>{
  const g=boot();g.game.update(101);
  expect(g.outcome()?.won).toBe(false);expect(g.state.ended).toBe(true);
});
test('draws wind arrows, mountain ridge and survey feedback',()=>{
  const calls=[];let factory;
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,create)=>{factory=create;}}}},{timeout:1000});
  const api={state:{score:0,ended:false,level:0,errors:0,t:100,note:'Which slope?',feedback:''},
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff'},
    art:{base(){},R(){},O(){},L(...a){calls.push(a);},T(...a){calls.push(a);}},
    controls(){},addScore(){},beep(){},finish(){}};
  const game=factory(api);game.init();game.draw();
  expect(calls.some(x=>x[0]==='MOISTURE FRONT')).toBe(false);
  expect(calls.length).toBeGreaterThan(10);
});
test('320px Android touchscreen completes all three surveys',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rain Shadow Mapper');
  await page.getByRole('button',{name:'Play Pocket Rain Shadow Mapper',exact:true}).tap();
  await page.getByRole('button',{name:'EAST SLOPE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'WEST SLOPE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await page.getByRole('button',{name:'NORTH SLOPE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});

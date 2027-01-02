import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-kiln-keeper.js',import.meta.url),'utf8');
function create(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},
    colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',pink:'#f0f',muted:'#888'},
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},
    finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
  const game=factory(api);game.init();
  return{game,state,api,metadata,buttons:()=>buttons};
}
function fire(g,target,soaks){
  while(g.state.temp<target)g.game.action('stoke');
  while(g.state.temp>target)g.game.action('vent');
  for(let i=0;i<soaks;i++)g.game.action('soak');
}
test('Kiln Keeper registers touch controls and completes all three firing recipes for 60 points',()=>{
  const g=create();
  expect(g.metadata[0]).toBe('Pocket Kiln Keeper');
  expect(g.buttons().map(b=>b[1])).toEqual(['stoke','vent','soak','restart']);
  fire(g,850,2);expect(g.state.round).toBe(1);
  fire(g,1050,2);expect(g.state.round).toBe(2);
  fire(g,1200,3);
  expect(g.state.score).toBe(60);expect(g.api.result.won).toBe(true);
});
test('Kiln Keeper rejects out-of-band soaks and ends after three unsafe attempts',()=>{
  const g=create();
  g.game.action('soak');g.game.action('soak');g.game.action('soak');
  expect(g.state.mistakes).toBe(3);expect(g.api.result.won).toBe(false);
});
test('Kiln Keeper overfire counts as a mistake and restart restores a fresh shift',()=>{
  const g=create();
  for(let i=0;i<5;i++)g.game.action('stoke');
  expect(g.state.mistakes).toBe(1);
  g.game.action('restart');
  expect(g.state.round).toBe(0);expect(g.state.temp).toBe(700);
  expect(g.state.mistakes).toBe(0);expect(g.state.score).toBe(0);
});
test('Kiln Keeper handles timeout and ignores unknown actions',()=>{
  const g=create();
  g.game.action('unknown-action');expect(g.state.ended).toBe(false);
  g.game.timeout();expect(g.api.result.won).toBe(false);
});
test('Kiln Keeper supports a compact Android touchscreen firing session',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Kiln Keeper');
  await page.getByRole('button',{name:'Play Pocket Kiln Keeper',exact:true}).tap();
  const stoke=page.getByRole('button',{name:'STOKE +50°',exact:true});
  const soak=page.getByRole('button',{name:'SOAK 1 MIN',exact:true});
  for(let i=0;i<3;i++)await stoke.tap();
  await soak.tap();await soak.tap();
  for(let i=0;i<7;i++)await stoke.tap();
  await soak.tap();await soak.tap();
  for(let i=0;i<10;i++)await stoke.tap();
  await soak.tap();await soak.tap();await soak.tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-seismograph-analyst.js',import.meta.url),'utf8');
const stations=[{p:2,s:4,band:'near'},{p:2,s:6,band:'mid'},{p:1,s:7,band:'far'}];
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','L','O','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function setReading(g,target){
  g.game.action('p-mark');
  while(g.state.p>target.p)g.game.action('step-left');
  while(g.state.p<target.p)g.game.action('step-right');
  g.game.action('s-mark');
  while(g.state.s>target.s)g.game.action('step-left');
  while(g.state.s<target.s)g.game.action('step-right');
  g.game.action(target.band);
}
function complete(g){for(const station of stations){setReading(g,station);g.game.action('check');}}
test('registers the seismograph game and nine touch controls',()=>{const g=boot();g.game.draw();expect(g.metadata.slice(0,2)).toEqual(['Pocket Seismograph Analyst','puzzle']);expect(g.buttons.map(b=>b[1])).toEqual(['p-mark','s-mark','step-left','step-right','near','mid','far','check','restart']);});
test('reads all three stations and earns a perfect report',()=>{const g=boot();complete(g);expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.station).toBe(3);});
test('rejects an S arrival that precedes P',()=>{const g=boot();g.state.p=6;g.state.s=2;g.game.action('check');expect(g.state.mistakes).toBe(1);expect(g.state.station).toBe(0);});
test('rejects an incorrect distance band even with exact arrivals',()=>{const g=boot();setReading(g,{p:2,s:4,band:'far'});g.game.action('check');expect(g.state.mistakes).toBe(1);});
test('three incorrect readings end the analysis',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('check');expect(g.outcome()?.won).toBe(false);expect(g.state.mistakes).toBe(3);});
test('restart restores station, markers, score and timer',()=>{const g=boot();setReading(g,stations[0]);g.game.action('check');g.game.action('restart');expect(g.state.station).toBe(0);expect(g.state.p).toBe(4);expect(g.state.s).toBe(4);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(110);});
test('timeout ends an unfinished report',()=>{const g=boot();g.game.update(111);expect(g.outcome()?.won).toBe(false);});
test('graph taps place the currently selected marker on its time axis',()=>{const g=boot();g.game.action('p-mark');g.game.tap(110,230);expect(g.state.p).toBe(2);g.game.action('s-mark');g.game.tap(180,230);expect(g.state.s).toBe(4);});
test('draw remains safe before and after the final station',()=>{const g=boot();g.game.draw();complete(g);g.game.draw();expect(g.outcome()?.won).toBe(true);});
test('compact Android touch controls complete all three station readings',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seismograph Analyst');
 await page.getByRole('button',{name:'Play Pocket Seismograph Analyst',exact:true}).tap();
 for(const station of stations){
  await page.getByRole('button',{name:'P MARK',exact:true}).tap();
  for(let n=4;n>station.p;n--)await page.getByRole('button',{name:'STEP LEFT',exact:true}).tap();
  for(let n=4;n<station.p;n++)await page.getByRole('button',{name:'STEP RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'S MARK',exact:true}).tap();
  for(let n=4;n>station.s;n--)await page.getByRole('button',{name:'STEP LEFT',exact:true}).tap();
  for(let n=4;n<station.s;n++)await page.getByRole('button',{name:'STEP RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:station.band.toUpperCase(),exact:true}).tap();
  await page.getByRole('button',{name:'CHECK',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
});

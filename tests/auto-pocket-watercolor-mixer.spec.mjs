import{test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import vm from'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-watercolor-mixer.js',import.meta.url),'utf8');
const recipes=[[4,3,0],[0,3,4],[3,0,4]];
function boot(){
 let factory,metadata,buttons=[],outcome=null;
 const state={score:0,ended:false};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
  art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
  controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function setMix(g,mix){
 for(let i=0;i<3;i++){
  const key=['red','yellow','blue'][i];
  while(g.state.mix[i]<mix[i])g.game.action(key+'-up');
  while(g.state.mix[i]>mix[i])g.game.action(key+'-down');
 }
}
test('registers three pigment channels, bounded controls and a 120-second session',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Watercolor Mixer');
 expect(g.buttons().map(x=>x[1])).toEqual(['red-up','red-down','yellow-up','yellow-down','blue-up','blue-down','submit','restart']);
 expect(g.state.t).toBe(120);
});
test('all three exact recipes earn 60 points and finish the gallery',()=>{
 const g=boot();for(let i=0;i<3;i++){setMix(g,recipes[i]);g.game.action('submit');}
 expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('an incorrect blend counts once and leaves the current palette editable',()=>{
 const g=boot();g.game.action('red-up');g.game.action('submit');
 expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);expect(g.state.ended).toBe(false);
 g.game.action('yellow-up');expect(g.state.mix).toEqual([1,1,0]);
});
test('three incorrect submissions end the session',()=>{
 const g=boot();for(let i=0;i<3;i++)g.game.action('submit');
 expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('pigment amounts stay within zero and four drops',()=>{
 const g=boot();for(let i=0;i<9;i++)g.game.action('red-up');expect(g.state.mix[0]).toBe(4);
 for(let i=0;i<9;i++)g.game.action('red-down');expect(g.state.mix[0]).toBe(0);
});
test('canvas taps adjust pigment and timer and timeout end unfinished mixes',()=>{
 const g=boot();g.game.tap(60,350);expect(g.state.mix[0]).toBe(1);
 g.game.tap(180,350);expect(g.state.mix[1]).toBe(1);
 g.game.update(121);expect(g.outcome()?.won).toBe(false);
 const h=boot();h.game.timeout();expect(h.outcome()?.won).toBe(false);
});
test('restart resets the score, recipe, misses and pigment amounts',()=>{
 const g=boot();setMix(g,recipes[0]);g.game.action('submit');g.game.action('restart');
 expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.mix).toEqual([0,0,0]);
});
test('draws reference and mixed swatches with three pigment meters',()=>{
 const calls=[];let factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{factory=f;}}}},{timeout:1000});
 const api={state:{score:0,ended:false,round:0,mix:[1,2,3],misses:0,t:120,feedback:'',note:'Mix'},
  colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
  art:{base(){},R(...a){calls.push(['R',...a]);},O(...a){calls.push(['O',...a]);},S(...a){calls.push(['S',...a]);},L(){},T(...a){calls.push(['T',...a]);}},
  controls(){},addScore(){},beep(){},finish(){}};
 const game=factory(api);game.init();game.draw();
 expect(calls.some(x=>x[0]==='T'&&x[1]==='WATERCOLOR MIXER')).toBe(true);
 expect(calls.filter(x=>x[0]==='O').length).toBeGreaterThanOrEqual(3);
});
test('320px Android touchscreen mixes and submits all three gallery swatches',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Watercolor Mixer');
 await page.getByRole('button',{name:'Play Pocket Watercolor Mixer',exact:true}).tap();
 const press=async(name,count)=>{for(let i=0;i<count;i++)await page.getByRole('button',{name,exact:true}).tap();};
 for(const [r,y,b] of recipes){
  await press('RED +',r);await press('YELLOW +',y);await press('BLUE +',b);
  await page.getByRole('button',{name:'MATCH SWATCH',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#game-overlay')).toBeVisible();
});

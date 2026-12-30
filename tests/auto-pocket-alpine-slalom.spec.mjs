import{test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import vm from'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-alpine-slalom.js',import.meta.url),'utf8');
const courses=[[1,0,2],[2,1,0],[0,2,1]];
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
function runCourse(g,lanes){for(const lane of lanes){g.game.action(['left','centre','right'][lane]);g.game.action('pass');}}
test('registers an Android-first slalom with steering, pass and restart controls',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Alpine Slalom');
 expect(g.buttons().map(x=>x[1])).toEqual(['left','centre','right','pass','restart']);
 expect(g.state.t).toBe(110);
});
test('three clean courses award exactly 60 points and complete the run',()=>{
 const g=boot();runCourse(g,courses[0]);expect(g.state.course).toBe(1);
 runCourse(g,courses[1]);expect(g.state.course).toBe(2);
 runCourse(g,courses[2]);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('a missed gate advances the course but does not award a clean-course bonus',()=>{
 const g=boot();g.game.action('left');g.game.action('pass');
 expect(g.state.misses).toBe(1);expect(g.state.gate).toBe(1);expect(g.state.score).toBe(0);
 runCourse(g,[0,2]);expect(g.state.course).toBe(1);expect(g.state.score).toBe(0);
});
test('three deliberately wrong lane choices end the session',()=>{
 const g=boot();
 for(let course=0;course<3;course++){
  for(let gate=0;gate<3&&g.state.misses<3;gate++){
   const target=courses[g.state.course][g.state.gate];
   g.game.action(['left','centre','right'][(target+1)%3]);
   g.game.action('pass');
  }
 }
 expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('steering stays in the three lanes and restart restores a fresh mountain',()=>{
 const g=boot();for(let i=0;i<8;i++)g.game.action('left');expect(g.state.lane).toBe(0);
 for(let i=0;i<8;i++)g.game.action('right');expect(g.state.lane).toBe(2);
 g.game.action('restart');expect(g.state.lane).toBe(1);expect(g.state.course).toBe(0);
 expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.ended).toBe(false);
});
test('canvas taps steer, timer expires and timeout hook ends the run',()=>{
 const g=boot();g.game.tap(300,380);expect(g.state.lane).toBe(2);
 g.game.tap(180,440);expect(g.state.gate).toBe(1);
 g.game.update(111);expect(g.outcome()?.won).toBe(false);
 const h=boot();h.game.timeout();expect(h.outcome()?.won).toBe(false);
});
test('draws the snow course, gate markers and skier',()=>{
 const calls=[];let factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{factory=f;}}}},{timeout:1000});
 const api={state:{score:0,ended:false,course:0,gate:0,lane:1,misses:0,clean:0,t:110,feedback:'',note:'Line up'},
  colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
  art:{base(){},R(...a){calls.push(['R',...a]);},O(...a){calls.push(['O',...a]);},S(){},L(){},T(...a){calls.push(['T',...a]);}},
  controls(){},addScore(){},beep(){},finish(){}};
 const game=factory(api);game.init();game.draw();
 expect(calls.some(x=>x[0]==='T'&&x[1]==='POCKET ALPINE SLALOM')).toBe(true);
 expect(calls.filter(x=>x[0]==='R').length).toBeGreaterThanOrEqual(5);
});
test('320px Android touchscreen completes all three courses using real button taps',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Alpine Slalom');
 await page.getByRole('button',{name:'Play Pocket Alpine Slalom',exact:true}).tap();
 const play=async(lane)=>{await page.getByRole('button',{name:['LEFT','CENTRE','RIGHT'][lane],exact:true}).tap();await page.getByRole('button',{name:'PASS GATE',exact:true}).tap();};
 for(const lane of[1,0,2,2,1,0,0,2,1])await play(lane);
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#game-overlay')).toBeVisible();
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-springboard-coach.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null,state=null;
  const api={get state(){return state;},colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',muted:'#888'},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);
  state={score:0,ended:false,elapsed:0};
  game.init();
  return{game,state,api,buttons:()=>buttons,metadata:()=>metadata,outcome:()=>outcome};
}
function set(g,t,a){while(g.state.tension<t)g.game.action('spring-up');while(g.state.tension>t)g.game.action('spring-down');while(g.state.angle<a)g.game.action('angle-up');while(g.state.angle>a)g.game.action('angle-down');}
test('registers after deferred host state initialization and exposes five controls',()=>{const g=boot();expect(g.metadata()[0]).toBe('Pocket Springboard Coach');expect(g.state.t).toBe(100);expect(g.buttons()).toHaveLength(5);g.game.draw();});
test('three calibrated launches complete all landing zones for 60 points',()=>{const g=boot();for(const [t,a] of [[4,5],[5,6],[7,4]]){set(g,t,a);g.game.action('dive');}expect(g.state.stage).toBe(3);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);});
test('misses can be corrected but three missed landing zones end the session',()=>{const g=boot();g.game.action('dive');expect(g.state.misses).toBe(1);set(g,4,5);g.game.action('dive');expect(g.state.stage).toBe(1);const h=boot();h.game.action('dive');h.game.action('dive');h.game.action('dive');expect(h.outcome()?.won).toBe(false);});
test('spring and angle controls remain within their mechanical limits',()=>{const g=boot();for(let i=0;i<20;i++){g.game.action('spring-up');g.game.action('angle-up');}expect(g.state.tension).toBe(8);expect(g.state.angle).toBe(6);for(let i=0;i<20;i++){g.game.action('spring-down');g.game.action('angle-down');}expect(g.state.tension).toBe(1);expect(g.state.angle).toBe(1);});
test('timeout ends the session and compact Android touch controls remain usable',async({page})=>{const g=boot();g.game.timeout();expect(g.outcome()?.won).toBe(false);await page.setViewportSize({width:320,height:700});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Springboard Coach');await page.getByRole('button',{name:'Play Pocket Springboard Coach',exact:true}).tap();for(const [springs,angles] of [[1,2],[2,3],[4,1]]){for(let i=0;i<springs;i++)await page.getByRole('button',{name:'SPRING +'}).tap();for(let i=0;i<angles;i++)await page.getByRole('button',{name:'ANGLE +'}).tap();await page.getByRole('button',{name:'DIVE'}).tap();}await expect(page.locator('#score')).toHaveText('60');await expect(page.locator('#overlay-message')).toContainText(/three clean landings/i);});

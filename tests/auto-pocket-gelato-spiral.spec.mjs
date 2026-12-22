import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-gelato-spiral.js',import.meta.url),'utf8');
const orders=[{turns:2.5,radius:38},{turns:3.25,radius:49},{turns:4,radius:56}];
function targetX(o,t){return 180+Math.sin(t*o.turns*Math.PI*2)*o.radius*(0.2+0.8*t);}
function setup(){
 let metadata,factory,buttons=[];
 const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{metadata,state,game,buttons,result};
}
function trace(g,o,offset=0){
 for(let i=0;i<=60;i++){const t=i/60,x=offset===0?targetX(o,t):offset,y=350-t*185;if(i===0)g.game.down(x,y);else g.game.move(x,y);}
 g.game.up();
}
test('registers a drag-first gelato game with clear and restart controls',()=>{
 const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Gelato Spiral','puzzle']);
 expect(g.buttons.map(x=>x[1])).toEqual(['clear','restart']);expect(g.state.remaining).toBe(90);
});
test('three accurate spiral traces complete all orders with precision scoring',()=>{
 const g=setup();orders.forEach(o=>trace(g,o));expect(g.result.value?.won).toBe(true);expect(g.state.order).toBe(3);expect(g.state.score).toBe(300);
});
test('misshapen swirls count toward the failure limit',()=>{
 const g=setup();for(let i=0;i<3;i++)trace(g,orders[0],65);
 expect(g.result.value?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('clear removes the current ribbon and restart restores the first order',()=>{
 const g=setup();trace(g,orders[0]);g.game.action('clear');expect(g.state.path).toEqual([]);
 g.game.action('restart');expect(g.state.order).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(90);expect(g.state.ended).toBe(false);
});
test('timer ends an unfinished gelato shift',()=>{const g=setup();g.game.update(91);expect(g.result.value?.won).toBe(false);});
test('Android touch drag traces all three spirals on a compact viewport',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Gelato Spiral');
 await page.getByRole('button',{name:'Play Pocket Gelato Spiral',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Gelato Spiral');
 const canvas=page.locator('#arena'),box=await canvas.boundingBox(),session=await page.context().newCDPSession(page);
 for(const order of orders){
  for(let i=0;i<=60;i++){
   const t=i/60,x=targetX(order,t),y=350-t*185;
   const point={x:box.x+x*box.width/360,y:box.y+y*box.height/450};
   await session.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[point]});
  }
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 await session.detach();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('300');
});

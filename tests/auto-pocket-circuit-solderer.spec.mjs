import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-circuit-solderer.js',import.meta.url),'utf8');
function boot(deferred=false){
 let factory,metadata,result,current=deferred?null:{score:0,ended:false};
 const api={get state(){return current;},set state(v){current=v;},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){current.score+=n;},beep(){},finish(won,message){current.ended=true;result={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,get state(){return current;},api,metadata,result:()=>result};
}
const boards=[[340,360,330,350],[370,350,340,360],[360,380,350,370]];
function setTemp(g,target){while(g.state.temp<target)g.game.action('heat');while(g.state.temp>target)g.game.action('cool');}
test('registers and initializes even when the engine supplies state lazily',()=>{const g=boot(true);expect(g.state.temp).toBe(300);expect(g.api.buttons).toHaveLength(3);});
test('solders all twelve joints across three circuit boards',()=>{const g=boot();for(const board of boards)for(const temp of board){setTemp(g,temp);g.game.action('solder');}expect(g.result().won).toBe(true);expect(g.state.joints).toBe(12);expect(g.state.score).toBe(300);});
test('cold and overheated joints count toward three defects',()=>{const g=boot();for(let i=0;i<3;i++)g.game.action('solder');expect(g.result().won).toBe(false);expect(g.state.defects).toBe(3);});
test('iron temperature stays inside physical limits',()=>{const g=boot();for(let i=0;i<30;i++)g.game.action('cool');expect(g.state.temp).toBe(250);for(let i=0;i<30;i++)g.game.action('heat');expect(g.state.temp).toBe(410);});
test('timeout ends an unfinished circuit safely',()=>{const g=boot();g.game.timeout();expect(g.result().won).toBe(false);expect(g.state.ended).toBe(true);});
test('compact Android touchscreen heats and solders the first joint',async({page})=>{await page.setViewportSize({width:360,height:740});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Circuit Solderer');await page.getByRole('button',{name:'Play Pocket Circuit Solderer',exact:true}).tap();const canvas=page.locator('#arena');for(let i=0;i<4;i++)await canvas.tap({position:{x:60,y:380}});await canvas.tap({position:{x:180,y:380}});await expect(page.locator('#score')).toHaveText('25');});

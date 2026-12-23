import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-canal-lockkeeper.js',import.meta.url),'utf8');
const locks=[{start:2,target:4,move:'inlet',count:2},{start:4,target:2,move:'outlet',count:2},{start:3,target:5,move:'inlet',count:2}];
function setup(){
 let meta,factory;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{meta,state,result,game,buttons};
}
test('registers one canal strategy with large touch controls',()=>{const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Canal Lockkeeper','strategy']);expect(g.buttons.map(x=>x[1])).toEqual(['inlet','outlet','restart']);expect(g.state.remaining).toBe(100);});
test('moves all three barges through exact target levels',()=>{const g=setup();for(const l of locks)for(let i=0;i<l.count;i++)g.game.action(l.move);expect(g.result.value?.won).toBe(true);expect(g.state.lock).toBe(3);expect(g.state.score).toBe(180);});
test('raises and lowers chamber water by exactly one per gate operation',()=>{const g=setup();g.game.action('inlet');expect(g.state.level).toBe(3);g.game.action('outlet');expect(g.state.level).toBe(2);});
test('rejects impossible flow and ends after three unsafe operations',()=>{const g=setup();g.game.action('outlet');expect(g.state.level).toBe(1);g.game.action('outlet');expect(g.state.misses).toBe(1);g.game.action('outlet');g.game.action('outlet');expect(g.result.value?.won).toBe(false);});
test('enforces both water boundaries',()=>{const upper=setup();for(let i=0;i<3;i++)upper.game.action('inlet');expect(upper.state.level).toBe(4);upper.game.action('inlet');expect(upper.state.level).toBe(4);expect(upper.state.misses).toBe(1);const lower=setup();lower.game.action('outlet');expect(lower.state.level).toBe(1);lower.game.action('outlet');expect(lower.state.level).toBe(1);expect(lower.state.misses).toBe(1);});
test('restart restores the first lock and clears score and mistakes',()=>{const g=setup();g.game.action('inlet');g.game.action('inlet');g.game.action('restart');expect(g.state.lock).toBe(0);expect(g.state.level).toBe(2);expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);});
test('timer ends an unfinished canal shift',()=>{const g=setup();g.game.update(101);expect(g.result.value?.won).toBe(false);});
test('compact Android touchscreen operates inlet and outlet controls',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Canal Lockkeeper');
 await page.getByRole('button',{name:'Play Pocket Canal Lockkeeper',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Canal Lockkeeper');
 await page.getByRole('button',{name:'OPEN INLET +1',exact:true}).tap();
 await page.getByRole('button',{name:'OPEN INLET +1',exact:true}).tap();
 await expect(page.locator('#arena')).toBeVisible();
 await expect(page.locator('#game-title')).toHaveText('Pocket Canal Lockkeeper');
});
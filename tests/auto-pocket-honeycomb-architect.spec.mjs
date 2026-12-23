import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-honeycomb-architect.js',import.meta.url),'utf8');
const plans=[
 ['brood','pollen','honey','honey','pollen','brood','pollen'],
 ['brood','brood','pollen','honey','honey','pollen','honey'],
 ['pollen','brood','honey','pollen','brood','honey','honey']
];
function setup(){
 let meta,factory;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{meta,state,result,game,buttons};
}
function fill(g,plan){
 for(let i=0;i<plan.length;i++){g.game.action('type-'+plan[i]);g.game.action('cell-'+i);}
 g.game.action('inspect');
}
test('registers a strategy game with three cell types and seven large cell controls',()=>{
 const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Honeycomb Architect','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['type-brood','type-pollen','type-honey','cell-0','cell-1','cell-2','cell-3','cell-4','cell-5','cell-6','inspect','restart']);
 expect(g.state.remaining).toBe(120);
});
test('completes all three distinct hive blueprints',()=>{
 const g=setup();for(const plan of plans)fill(g,plan);
 expect(g.result.value?.won).toBe(true);expect(g.state.hive).toBe(3);expect(g.state.score).toBe(300);
});
test('rejects an incorrect comb but allows the blueprint to be corrected',()=>{
 const g=setup();g.game.action('inspect');expect(g.state.misses).toBe(1);expect(g.state.hive).toBe(0);
 fill(g,plans[0]);expect(g.state.hive).toBe(1);
});
test('three rejected blueprints end the challenge',()=>{
 const g=setup();for(let i=0;i<3;i++)g.game.action('inspect');
 expect(g.result.value?.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('cell assignments use the selected type and ignore invalid cell indexes',()=>{
 const g=setup();g.game.action('type-honey');g.game.action('cell-0');g.game.action('cell-8');
 expect(g.state.cells[0]).toBe('honey');expect(g.state.cells).toHaveLength(7);
});
test('restart clears the hive, score, timer and rejection count',()=>{
 const g=setup();fill(g,plans[0]);g.game.action('restart');
 expect(g.state.hive).toBe(0);expect(g.state.cells).toEqual(Array(7).fill('empty'));
 expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timer ends an unfinished hive shift',()=>{const g=setup();g.game.update(121);expect(g.result.value?.won).toBe(false);});
test('compact Android touchscreen builds and inspects the first comb',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Honeycomb Architect');
 await page.getByRole('button',{name:'Play Pocket Honeycomb Architect',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Honeycomb Architect');
 const sequence=['brood','pollen','honey','honey','pollen','brood','pollen'];
 for(let i=0;i<sequence.length;i++){
  await page.getByRole('button',{name:sequence[i].toUpperCase(),exact:true}).tap();
  await page.getByRole('button',{name:'CELL '+(i+1),exact:true}).tap();
 }
 await page.getByRole('button',{name:'INSPECT HIVE',exact:true}).tap();
 await expect(page.locator('#arena')).toBeVisible();
 await expect(page.locator('#game-title')).toHaveText('Pocket Honeycomb Architect');
});

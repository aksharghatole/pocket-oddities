import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-wind-turbine-tender.js',import.meta.url),'utf8');
function create(){
  let metadata,factory;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},api={state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},controls:b=>{api.buttons=b;},addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers three turbine sites and thumb controls',()=>{
 const r=create();expect(r.metadata[0]).toBe('Pocket Wind Turbine Tender');expect(r.state.site).toBe(0);
 expect(r.api.buttons.map(b=>b[1])).toEqual(['lower','raise','reset']);
});
test('stable pitch completes all three coastal sites',()=>{
 const r=create();for(let site=0;site<3;site++){for(let i=0;i<44&&!r.state.ended;i++)r.game.update(.1);}
 expect(r.api.result.won).toBe(true);expect(r.state.score).toBe(300);
});
test('pitch controls stay within mechanical limits',()=>{
 const r=create();for(let i=0;i<8;i++)r.game.action('raise');expect(r.state.pitch).toBe(5);
 for(let i=0;i<8;i++)r.game.action('lower');expect(r.state.pitch).toBe(1);
 r.game.action('reset');expect(r.state.pitch).toBe(3);
});
test('sustained low rotor speed records damage',()=>{
 const r=create();r.game.action('lower');r.game.action('lower');for(let i=0;i<16;i++)r.game.update(.1);
 expect(r.state.damage).toBe(1);expect(r.state.ended).toBe(false);
});
test('three damaging excursions end the shift',()=>{
 const r=create();r.game.action('lower');r.game.action('lower');for(let i=0;i<48&&!r.state.ended;i++)r.game.update(.1);
 expect(r.api.result.won).toBe(false);expect(r.state.damage).toBe(3);
});
test('service window timeout ends the shift',()=>{
 const r=create();for(let i=0;i<750&&!r.state.ended;i++)r.game.update(.1);expect(r.api.result.won).toBe(false);
});
test('Android compact browser can adjust blade pitch by touch',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wind Turbine Tender');
 await page.getByRole('button',{name:'Play Pocket Wind Turbine Tender',exact:true}).tap();
 await page.getByRole('button',{name:'PITCH +'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Wind Turbine Tender');
});

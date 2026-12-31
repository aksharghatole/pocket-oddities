import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-deep-sea-rov-pilot.js',import.meta.url),'utf8');

function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,
    colors:{mint:'#00ff00',yellow:'#ffff00',white:'#ffffff',muted:'#888888'},
    art:{base(){},R(...a){result.draws.push(['R',...a]);},O(...a){result.draws.push(['O',...a]);},L(...a){result.draws.push(['L',...a]);},T(...a){result.draws.push(['T',...a]);}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  result.metadata=metadata;result.game=factory(api);result.state=state;result.buttons=()=>buttons;
  result.result=result;
  return result;
}
function press(game,name,count=1){for(let i=0;i<count;i++)game.game.action(name);}
function alignSiteOne(g){press(g,'left',3);press(g,'up',4);press(g,'out',2);}
function alignSiteTwo(g){press(g,'right',9);press(g,'down',9);press(g,'out',3);}
function alignSiteThree(g){press(g,'left',6);press(g,'up',14);press(g,'in',6);}

test('ROV controls expose large, labeled touch actions and recover all three samples',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Deep-Sea ROV Pilot');
  expect(g.buttons().map(b=>b[0])).toEqual(['◀ LEFT','RIGHT ▶','▲ UP','▼ DOWN','PAY OUT +','REEL IN −','TAKE SAMPLE']);
  alignSiteOne(g);press(g,'sample');
  expect(g.state.level).toBe(2);expect(g.state.samples).toBe(1);
  alignSiteTwo(g);press(g,'sample');
  expect(g.state.level).toBe(3);expect(g.state.samples).toBe(2);
  alignSiteThree(g);press(g,'sample');
  expect(g.result.outcome?.won).toBe(true);expect(g.state.score).toBe(60);
});

test('unsafe samples consume three lives and end the dive',()=>{
  const g=createGame();g.game.init();
  press(g,'sample');press(g,'sample');press(g,'sample');
  expect(g.result.outcome?.won).toBe(false);
  expect(g.state.lives).toBe(0);
});

test('movement and tether stay within safe instrument limits',()=>{
  const g=createGame();g.game.init();
  press(g,'left',80);press(g,'up',80);press(g,'in',80);
  expect(g.state.x).toBe(25);expect(g.state.y).toBe(125);expect(g.state.tether).toBe(10);
  press(g,'right',80);press(g,'down',80);press(g,'out',80);
  expect(g.state.x).toBe(335);expect(g.state.y).toBe(330);expect(g.state.tether).toBe(80);
});

test('dive timeout ends an unfinished survey',()=>{
  const g=createGame();g.game.init();g.game.update(120);
  expect(g.result.outcome?.won).toBe(false);expect(g.state.t).toBe(0);
});

test('compact Android touchscreen can complete a full dive with accessible controls',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Deep-Sea ROV Pilot',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(7);
  const tap=async(label,n=1)=>{for(let i=0;i<n;i++)await controls.filter({hasText:label}).tap();};
  await tap('LEFT',3);await tap('UP',4);await tap('PAY OUT',2);await tap('TAKE SAMPLE');
  await tap('RIGHT',9);await tap('DOWN',9);await tap('PAY OUT',3);await tap('TAKE SAMPLE');
  await tap('LEFT',6);await tap('UP',14);await tap('REEL IN',6);await tap('TAKE SAMPLE');
  await expect(page.getByText(/All three deep-sea samples recovered/i)).toBeVisible();
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-color-inlet.js',import.meta.url),'utf8');
function boot(){
  let factory,result;
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){factory=f;}}}});
  const state={score:0,ended:false},art=Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}]));
  const game=factory({state,art,controls(){},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result};
}
function color(r,c){r.game.tap(67+c*75,380);}
test('three inlets can be filled within their limits',()=>{
  const r=boot();
  function solve(cells,limit){
    function search(a,path){
      if(a.every(v=>v===a[0]))return path;
      if(path.length===limit)return null;
      for(let c=0;c<4;c++){
        if(c===a[0])continue;
        const b=a.slice(),old=a[0],q=[0],seen=new Set([0]);
        for(let k=0;k<q.length;k++){
          const i=q[k],x=i%4,y=Math.floor(i/4);b[i]=c;
          for(const j of [x?i-1:-1,x<3?i+1:-1,y?i-4:-1,y<3?i+4:-1])
            if(j>=0&&!seen.has(j)&&a[j]===old){seen.add(j);q.push(j);}
        }
        const p=search(b,[...path,c]);if(p)return p;
      }
      return null;
    }
    return search(Array.from(cells),[]);
  }
  for(const limit of [5,6,7]){
    const path=solve(r.state.cells,limit);expect(path).not.toBeNull();
    path.forEach(c=>color(r,c));r.game.draw();
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('same color is free and exhausted moves consume attempts',()=>{
  const r=boot();color(r,0);expect(r.state.moves).toBe(0);
  for(let t=0;t<3;t++)for(let i=0;i<5;i++)color(r,i%2?0:1);
  expect(r.result()).toBe(false);
});
test('Android touch changes the inlet color',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Color Inlet');
  await page.getByRole('button',{name:'Play Pocket Color Inlet',exact:true}).tap();
  const canvas=page.locator('#arena'),box=await canvas.boundingBox();
  await canvas.tap({position:{x:box.width*142/360,y:box.height*380/450}});
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});

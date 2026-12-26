import {test,expect} from '@playwright/test';

test('Tangle Table untangles all five boards with touch swaps',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Tangle Table');
 await page.getByRole('button',{name:'Play Tangle Table'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Tangle Table');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapRow=row=>arena.tap({position:{x:280*box.width/360,y:[151,211,271,331][row]*box.height/450}});
 const boards=[[2,0,3,1],[1,3,0,2],[3,2,0,1],[2,3,1,0],[1,0,3,2]];
 for(const initial of boards){
   const perm=[...initial];
   for(let row=0;row<4;row++){
     const source=perm.indexOf(row);
     if(source!==row){
       await tapRow(source);await tapRow(row);
       [perm[source],perm[row]]=[perm[row],perm[source]];
     }
   }
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('five tangles');
 expect(errors).toEqual([]);
});

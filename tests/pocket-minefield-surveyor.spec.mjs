import {test,expect} from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Minefield Surveyor');
 await page.getByRole('button',{name:'Play Pocket Minefield Surveyor'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Minefield Surveyor');
}
async function tapCell(page,r,c){
 const canvas=page.locator('#arena'),box=await canvas.boundingBox();
 const x=60+c*48,y=140+r*48;
 await canvas.tap({position:{x:x*box.width/360,y:y*box.height/450}});
}
test('flag the five mines and touch-survey every safe tile',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 const mines=new Set(['1,1','1,4','3,2','4,5','5,0']);
 await page.getByRole('button',{name:'FLAG MODE',exact:true}).tap();
 for(const k of mines){const [r,c]=k.split(',').map(Number);await tapCell(page,r,c);}
 await page.getByRole('button',{name:'FLAG MODE',exact:true}).tap();
 for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(!mines.has(r+','+c))await tapCell(page,r,c);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Thirty-one safe tiles mapped');
 await expect(page.locator('#best')).toHaveText('31');expect(errors).toEqual([]);
});
test('a mine ends the survey and restart clears flags and tiles',async({page})=>{
 await start(page);
 await tapCell(page,1,1);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await expect(page.locator('#overlay-message')).toContainText('A mine was under that tile');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
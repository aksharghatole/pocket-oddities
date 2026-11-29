import {test,expect} from '@playwright/test';

test('Typewriter Ghost accepts touchscreen typing and finishes the messages',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Typewriter Ghost');
  await page.getByRole('button',{name:'Play Typewriter Ghost'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Typewriter Ghost');
  const arena=page.locator('#arena');
  const box=await arena.boundingBox();
  const rows=[{letters:'QWERTYUIOP',x:25,y:310},{letters:'ASDFGHJKL',x:41,y:354},{letters:'ZXCVBNM',x:72,y:398}];
  const keyAt=async(letter)=>{
    const row=rows.find(item=>item.letters.includes(letter));
    const col=row.letters.indexOf(letter);
    await page.touchscreen.tap(box.x+(row.x+col*31+14)*box.width/360,box.y+row.y*box.height/450);
  };
  for(const word of ['MINT','STAR','BIRD','COVE','LAMP']){
    for(const letter of word)await keyAt(letter);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five messages');
  expect(errors).toEqual([]);
});

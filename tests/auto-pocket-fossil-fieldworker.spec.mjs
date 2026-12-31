import {test,expect} from '@playwright/test';
test('compact Android touchscreen completes the fossil excavation',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fossil Fieldworker');
 await page.getByRole('button',{name:'Play Pocket Fossil Fieldworker',exact:true}).tap();
 const clear=()=>page.getByRole('button',{name:'CLEAR LAYER',exact:true}).tap();
 const tool=(name)=>page.getByRole('button',{name:name==='brush'?'SOFT BRUSH':'MICRO PICK',exact:true}).tap();
 const pressure=(name)=>page.getByRole('button',{name:name==='light'?'LIGHT PRESSURE':'FIRM PRESSURE',exact:true}).tap();
 for(const [t,p] of [['brush','light'],['pick','firm'],['pick','light'],['pick','firm'],['brush','light'],['pick','light'],['pick','light'],['pick','firm'],['brush','light']]){
   await tool(t);await pressure(p);await clear();
 }
 await expect(page.locator('#score')).toHaveText('60');
});
test('three damaged layers end the dig and launcher restart works',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Fossil Fieldworker');
 await page.getByRole('button',{name:'Play Pocket Fossil Fieldworker',exact:true}).tap();
 const clear=page.getByRole('button',{name:'CLEAR LAYER',exact:true});
 await page.getByRole('button',{name:'MICRO PICK',exact:true}).tap();
 await clear.tap();await clear.tap();await clear.tap();
 await expect(page.locator('#overlay-message')).toContainText(/three layers were damaged/i);
 await page.getByRole('button',{name:/play again/i}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(clear).toBeVisible();
});

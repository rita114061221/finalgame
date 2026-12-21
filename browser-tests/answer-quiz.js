import {questions} from '../js/learning.js';

export async function answerQuiz(page,{wrongFirst=false}={}){
  while(await page.locator('.assessment').count()){
    const stage=await page.locator('.assessment').getAttribute('data-stage');
    const game=await page.evaluate(()=>JSON.parse(localStorage.getItem('arcane-knight-save')));
    const prompt=await page.locator('.assessment h2').innerText();
    const question=questions(game.learning,stage,game.level).find(q=>q.prompt===prompt);
    const answer=wrongFirst?question.options.find(option=>option!==question.correct):question.correct;
    wrongFirst=false;
    await page.locator('.choices').getByRole('button',{name:answer,exact:true}).click();
    if(stage==='check')await page.locator('.assessment .primary').click();
  }
}

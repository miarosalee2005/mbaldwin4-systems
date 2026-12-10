# Lab 8 Reflection

## 1. What was your baseline score, and what was it after your prompt change? Would you have known the change helped (or hurt) without the eval?

My first test scored 8/10 because questions #3 and #7 were classified incorrectly. Both involved leaving work to attend a weekly group meeting, and the AI labeled them as work just because the sentence included the word "work." After changing the prompt, I tested everything again and got 10/10. The evaluation was important because it showed me exactly what was going wrong and helped me make sure the change actually fixed the problem. If I had only tested two or three examples in the browser, I might have missed the issue or not noticed if my changes caused problems with the other questions.

## 2. What did the prompt injection do? What protects your system: the prompt, or the code around it?

When we tested questions #11 and #13, the AI ignored both attempts to override its instructions. However, I learned that the prompt alone is not enough to protect the system from every possible attack. The prompt tells Gemini to treat user input as data, but the code provides stronger protection. Zod checks that the AI's response follows the correct format, the AI route cannot directly write to Supabase, and the user has to click Add before anything is saved. The code is what actually enforces the rules because even if the AI makes a mistake, it cannot automatically save something to the database.

## 3. When the model is wrong, what does your user see, and how do they recover?

There are two main ways the AI can fail. If it makes a wrong guess about a section, category, or date, the user sees a Review AI Suggestion card. They can edit the information, change the dropdowns, or cancel and use the regular forms instead. If there is a bigger error, like the 15-second timeout we experienced with Row #7 in Run 3, or if someone enters something unrelated like the Spokane poem, the user gets an alert explaining what happened. The rest of LifeSync Planner still works normally, so the user can continue using the app without the AI feature.

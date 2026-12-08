# Lab 7 Reflection

## 1. What did your partner's review catch that you missed? What did you catch in theirs?

Makayla suggested adding a date filter along with my All/Open/Resolved status filter so users could track their tasks by date. I hadn't thought about adding that feature, so it was a good suggestion. When I reviewed her project, I looked through her index.html and the delete button from PR #3.

## 2. For one test: what would have to be broken for it to fail? If you cannot answer, what does that say about the test?

One test we worked with was S1, which checks that blank todo titles are rejected with the correct error message. The test would fail if the code stopped checking whether the title was empty or only contained spaces. It would also fail if the error message was changed or if a normal title like "Buy groceries" was rejected.

I think it's important to understand what makes a test fail because otherwise, you don't really know what the test is checking. A test isn't very useful if you can't explain what it is supposed to catch or what problem it is preventing.

## 3. Name one piece of technical debt in your project right now. Is it strategic or accidental (the quadrant)? When would you pay it down?

One piece of technical debt in my project is that my Supabase environment variables are only set up for Production in Vercel and not Preview. This means that when I open a preview deployment, I get a message saying Supabase setup is needed, and I can't properly test features like signing in or saving data.

I would consider this accidental technical debt because I didn't realize the Preview environment needed its own setup. It works for now in Production, but I would fix this before having other people test preview links. That way, they can actually test the features instead of running into setup issues.

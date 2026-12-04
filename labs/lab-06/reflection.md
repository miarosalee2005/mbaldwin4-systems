# Lab 6 Reflection

## 1. What did normalization change in your design, and what problem would it have caused later?

Normalization helped organize the database so information wasn't repeated in multiple places. Instead of saving the same email or event information over and over, the tables use user IDs, and reminders connect to calendar events using event IDs. Without this, changing an event time or title could cause information to be different in different places.

## 2. What could User B see with RLS off? Why does hiding a button in the interface not protect data?

When RLS was turned off, User B was able to see User A's tasks and the example tasks. This showed that hiding buttons in the app doesn't actually protect information because someone could still access the data another way. The database needs to control who can see and access each user's information.

## 3. Which file holds your secret keys, and how do you know it is not on GitHub?

My secret keys are saved in the `app/.env.local` file on my computer. The `.gitignore` file prevents environment files from being uploaded to GitHub. I can also check my GitHub repository after pushing to make sure only `.env.example` is there and not my actual secret keys.

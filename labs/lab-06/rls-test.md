# Lab 6 Part D: Row Level Security (Two-Account Drill)

## 1. With RLS Enabled (All 4 Tables)
- **Signed in as User A (`miarosalee2005@gmail.com`):**
  - Created a task/record in the planner while signed in as User A.
- **Signed in as User B:**
  - **What could User B see?** Nothing from User A—User B's lists were empty.
  - **Could User B edit or delete User A's record?** No. Because User A's rows were not returned by Postgres (`auth.uid() = user_id`), User B had no access to view, edit, or delete them.

## 2. With RLS Temporarily Disabled (on `todos`)
- **Command run:** `ALTER TABLE public.todos DISABLE ROW LEVEL SECURITY;`
- **What could User B see when signed in?** After refreshing, User B could see User A's tasks (and the seed tasks) in the To-Dos section.
- **Confirmed RLS turned back on afterward?** Yes (`ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;`), and verified after refreshing that User A's tasks were hidden from User B again.

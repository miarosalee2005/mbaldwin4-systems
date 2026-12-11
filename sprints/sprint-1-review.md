# Sprint 1 Review

## Report

**Plan goal:** I want my app to be accessible to anyone and able to hold all plans, to-dos, reminders, etc. in one place.

**What was produced:**
- *During the Sprint 1 window (Nov 10–Nov 23):*
  - Starter repo setup (`README.md`, `CLAUDE.md`, `.claude/skills/`)
  - Lab 1 to-do list web app (`labs/lab-01/todo/index.html`, `labs/lab-01/todo/app.js`, `labs/lab-01/todo/style.css`)
- *Sprint 1 deliverables (Labs 1–4) completed after Nov 23:*
  - Project context and links (`README.md`)
  - Lab 1 screenshots and CSS tweaks (`labs/lab-01/app-2.png`, `labs/lab-01/todo.png`, `labs/lab-01/todo/style.css`)
  - Lab 2 prototypes (`labs/lab-02/one-shot/index.html`, `labs/lab-02/problem-tracker/index.html`)
  - Discovery interviews and requirements (`discovery/interview-1.md`, `discovery/interview-2.md`, `discovery/interview-3.md`, `discovery/requirements.md`, plus `labs/lab-03/practice-interview.md`, `labs/lab-03/worksheet.csv`, `labs/lab-03/synthesis.md`, `labs/lab-03/reflection.md`)
  - Design flows, mockups, decision, and usability test (`design/flow.md`, `design/mockups/option-1.html`, `design/mockups/option-2.html`, `design/mockups/option-3.html`, `design/decision.md`, `design/usability-test-1.md`)
  - User stories, v1 spec, and v1 task list (`specs/user-stories.md`, `specs/v1-spec.md`, `specs/v1-tasks.md`)
  - First version of LifeSync Planner in Next.js/TypeScript/Tailwind (`app/src/app/page.tsx`, `app/src/components/WeeklyCalendar.tsx`, `app/src/components/PlannerSections.tsx`, `app/src/lib/planner.ts`, `app/src/lib/planner.test.ts`), deployed publicly at https://mbaldwin4-systems.vercel.app

**When the work happened:**
- Within the Nov 10–Nov 23 Sprint 1 window: **2 commits** on **1 day** (**Nov 18**, between 8:29 PM and 9:00 PM).
- Across all Sprint 1 / Labs 1–4 deliverables (Nov 18–Dec 10): **9 commits** across **4 days** (Nov 18: 2 commits; Nov 29: 2 commits; Dec 3: 3 commits; Dec 10: 2 commits for `sprints/sprint-1-plan.md` and `discovery/interview-3.md`). Busiest day for Sprint 1 deliverables: **Dec 3** (3 commits covering Lab 3, Lab 4, and adding the live Vercel URL).

**Where it got stuck:**
- There was an 11-day gap between the initial Nov 18 commits (`d5ed016`, `51d7029`) and the next commit on Nov 29 (`f3067e8`), so Labs 2–4, the discovery/spec/design deliverables, and the Sprint 1 plan were all committed after the Nov 23 window closed.
- No commits in the Sprint 1 / Labs 1–4 set reverted earlier work; Lab 1 styling was revisited once on Nov 29 (`f3067e8`), and `sprints/sprint-1-plan.md` and `discovery/interview-3.md` were added on Dec 10.
- The GitHub repository was initially set to private (returning a 404 to external viewers) until changed to public on Dec 10.

**SDLC phases covered:**
- **Analysis:** User interviews (`discovery/interview-1.md`, `discovery/interview-2.md`, `discovery/interview-3.md`), synthesis (`labs/lab-03/synthesis.md`), and requirements (`discovery/requirements.md`).
- **Design:** Process flow (`design/flow.md`), three layout mockups (`design/mockups/option-1.html`–`option-3.html`), design decision (`design/decision.md`), user stories (`specs/user-stories.md`), and v1 spec (`specs/v1-spec.md`).
- **Implementation:** LifeSync Planner v1 app in `app/` (weekly calendar, to-dos, reminders, notes, Work/Home filters) plus Labs 1–2 apps.
- **Testing:** Automated Vitest unit tests (`app/src/lib/planner.test.ts`) and usability test notes (`design/usability-test-1.md`).
- **Deployment:** Live web app deployed on Vercel at https://mbaldwin4-systems.vercel.app (linked in `README.md` in commit `70dbbc4`).

**Against the plan:**
- *"Anyone can open the app and decipher between to-dos, calendar schedules, and reminders, and they can also switch between 'home-life' and 'work-life' (or mix them if needed)."* → The deployed app at https://mbaldwin4-systems.vercel.app is publicly reachable and includes a weekly calendar alongside separate To-Dos, Reminders, and Notes tabs, plus `All`, `Work`, and `Home & Family` filter pills (`app/src/components/WeeklyCalendar.tsx`, `app/src/components/PlannerSections.tsx`). (Note: after Lab 6, signing up/signing in with a free account is required to store data in Supabase.)
- *"I'd know it's finished when my user is satisfied with the result and doesn't rely on any other app to keep track of her schedule."* → `design/usability-test-1.md` documents initial usability testing, while `discovery/interview-3.md` lists additional requested features not included in v1 (such as Outlook calendar import, shopping list, day/month views, custom colors, and extra categories).

## Retro

1. **Did you hit the goal? Yes, partly, or no, and why.**
   partly, only because I havent firgured out how to do most of the technicsl details yet.

2. **About how many hours did you spend on this sprint, all in?**
   I would say i worked on it for 3-5 hours

3. **If the plan changed, why?**
   I wouldnt say it changed, there were just add-ons that she wanted so its going to look more complex in the end.

4. **Actual difficulty, 1 to 5, and why it differed from what you predicted.**
   I predicted it would be a 4/5 on difficulty just because I'm still learning and figuring out new ways of making the app perfect. 4/5

5. **What will you change next sprint (or on your next project)?**
   I am going to make the app bettwer to read, use, and costomizagble.

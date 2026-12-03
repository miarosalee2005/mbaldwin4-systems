# Requirements: LifeSync Planner

## Problem statement
Busy working parents and students struggle to keep work and personal commitments in one clear view because they split their schedule across Outlook (for work), rare phone reminders, physical notebooks, and crowded paper family calendars (Interview 1, Interview 2). As a result, they repeatedly miss weekly personal or group commitments when work runs late, forget others' plans for the week, and feel overwhelmed trying to switch between separate apps just to remember what needs to be done first (Interview 1, Interview 2).

## Job to be done
When I'm balancing work deadlines, personal tasks, and family/home plans for the week, I want one free, easy-to-read place with my calendar, to-dos, reminders, and notes, so I can see what is coming up and decide what to get done first without missing important commitments.

## Users and stakeholders
| Role | Who (initials or title) | What they need from the system |
|---|---|---|
| Primary user | Working parent / busy student (using Outlook + separate reminder/note tools) | One clear place to view and update calendar events, to-dos, reminders, and notes—and quickly see what to focus on first |
| Stakeholder (pays, approves, or is affected) | Family members / household group | Shared visibility into upcoming weekly events and chores without everyone having to pay for a subscription |

**Not for:** Large corporate teams needing complex enterprise project management (like Jira) or paid multi-seat team suites.

## Persona
A working parent and/or busy student who uses Outlook mainly for work and tries not to mix personal life into it, relies on a physical family calendar and a paper notebook at home, and rarely enters phone reminders. Their goal is to stop missing weekly personal commitments and keep work and home tasks organized in one place without paying for an expensive shared calendar app.

## Current process (as-is)
1. Check Outlook Calendar for work meetings and deadlines during the workday.
2. Jot down personal tasks, chores, and reminders in a physical notebook or on paper lists (occasionally adding a phone reminder).
3. Write family activities onto a physical wall/paper calendar—when space runs out or someone forgets to write an event down, it gets missed.
4. Work late trying to finish tasks without noticing upcoming evening/weekly commitments until it is too late to leave.
5. Switch across multiple disconnected tools (Outlook, phone reminders, notes, paper lists) to figure out what is happening this week.

## Journey map
```mermaid
journey
  title Managing work and personal week today
  section Morning planning
    Check Outlook for work schedule: 4: Primary user
    Check physical notebook & paper chore list: 3: Primary user
  section During the workday
    Focus on finishing work tasks: 3: Primary user
    Miss notice of evening group meeting: 1: Primary user
  section Evening & family coordination
    Check cramped physical family calendar: 2: Primary user, Family
    Realize someone's plan was forgotten: 1: Primary user, Family
```

## Functional requirements
| ID | The system shall... | Priority (Must / Should / Could / Won't) | Source |
|---|---|---|---|
| FR-1 | Allow users to create, view, edit, and complete to-do items with due dates and categories (Work / Home / Personal) | Must | Interview 1, Interview 2 |
| FR-2 | Display an easy-to-read calendar where users can add, edit, and view upcoming events and deadlines | Must | Interview 1, Interview 2 |
| FR-3 | Support reminders for upcoming events, work deadlines, and important tasks so users get clear advance notice | Must | Interview 1, Interview 2 |
| FR-4 | Provide a notes section where users can write, view, and update notes alongside their schedule and tasks | Must | Interview 1, Interview 2 |
| FR-5 | Let users filter or separate Work vs. Home/Personal items while still seeing everything due today in one place | Should | Interview 1, Interview 2 |
| FR-6 | Support recurring weekly tasks/chores so routine items are not forgotten | Should | Interview 2 |
| FR-7 | Provide an AI prioritization assistant where the user can ask what to get done first based on their tasks and schedule | Could | Interview 2 (planned for Lab 8) |

## Non-functional requirements
| ID | Category (usability, security, performance, privacy, cost) | Requirement | Source |
|---|---|---|---|
| NFR-1 | Cost | The core app must be free to use so cost does not stop users or households from adopting it | Interview 1 |
| NFR-2 | Usability | The calendar and daily task view must be uncluttered and easy to read and change in a few clicks | Interview 2 |
| NFR-3 | Privacy / Security | Each user's tasks, events, reminders, and notes must be private to their own signed-in account | Lab 6 / Standard |
| NFR-4 | Reliability | Saved tasks, events, reminders, and notes must persist reliably across sessions and devices | Interview 1, Interview 2 |

## Riskiest assumption
Busy people who already keep work in Outlook and jot notes on paper will actually switch to entering and checking both work/personal tasks, events, reminders, and notes in one unified app if it is faster and simpler than juggling separate tools.
**How to test it:** Build a simple v1 web app in Lab 4 and watch a real user (from our interviews) add an upcoming week of events, tasks, reminders, and notes in a 5-minute usability test without instructions.

## MVP scope
**In:**
- FR-1: Create, edit, and complete to-dos (with Work/Home tags and due dates)
- FR-2: Easy-to-read & editable calendar/events view
- FR-3: Reminders for upcoming events and tasks
- FR-4: Built-in notes section

**Out:**
- Paid multi-user billing / team permissions (Interview 1 showed paid apps block adoption)
- Full two-way Outlook enterprise sync (too complex for v1; manual entry first)
- AI prioritization chat (FR-7 — saved for Lab 8 once the core database and UI are solid)

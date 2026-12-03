# Main Process Flow (S1, S2, S3: Planning and Staying Ahead of the Day)

This flowchart models the core flow from [specs/user-stories.md](../specs/user-stories.md), including empty states and validation error paths.

```mermaid
flowchart TD
    A["User opens LifeSync Planner"] --> B{"Any items saved?"}
    B -- No --> C["Show empty states: No tasks, events, reminders, or notes yet"]
    C --> D["User chooses action: Add Task, Event, Reminder, or Note"]
    B -- Yes --> E["Display Coming Up Soon reminders banner, Calendar, To-Dos, and Notes"]

    E --> F{"What does the user do?"}
    F -- "Filter Work / Home" --> G["Filter visible tasks and events by category"]
    G --> E
    F -- "Check off a To-Do" --> H["Mark task completed and save"]
    H --> E
    F -- "Dismiss a Reminder" --> I["Mark reminder done and remove from alert banner"]
    I --> E
    F -- "Add or Edit Item" --> D

    D --> J{"Which form?"}
    J -- "To-Do" --> K{"Task title non-empty?"}
    K -- No --> KErr["Show error: Enter a task title before adding."] --> D
    K -- Yes --> SaveTodo["Save task with category and due date"] --> E

    J -- "Calendar Event" --> L{"Title and date provided?"}
    L -- No --> LErr["Show error: Please enter both an event title and a date."] --> D
    L -- Yes --> SaveEvent["Save event and update calendar order"] --> E

    J -- "Reminder" --> M{"Message and date/time provided?"}
    M -- No --> MErr["Show error: Add both a reminder message and a date/time."] --> D
    M -- Yes --> SaveRem["Save reminder and refresh Coming Up Soon banner"] --> E

    J -- "Note" --> N{"Note text non-empty?"}
    N -- No --> NErr["Show error: Write something in your note before saving."] --> D
    N -- Yes --> SaveNote["Save note with updated timestamp"] --> E
```

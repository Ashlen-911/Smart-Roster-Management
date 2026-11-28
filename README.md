# DataStraw — Smart Roster Management System
### D2C Operations & Customer Experience Scheduling Engine

A browser-based Smart Roster Management System built with **React 18, TypeScript, Vite, and Tailwind CSS** for D2C customer experience and operations companies. It deterministically balances 365-day brand SLAs and minimum process staffing with specialist working rules, weekly offs, and leaves.

---

## Technical Reflection & System Design Answers

### 1. How did you model employees, brands, processes, pods, and their relationships?
We modeled them as strongly-typed relational entities: Pods contain a Pod Lead and group Specialists and Brands; Brands configure operating calendars and daily minimum staffing per Process (CS, ACC, Retention, NDR); and an Assignment entity maps Specialists to Brands and Processes with specific roles (Primary, Backup, Shared) and FTE allocations.

### 2. How does your system generate a roster and determine whether it satisfies the required constraints?
The engine evaluates monthly dates against each process's operating calendar (e.g., 365-day vs. Mon–Sat) and specialist availability (leaves, comp-offs, weekly offs). It assigns primary staff, pulls available backups where needed, and validates the roster against hard SLA constraints (uncovered working days, double-booking) and soft preferences (consecutive days, requested day-offs).

### 3. How did you handle the difference between single-resource brands and brands with multiple employees?
Single-resource brands (~80%) have one primary specialist assigned to all brand processes at 1.0 FTE, with any absence immediately flagged as a hard single-point-of-failure (SPOF) gap. Multi-employee brands (~20%) have shared or split FTEs across processes, allowing higher coverage redundancy and automated peer backup support within the pod.

### 4. What happens when an employee manages all processes for a brand but is unavailable on a required working day?
The system immediately flags a hard coverage gap and blocks silent roster validity. It generates ranked candidate recommendations (same-pod certified specialists with 0 duties on that day) allowing 1-click backup deployment, or surfaces the gap for operational re-planning.

### 5. How does your system handle conflicting requirements or insufficient staffing?
It strictly separates hard conflicts (SLA breaches, double-bookings, unbacked leaves) from soft violations (preferred weekly off shifted to cover mandatory 365-day shifts). It highlights gaps visually with pulsing badges, provides actionable multi-tier backup suggestions, and allows 1-click auto-resolution to restore 100% compliance.

### 6. Which parts of the process did you automate, and which did you leave under human control? Why?
We automated calendar schedule generation, SLA gap detection, backup candidate scoring, fairness calculations, and change notifications for speed and mathematical consistency. We left leave approvals, final backup assignment, plan selection, and publishing workflows under Pod Lead and Ops Manager control to preserve human context, operational judgment, and contractual accountability.

### 7. If the company doubled its team and brand count, what would you change about your solution?
We would migrate state storage from localStorage to a relational database (PostgreSQL) with a backend constraint solver (e.g., OptaPlanner or OR-Tools). We would also add virtualized table rendering to keep 60+ rows fluid and implement automated cross-pod shift bidding.

### 8. If you had one additional week to work on this, what would you improve first?
We would build bi-directional peer shift swapping with mobile push notifications and two-way calendar sync (Google Calendar / Outlook). We would also enhance the AI explainer with real-time Slack/WhatsApp webhooks for specialist confirmations.

---

## Project Structure

```
datastraw/
├── .env.example                               # Environment template
├── .gitignore                                 # Git ignore patterns
├── index.html                                 # HTML5 entrypoint
├── package.json                               # Dependencies & scripts
├── postcss.config.js                          # PostCSS config
├── README.md                                  # Reflection questions & project structure
├── tailwind.config.js                         # Tailwind CSS styling tokens
├── tsconfig.json                              # TypeScript strict configuration
├── tsconfig.node.json                         # Node TypeScript config
├── vite.config.ts                             # Vite configuration
└── src/
    ├── main.tsx                               # React root
    ├── App.tsx                                # Main application controller & modal hub
    ├── index.css                              # Custom scrollbars, spotlight, & theme styles
    ├── types/
    │   └── index.ts                           # Domain models, SLAs, workflow, and conflict types
    ├── data/
    │   └── seedData.ts                        # 33 specialists, 15 brands, 4 pods, initial leaves
    ├── engine/
    │   ├── calendar.ts                        # Calendar evaluation and operating rules
    │   ├── scheduler.ts                       # Deterministic roster generation & re-planning
    │   ├── validator.ts                       # Hard & soft constraint validation engine
    │   ├── fairness.ts                        # Rest day equity & preference metrics calculator
    │   ├── aiAdvisor.ts                       # AI conflict diagnostic & trade-off explainer
    │   ├── scenarios.ts                       # Plan scenarios comparator engine (Plans A, B, C)
    │   ├── exporter.ts                        # CSV, Excel TSV, and Google Sheets exporters
    │   └── storage.ts                         # LocalStorage state persistence & seed reset
    ├── components/
    │   ├── Navbar.tsx                         # Header, period selector, governance & tool pills
    │   ├── ConflictDrawer.tsx                 # Severity filtering & conflict resolution drawer
    │   ├── InPlaceConflictInspector.tsx       # Table cell issue inspector & 1-click backup solver
    │   ├── ResolutionSummaryModal.tsx         # Audit log and changelog of applied fixes
    │   ├── EditDayModal.tsx                   # Individual shift status & leave override modal
    │   ├── PlanComparatorModal.tsx            # Side-by-side alternative plan scenarios comparator
    │   ├── ApprovalWorkflowModal.tsx          # Pod lead sign-offs & ops manager publishing workflow
    │   ├── NotificationCenterModal.tsx        # Published roster change notifications & dispatch
    │   ├── ExportModal.tsx                    # CSV, Excel, and Google Sheets export dialog
    │   ├── FairnessModal.tsx                  # Labor fairness & preference satisfaction analytics
    │   └── AIConflictModal.tsx                # AI root-cause & trade-off diagnostic explainer
    └── views/
        ├── CompanyView.tsx                    # Company-wide monthly schedule matrix
        ├── PodView.tsx                        # Pod-wise roster & staffing health
        ├── BrandView.tsx                      # Brand-wise staffing, calendar, & daily coverage
        ├── ProcessView.tsx                    # Process-wise daily coverage tracker
        ├── EmployeeView.tsx                   # Individual specialist monthly timeline
        └── ConfigView.tsx                     # Dynamic entity manager (Brands, Pods, Specialists, Rules)
```

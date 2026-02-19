# VANTAGE / Access — MVP Specification

## Purpose

MVP = proof that the system works. One vertical slice that demonstrates value and is demoable.

---

## In Scope (MVP)

| # | Feature | Description | Priority |
|---|---------|-------------|----------|
| 1 | Student sign up + profile | Basic identity: name, email, school, graduation year, availability | P0 |
| 2 | Company sign up + profile | Basic org info, verification | P0 |
| 3 | Project posting | Company creates project with deliverables, criteria, pay, deadline | P0 |
| 4 | Project board (view) | Students see available projects with key info | P0 |
| 5 | Project claiming | Student claims project → slot locks, timer starts | P0 |
| 6 | Project workspace | Brief, checklist, upload area, process log field | P0 |
| 7 | Submission | Student submits deliverables + process log | P0 |
| 8 | Company review | Approve / request revisions / reject | P0 |
| 9 | Verified badge | Approved work → "Verified Proof-of-Work" on profile | P0 |

**Core flow:** Student claims project → submits work → company approves → badge appears on profile.

---

## Explicitly Out of Scope (Post-MVP)

- [ ] Payments automation
- [ ] Reputation/XP algorithms
- [ ] AI detection / anti-fraud
- [ ] Blockchain verification
- [ ] Crash course / qualification gate
- [ ] Skill map / progression UI
- [ ] Message threads (company ↔ student)
- [ ] Search/filter sophistication
- [ ] Mobile app

---

## GitHub Issues Checklist

Copy-paste as individual issues:

```
[ ] #1 Student registration with profile (name, email, school, grad year, availability)
[ ] #2 Company registration with basic org info
[ ] #3 Company: Create project (title, description, deliverables, criteria, pay, deadline)
[ ] #4 Project board: List available projects for students
[ ] #5 Project claiming: Student claims → locks slot, starts timer
[ ] #6 Project workspace: View brief, upload files, write process log
[ ] #7 Submission: Submit deliverables + process log
[ ] #8 Company: Review submission (approve / request revision / reject)
[ ] #9 Profile: Display verified badges for approved work
[ ] #10 Auth: Role-based access (student / company / admin)
```

---

## Success Criteria

- A student can sign up, claim a project, submit work, and see a verified badge after company approval.
- A company can sign up, post a project, and approve a submission.
- The flow is demoable in under 5 minutes.
- Stack: Next.js, Tailwind, PostgreSQL, Prisma, NextAuth.

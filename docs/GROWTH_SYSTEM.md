# StudyFlow Studio — Discovery & Growth System

**Developer:** Averella Mcclean  
**Course:** CS 360  
**Last updated:** December 5, 2026  
**Project status:** Locally hosted functional prototype

## 1. Product and Target Audience

StudyFlow is a student productivity assistant designed for college students balancing academic, work, and personal responsibilities.

Its primary value is helping students turn overwhelming responsibilities into manageable next steps through rule-based planning, task organization, deadline reminders, and focus sessions.

## 2. Discovery and SEO

StudyFlow includes:

- A dedicated About page describing its audience, features, benefits, and limitations.
- Descriptive page titles and meta descriptions.
- Mobile viewport configuration.
- Schema.org SoftwareApplication structured data.
- Dynamically generated robots.txt and sitemap.xml routes.
- Environment-based public URL configuration.

Public search indexing, canonical URLs, social sharing metadata, and Search Console verification remain future deployment tasks.

## 3. Performance and Accessibility

A Chrome Lighthouse audit was conducted on the locally hosted About page on December 5, 2026.

| Category | Score |
|---|---:|
| Performance | 92/100 |
| Accessibility | 96/100 |
| Best Practices | 100/100 |
| SEO | 100/100 |

Evidence: [Lighthouse audit screenshot](screenshots/lighthouse-audit.png)

These results apply to the local About page and do not represent a complete application accessibility audit or production performance measurement.

## 4. Acquisition and Activation

The proposed user journey is:

About page → Open workspace → Create account → Onboarding → Create first task → Generate first plan.

Existing activation features include account registration, a quick tour, guided planning, independent planning, and an empty-state prompt encouraging users to create their first task.

## 5. Retention and Engagement

StudyFlow encourages continued engagement through:

- Personalized daily planning.
- User-controlled deadline reminders.
- Task completion and progress tracking.
- Focus sessions.
- Moss, an optional companion that rewards productive actions without penalizing missed deadlines or breaks.

## 6. Growth Measurement Plan

The following metrics are proposed for future measurement:

| Metric | Definition |
|---|---|
| Acquisition | Number of unique About page visitors |
| Registration conversion | Registrations divided by unique visitors |
| Activation | Percentage of new users creating their first task |
| Planning adoption | Percentage of users generating a plan |
| Retention | Percentage of users returning within seven days |
| Task completion | Completed tasks divided by created tasks |

External analytics, conversion tracking, and production growth dashboards have not been implemented. No production traffic or conversion statistics are currently available.

Future analytics should avoid collecting private task descriptions or unnecessary personal information.

## 7. Growth Review Cadence

- Weekly: Review activation, usability issues, and user feedback.
- Monthly: Review acquisition, retention, and feature adoption.
- Quarterly: Reevaluate positioning, accessibility, and growth priorities.

## 8. Signal-to-Action Rules

The following rules are proposed starting points and will be refined using actual user data.

| Signal | Proposed action |
|---|---|
| Low registration conversion | Review About page messaging and registration friction |
| Low activation | Simplify onboarding and first-task creation |
| Low planning adoption | Improve planner instructions and visibility |
| Low retention | Gather feedback about recurring user needs |
| Lighthouse score below 90 | Investigate and prioritize relevant audit findings |
| Mobile layout issues | Review responsive styling and repeat browser testing |

## 9. Initial Review

The December 5 review established a local Lighthouse baseline and confirmed the presence of SEO metadata, structured data, onboarding features, and sitemap and robots routes.

The next steps are to investigate accessibility findings, improve mobile layouts, and prepare deployment configuration. A complete production growth feedback loop remains pending.

## 10. Future Roadmap

| Task | Proposed target |
|---|---|
| Review accessibility and mobile layout issues | December 8, 2026 |
| Review social sharing metadata | December 11, 2026 |
| Evaluate HTTPS deployment | December 31, 2026 |
| Configure production sitemap and Search Console | Within one week of deployment |
| Implement privacy-conscious analytics | Within two weeks of deployment |
| Establish growth dashboard and first production review | Within one month of deployment |

These are proposed targets, subject to development capacity and deployment readiness.

## 11. Supporting Evidence

- [About page](../public/about.html)
- [Website metadata](../index.html)
- [Server and SEO routes](../server/app.js)
- [Environment configuration](../.env.example)
- [Automated testing results](TEST_RESULTS.txt)
- [Lighthouse audit](screenshots/lighthouse-audit.png)
- [Project repository](https://github.com/averellam/StudyFlow_Studio)

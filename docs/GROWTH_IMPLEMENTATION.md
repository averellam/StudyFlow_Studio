# Growth implementation extension

Run from repository root: `node --test growth/generate.test.mjs`, then `node growth/generate.mjs`, then `npm run build` and `npm start`. Generated audience and campaign HTML is static and does not change the React workspace. Use an actual HTTPS PUBLIC_URL only after deployment. The separate growth-sitemap.xml is a generated candidate, not yet the live server sitemap.

## Add an audience or campaign
Add a unique lowercase audience ID, title, description, H1, value, proof path and keyword to growth/content.json. Add a campaign with unique ID, existing audience ID, channel, medium, headline, description, CTA, offer and KPI. Fixed product, pricing and legal fields cannot be overridden. Run validation and generator, inspect the generated HTML and check the campaign link using the exported utm function. No paid campaign is live.

## Search baseline
Not indexed yet: student planner; college student planner; daily study planner; student deadline planner; college work schedule planner; student task organizer; time budget planner; study focus planner; student reminder app; planner for overwhelmed students. First target: student planner for work and college, because it matches the existing audience and features.

## Paid test (assumptions only)
Google Search, working and busy college students. $50 total / $1 assumed CPC = 50 clicks; 10% assumed signup rate = 5 signups; $10 assumed cost per signup. Proposed cap $5/day, pause after 20 clicks without signup, no launch without Averella's approval. No spending authorized.

## 90-day plan (proposed)
Averella: Dec 6–19 prepare pages, test links and consent; Dec 20–Jan 2 evaluate deployment and recruit voluntary testers; Jan 3–Feb 2 review feedback and indexing; Feb 3–Mar 5 evaluate acquisition and decide whether to run paid test. Ask campus clubs and student communities for permission before sharing; follow each community's self-promotion rules.

## Tracking plan (not yet instrumented)
page_view: public page loaded; campaign_id, source, medium. sign_up: successful server registration; campaign_id, source, medium. first_task: first successful task creation; campaign_id. plan_generated: successful plan generation; campaign_id. No emails, task titles, tokens or raw URLs in growth properties. Existing app interaction logs are separate operational data, not campaign analytics.

## Operations
Averella owns weekly activation/feedback review, monthly acquisition and retention review, quarterly positioning and accessibility review. Low signup rate (analytics) -> campaign generator CTA; low activation (product) -> site generator help copy; low impressions (Search Console) -> site generator title; low ad relevance (ad platform) -> campaign generator headline. All thresholds and actual data remain pending.

## Verification limits
The earlier desktop Lighthouse baseline applies to the original About page only. New pages need browser and mobile audits, share preview and schema validator evidence. AI assistant baseline requires actual runs in three assistants. No external analytics, live ad accounts or public deployment are claimed.
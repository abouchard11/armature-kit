# Armature — who does what (autonomous operating plan)

*Draft, 2026-12-31. What each "staff" function looks like when it runs without a person, what stays with Alex, and the order to switch it on.*

## What Armature actually is, commercially

Armature is not a SaaS. It is a free, open-source kit whose job is to **prove taste and shorten builds**:

1. Every MidnightDev site starts at "looks expensive" in an hour rather than a week.
2. It is the visible proof-of-craft that sells the build service: a public repo, a live showcase, a docs page.
3. It can carry two small revenue lines: template packs (one-off) and the done-for-you "Armature site".

If a line does not do (1) or (2), it is not worth building.

## The roster (agents, not people)

| role | does | cadence / trigger | human gate |
|---|---|---|---|
| **Pattern scout** | Firecrawl teardown of 8–10 flagship sites → picks one pattern → adds it to the kit as a component or token → ships a changelog entry + demo section | monthly | Alex signs off the look before merge |
| **Growth writer** | Launch post, weekly changelog note, one comparison page per quarter ("Armature vs Tailwind Plus vs a Framer template"), screenshot cards rendered from the live kit | weekly; posts via X/Buffer API | Alex approves copy; no auto-post until 3 posts in |
| **Sales engineer** | Picks 20 target sites a day, rebuilds hero/pricing with Armature in a scratch folder, deploys a preview URL, sends a 3-line email: "Rebuilt your homepage on Armature — here it is, 2 min." (evidence-led outbound, same lane as AsideBot) | 20–30/day, capped, one sender | Reply handling → Alex takes the call |
| **Inbound qualifier** | Answers contact email / form in minutes: what are you building, kit or a build, budget range, books a call (Calendly), drafts a scope memo | real time | Alex confirms scope and price |
| **Support** | GitHub issue triage, repro, docs answer, opens a fix PR (the kit is 4 CSS files and one script — an agent can really patch it) | daily | PR review before merge |
| **QA / ops** | On every push: screenshot matrix (1440 + 390, light + dark, 3 pages), console/overflow check, Lighthouse; alerts if the live site breaks | every push | none — report only |
| **Books** | Stripe checkout, receipts, monthly one-line P&L (templates sold, calls, hours spent) | monthly | none |

## What stays human

- **Price and offer.** Never let an agent quote a new number.
- **The first ten customers.** Agents bring the preview and the email; Alex or a person closes.
- **The flagship look.** The kit's taste is the product; an agent proposes, a person approves.
- **Deciding what not to build.** Autonomy multiplies focus; it does not supply it.

## The three offers, ranked

1. **The done-for-you "Armature site"** — custom price (scope and a fixed quote agreed after the free preview), fixed scope, 5 business days. Sits on MidnightDev's existing services. Highest ticket, uses the kit as the demo. Sales engineer + inbound qualifier feed it.
2. **Template pack** — $79–$149 one-off: 5–6 landing/page templates built on the kit + the token sheet. Fully autonomous: growth writer posts demos, support answers, Stripe link collects. Tailwind Plus / Framer-template economics.
3. **Free kit as lead magnet** — stars, clones, "Built with Armature" backlinks → midnightdev.dev. Growth writer owns it; measure repo traffic and referral signups.

## Order of operations

- **Now (already live):** repo public, site on armature.midnightdev.dev. Nothing else needed to start.
- **Week 1–2:** launch (Show HN + X thread + r/webdev), 3 template sites built on the kit, template pack ready at a Stripe Payment Link. QA agent wired to every push.
- **Week 3–4:** support agent on GitHub issues; sales-engineer agent tested on 20 targets/day for a week — measure reply rate before scaling.
- **Month 2:** decide between double-down on template pack vs. services funnel on actual numbers: reply rate, pack sales, calls booked.

## Numbers to watch (one dashboard, monthly)

Stars · clones · demo page views · reply rate on restyle emails · calls booked · packs sold · revenue per hour spent.

## Budget

Vercel free tier, GitHub free. Paid: X API (already held), email sender (existing domain), ~tokens. Target under $100/mo until the first pack sells.

# MarketPilot AI portfolio case study

## The business problem

A dropshipping supplier needs to decide where to look for merchants, which merchants carry a compatible assortment, and who might handle supplier partnerships. The evidence is scattered across market reports, storefronts, marketplace listings, and company records. MarketPilot AI brings those decisions into a mobile-first workflow and carries the supporting evidence through to an editable outreach draft.

## How evidence informs each decision

- **Market selection.** Seller listings show commercial activity in a market. Purchase demand stays **Unknown** unless the evidence supports it. A numeric claim needs a passage that supports the amount, unit, year, geography, and metric. The app can leave the recommendation open when the evidence is too weak to choose a market.
- **Merchant qualification.** A prospect needs cited evidence of seller identity, category fit, and service in the selected country. The report names the matching categories and keeps gaps such as current turnover or integration capacity visible as **Unknown**.
- **Contacts and outreach.** A named contact needs public evidence of a current role at the same merchant. If that evidence is missing or conflicting, the app suggests a role to look for. When a contact is available, the user can edit and copy the email subject, email body, and LinkedIn message. The user decides whether to send anything.

## Two-minute walkthrough

Sign in and open **Try the demo** from the app navigation or merchant form. This repeatable walkthrough uses the saved Jeux Video Du Net evidence and a fictional contact. The account uses MongoDB, and the walkthrough runs without an OpenAI API key. [Local setup](../README.md#run-locally)

| Time | What to show |
| --- | --- |
| 0:00–0:25 | Start with **France · Video games** in Market comparison. Point out that the cited Cdiscount offer shows seller activity and purchase demand is **Unknown**. Select **Find prospects**. |
| 0:25–0:45 | Open the Jeux Video Du Net shortlist entry. Show the seller profile and the cited console offer, then select **Research merchant**. |
| 0:45–1:15 | In the **Sample report**, show the JVO identity, the **Met** catalogue fit for video games, and **Worth a discovery conversation**. Point out that current turnover and integration capacity are still **Unknown**. Select **View sample contact**. |
| 1:15–1:35 | Show **Camille Demo**, a fictional category coordinator who represents a possible gateway to the right team. Select **Draft outreach**. |
| 1:35–2:00 | Edit a line in the email and in the LinkedIn message. Use **Copy body** and **Copy LinkedIn message** to show how the user takes each draft into their own review process. |

## What was verified

- **Repeatable demo.** Chromium completed all five steps at 375px and 1440px with zero API or external requests. Editing and copying the email subject, body, and LinkedIn message passed at both widths. [Sprint 6B.4](WORKFLOW.md#sprint-6b4--try-the-demo)
- **Live research.** The France, Spain, and Italy Video games comparison ran live. After an attribution fix, a live France search shortlisted three of four candidates. Thome Media’s live report matched the merchant and showed a catalogue fit, and its contact search suggested a role when it found no verified person. A separate live run saved and reopened X-Arcade’s report in development MongoDB without repeating the research. [Sprint 6A](WORKFLOW.md#sprint-6a--full-journey-test) · [Sprint 6B.3](WORKFLOW.md#sprint-6b3-follow-up--france-video-game-prospect-attribution)
- **Verification limits.** The SELL regression accepted the supported French console hardware figure and rejected a mismatched figure from the same source. A separate Sprint 6A live JVO contact search reached the draft editor. The Sprint 6B.3 JVO rerun returned the role fallback. A single uninterrupted live run from market comparison through a newly verified contact to a draft remains unverified. [Sprint 6A](WORKFLOW.md#sprint-6a--full-journey-test) · [Sprint 6B.1](WORKFLOW.md#sprint-6b1--verify-numeric-market-claims) · [Sprint 6B.3](WORKFLOW.md#sprint-6b3-follow-up--france-video-game-prospect-attribution)

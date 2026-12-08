Going live
- AI-duo goes live with a push to main of calvinv1993-web/ai-duo, which Railway deploys.
- Claude builds and tests first (the whole suite: npm run test:ui), then posts READY with screenshots.
- Only after ✅ Approved on that READY, from Calvin or someone who may approve in AI-duo: Claude merges, runs the suite again, pushes to main and checks that the deploy succeeded.
- Then LIVE with the commit, also for a later fix of the same story.

Checking
- Claude checks the change himself on the live site after the deploy, with a test account, before saying LIVE: nobody else has to test it for him.

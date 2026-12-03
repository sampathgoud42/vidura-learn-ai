# Content QA, December 2026

All 271 lessons were checked: quiz answers, pseudocode and step highlights, the actor each step points at, and facts that go stale. An automated check confirms every quiz has a valid answer, every step points at a real actor, and every DSA code highlight matches its step.

## Diagrams that didn't match the caption

- **Azure VNet:** the internet actor was never used. The NSG step now shows traffic from the internet meeting the NSG, and a new "Allowed in" step shows port 443 reaching the web subnet. Peering now says "in the same region or across regions".
- **Amazon VPC:** the "Address space" step drew an arrow between two subnets. It now starts from a new VPC actor and says the range is then carved into subnets.
- **Amazon ElastiCache:** the Users actor was never used. A new first step shows a user opening a product page.
- **Deployment Strategies:** the Users actor was never used. A new first step shows users reaching the app through the load balancer.
- **Prompt Clinic, the X vs Y comparisons and the other comparison lessons:** these got new layouts in batches 1 and 2. A few steps were also re-pointed so the arrow follows the caption: array vs list Walk and Relink, the AI engineering Hybrid step, the DevOps blue/green Users step, net UDP, and sysdesign batch results.

## Facts brought up to date

- **Foundry Agent Service:** threads and runs became conversations and responses (Responses API), as in the agent service that went GA in March 2026. The quiz was updated to match.
- **AWS Security Hub:** the posture checks are now named Security Hub CSPM.
- **Microsoft Sentinel:** the lesson notes that Sentinel now lives mainly in the unified Defender portal. Azure portal support ends 31 March 2027.
- **Event Hubs retention:** up to 7 days on Standard, and up to 90 days on Premium and Dedicated.
- **CPU vs GPU:** a CPU has a handful of cores in a laptop and up to a couple of hundred in a big server. It used to say "a few dozen".
- **Batch APIs:** these are often about half price and finish within 24 hours.
- **How an LLM works:** the lesson now mentions that each new token reuses cached work from the earlier ones (the KV cache).
- **Docker:** the example image is now `node:24`, the current LTS.
- **MLOps snapshot:** the example version label is now `v2026-11`.

## Wording

- **Percentiles:** p99 now reads "1 in 100 requests is slower than this".

## Checked and left as they were

- **DSA:** all pseudocode, complexities and quizzes.
- **System design:** the estimate maths (1,200 QPS, 36 TB/year, four nines ≈ 52 min, base62^7 ≈ 3.5 trillion).
- **Networking:** TCP, TLS and HTTP versions.
- **Project management:** PERT, EVM, the communication-channels formula, and risk scoring.
- **SDLC/ADLC.**
- **Story concept.**
- **Aurora failover:** "usually within about a minute".

## More two-path layouts (added before publishing)

- **Model Cascades:** the small model sits on a green lane and the escalation to the large model on an amber lane.
- **Sync vs async communication:** the caller-waits lane is blue and the publish-and-react lane is amber.
- **Prompt Injection:** the untrusted web page is red with a ✗ mark, and the guard path is green.
- **Cache pitfalls:** the stampede to the database is a red arrow, and the fix through the cache is a green arrow.

# 61. Consumption Options for Generative Models

**Time Range:** 3:48:39 – 3:52:29  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=13719s

---

[03:48:39] Okay, so Asian platform consumption options. Asian platform gives you five options for provisioning the compute resources that run generative models. They differ in how you pay, how much capacity you're guaranteed, and how quickly your requests get served. The five are provisioned throughput, batch inference, and then three variants of pay go, which are standard, priority, and flex. Provision throughput guarantees dedicated compute capacity with fixed commitment pricing.

[03:49:14] You reserve a specific amount of throughput for a model ahead of time and pay a fixed price for it, whether or not you use all of it. That suits critical workloads requiring consistent low latency and guaranteed performance during traffic peaks. The reason it holds up under peaks is that your reserved capacity sits outside the shared pool that everyone else is drawing from. So a spike in demand from other customers doesn't slow your traffic down

[03:49:50] or get your requests throttled. Batch inference executes large volume asynchronous jobs at reduced token costs. You submit a whole data set at once and the results come back when the job finishes rather than request by request. That fits bulk offline processing tasks where real-time execution is unnecessary. Think of generating summaries for a large archive of stored documents overnight or labeling a training data set.

[03:50:26] Nobody is waiting on the other end of the request, so trading immediacy for a lower bill is a straightforward win. Moving to pay go, the standard tier provides flexible pay per token pricing with no upfront commitments. You're billed only for the tokens you actually send and receive. It handles standard workloads with variable or unpredictable traffic demands. Requests here are served from a large shared pool of capacity that Asian

[03:51:02] platform allocates dynamically across customers, which is what makes the option elastic. The trade-off is that when that pool is under heavy demand, your requests can be throttled. Priority pay go charges a premium rate for prioritized processing over standard requests. You still pay per token with no commitment, just at a higher rate. It's best for important workloads needing stronger reliability than standard pay go.

[03:51:37] Your requests get served ahead of standard ones, which makes throttling less likely. It's the middle ground when your traffic is too critical for standard, but too unpredictable to reserve capacity for. And Flex pay go offers discounted token rates for requests with lower processing priority, roughly half the standard rate. It suits cost sensitive tasks that tolerate slower response times. Your requests get served once higher

[03:52:14] priority traffic has been handled, so responses can take considerably longer. That's fine for things like background tasks where the extra weight is acceptable.

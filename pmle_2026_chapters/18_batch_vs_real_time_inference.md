# 18. Batch vs. Real-Time Inference

**Time Range:** 1:33:06 – 1:35:56  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=5586s

---

[01:33:06] Now let's take a quick look at model deployments. When you deploy models, you have two main approaches for serving predictions, either batch or real-time inference. And the choice depends on your business requirements and timing constraints. Let's start with batch inference, also called offline inference. Batch processing usually runs on scheduled processing intervals or is triggered by another process or human. It handles large volumes of data with low frequency.

[01:33:43] You're typically processing many thousands or millions of records all at once. The system is latency tolerant, meaning [clears throat] it can take minutes or even hours to complete. And the results are usually stored somewhere for later use, like updating a database with customer risk scores. A common example would be monthly customer loan risk scoring, where you process your entire customer base overnight every week to see who is at risk of not being able to pay back their loans.

[01:34:20] Looking at the diagram, we have a batch server processing large data sets according to a schedule shown by the clock icon. The results get written back to a database where other systems can access the precomputed predictions when needed. [gasps] Now let's look at real-time inference, also called online inference. This approach delivers millisecond-scale response times, processing one prediction request after the other rapidly. Each prediction happens immediately through API responses

[01:34:56] following a low volume but high frequency pattern. As an example, you can think of credit card fraud detection where each transaction needs an instant decision as the customer is standing at the checkout. The diagram above shows this pattern. Requests come into a cloud API endpoints and predictions are returned immediately. There is no batch processing or storage step here, just direct request-response cycles

[01:35:32] happening continuously throughout the day. The key insight is matching your inference pattern to your business need. If you can wait hours for results and need to process everything at once, use batch. If you need instant decisions for individual cases, use real-time.

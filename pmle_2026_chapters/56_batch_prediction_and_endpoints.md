# 56. Batch Prediction and Endpoints

**Time Range:** 3:30:30 – 3:33:41  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=12630s

---

[03:30:30] Okay, so batch prediction in Asian platform is a feature you can use to process large data sets in bulk. This approach works well for high volume non-real-time prediction tasks. You can provide input data from several sources as shown on the left. You can use BigQuery tables or JSONL files in cloud storage as inputs or you can upload your own JSONL file in the Asian platform batch prediction interface. The batch prediction job then processes

[03:31:06] all this data through your model and then writes results to your chosen destination on the right. You can send output back to BigQuery tables for further analysis or store the results as JSONL files again in cloud storage. Here are a few example use cases. Customer churn prediction where you might analyze your entire customer base monthly or quarterly to identify who's likely to leave so you can proactively reach out with retention offers. Demand forecasting where you might run

[03:31:43] weekly or monthly predictions across thousands of products to optimize inventory levels and supply chain planning. And lead scoring where you might use your CRM database as input to score and rank thousands of sales leads giving your sales team a prioritized list for outreach campaigns. You get the idea. These are all huge data sets and they don't need to be analyzed in real time. Also, since batch prediction doesn't

[03:32:18] require a deployed endpoint you only pay for the compute used during the job making it cost effective for these kinds of periodic large scale jobs. Now for Asian platform endpoints. So let's take a step back and address a common misconception. When you train a machine learning model, the model itself is not actually usable in its raw form. You are producing a function, a file that contains architecture, weights and

[03:32:54] parameters. But this file alone can't accept requests from users or applications. It just sits there. To make a model usable in the real world, you need infrastructure around it. Something that can load the model into memory, accept HTTP requests, run model interface on input data and return predictions, all while ensuring scalability and reliability. Asian platform endpoints provide this infrastructure.

[03:33:29] It's a managed service that takes care of the servers and containers necessary to make your model actually useful in the real world.

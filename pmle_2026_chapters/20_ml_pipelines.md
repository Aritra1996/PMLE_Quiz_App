# 20. ML Pipelines

**Time Range:** 1:37:39 – 1:39:33  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=5859s

---

[01:37:39] Okay, so ML pipelines. ML pipelines automate the entire machine learning workflow. Think of a pipeline as a series of connected steps that can run automatically without human intervention. Let's see how this typically looks. We have the fundamental steps involved in any ML workflow, data ingestion, data preparation, model development and training, model evaluation, model deployment, and model monitoring. In a pipeline, these steps are connected in an automated sequence.

[01:38:16] Notice as well how the process can loop back on itself automatically. If the monitoring step detects data drift, it can automatically trigger a retrain with new data. Or if you simply want to update the model using the same data with different parameters, the pipeline can handle that as well. So ML pipelines automate the entire workflow, and this automation ensures consistency and reduces human error. You can set up rules and thresholds so the pipeline knows when to take action

[01:38:53] like retraining and when to alert you to potential issues. Pipelines can respond to new data arriving, react to model performance degrading below certain thresholds, or simply run on a scheduled basis. As long as you set your pipeline up thoughtfully, your ML system can stay current with minimal manual intervention. Essentially, pipelines transform manual, error-prone tasks into a repeatable, automated process that operates reliably

[01:39:29] at scale.

# 62. Agent Platform Pipelines

**Time Range:** 3:52:29 – 4:01:30  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=13949s

---

[03:52:29] So earlier we talked about how ML pipelines can loop back on themselves automatically, triggering a retrain when monitoring the text data drift. In Asian platform, pipelines are structured as a directed acyclic graph or DAG, meaning the steps are connected in one direction with no loops that would create circular dependencies. This raises a question, though. How is it possible to retrain or update a model if cycles are not allowed? Since retraining naturally involves

[03:53:05] going back to earlier steps like data ingestion. Retraining cycles and triggers happen at the orchestration level by starting new DAG runs, not within the DAG structure itself. So each individual pipeline execution remains acyclic. Think of it this way. When model monitoring detects data drift or performance degradation, it doesn't look back within the same pipeline run. Instead, it triggers a completely new pipeline execution.

[03:53:41] For example, our churn prediction model might run successfully on Monday. That's DAG run one. Then on Friday, monitoring detects that customer behavior patterns have shifted significantly. This triggers DAG run two with fresh data, but it's an entirely separate execution starting from data ingestion again. The same pipeline definition gets reused, but with different parameters like new date ranges, updated data sources, or incremented version numbers.

[03:54:18] So there are two ways a pipeline execution gets kicked off, on a scheduled or from a trigger. With a schedule, you define a recurring cron expression for your pipeline through the Asian platform scheduler API. And a new run starts on that cadence, whether that's nightly, weekly, or monthly. Nothing needs to happen in your environment for it to fire. With a trigger, the run starts in response to an event. A common pattern is a cloud run function

[03:54:53] that submits a new pipeline job. That function could be invoked, for example, by a new file landing in a cloud storage bucket or by a pubsub message published when upstream data is read. In agent platform pipelines, execution caching reuses outputs from previous runs when the inputs and parameters of a step remain unchanged. Agent platform computes a signature for each component from its inputs, its

[03:55:28] arguments, and its definition. And if a previous execution in the same project matches that signature, the stored output is handed straight to the next step instead of running the components again. That has a direct effect on cost and on how quickly you get results back. Caching reduces overall runtime and compute costs by skipping redundant steps, which is significant when the skipped step is something like a multi-hour training job or a large BigQuery extraction.

[03:56:09] Caching is enabled by default and you can change that at two levels. You can switch it on or off for a single step or for the entire pipeline run, which overrides the individual step settings. You would switch it off for a step when you want it executed fresh every time. For example, when you are modifying the code inside that step and you need to see the result of every change. So in this example, in run one, nothing has been executed before, so all three

[03:56:45] steps run normally. Each one takes 5 minutes, so the pipeline takes 15 minutes end to end. In run two, the inputs to step two are identical to what they were the first time. So step two is skipped and its result is pulled from the previous runs output. Step one and step three still execute taking five minutes each. So the total drops to 10 minutes. So caching gives you cheaper faster

[03:57:20] iteration on pipelines you run repeatedly while still letting you force a fresh run where you need one. So with Asian Platform pipelines you define your pipeline using either the Kubeflow Pipelines SDK or the TensorFlow Extended SDK. Once your pipeline is defined you no longer need to worry about how to run it or where it runs. Asian Platform Pipelines takes care of the rest. Asian Platform Pipelines abstracts away

[03:57:56] the orchestration and infrastructure layers. They are fully managed for you. That means no Kubernetes cluster setup, no manual scaling, no separate orchestration engine to maintain. You just focus on writing your pipeline logic and Asian Platform takes care of executing it. Regardless of which SDK you use both compile down to a standard pipeline spec essentially Kubeflow pipelines and Asian Platform Pipelines handles the rest.

[03:58:34] Now let's look at prebuilt components which save you from writing every pipeline step from scratch. These are prebuilt Kubeflow Pipelines components that wrap common Asian Platform operations like training, deployments, and prediction into ready-made pipeline steps. Instead of writing the Python code, packaging it into a container and calling the API yourself. You import the components, pass it a few arguments, and it becomes a step in your pipeline.

[03:59:11] They also include components for other services like BigQuery, Dataflow, and Managed Spark. So a pipeline isn't limited to AI platform operations. You can run a Dataflow job for preprocessing or a Managed Spark job for large-scale transformations as regular steps in the same workflow. Let's look at some examples. The first one is Custom Training Job Op, which launches a custom training job using the Custom Job API. This is what you would use when you are

[03:59:46] bringing your own training code in a container rather than relying on a managed training service. The second one is AutoML Image Training Job Run Op, which runs an AutoML training job on image data and returns a trained model. And there are equivalent components for tabular, text, and forecasting data. The third one is Hyperparameter Tuning Job Run Op, which creates a hyperparameter tuning job and waits for it to finish.

[04:00:21] And the trial results come back as an output that the next step in the pipeline can read. The fourth one is Model Upload Op, which uploads a trained model to Model Registry. The fifth one is Model Deployed Op, which deploys an uploaded model to an endpoint for online predictions. Next, we have Model Batch Predict Op, which runs batch predictions on data from Cloud Storage or BigQuery. The results are written back out to either of those two destinations.

[04:00:58] And the last one is BigQuery Predict Model Job Op, which runs ml.predict on a BigQuery ML model. And aside from Asian platforms pre-built components, Kubeflow pipelines can load a component directly from a URL pointing to a GitHub repository. This lets you reuse components like community shared ones without having to copy the code into your own projects.

# 64. Auto Side-by-Side

**Time Range:** 4:08:38 – 4:12:03  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=14918s

---

[04:08:38] Okay, so moving on to Auto Side by Side. Auto Side by Side is an evaluation tool that compares responses from two models side by side to determine which one performs better on a task. The typical use case is validating a candidate model against a baseline model before deployment. You already have something running in production or you have a model you trust as a reference point and you want evidence that the new one is actually better before you promote it.

[04:09:13] Auto Side by Side integrates with Asian platform pipelines, so the comparison can run as a pipeline job rather than something you assemble by hand. That means you can schedule it, rerun it whenever a new model version appears, and keep the results tracked alongside the rest of your workflow. It can work off predictions that are already stored in cloud storage or BigQuery. You generate the responses from both models first on the same set of prompts,

[04:09:49] and auto side by side reads them from there. But it produces our preference judgments, one per pair of responses, along with an explanation of why that choice was made, and aggregate evaluation outputs. Those results can also be written back to cloud storage or BigQuery. All of this enables direct comparison between two models, unlike metrics such as Rouge and Blue, which score against a reference text.

[04:10:24] Those metrics need a ground truth answer to measure overlap against, which is a problem for open-ended tasks where many different answers are equally good. Auto side by side skips the reference text entirely and judges the two responses against each other. So let's walk through how this fits together. It starts with model A and model B, the two models you want to compare, each generating responses on the same input data.

[04:10:59] Those predictions get written to BigQuery or cloud storage, which is where auto side by side expects to find them. From there, auto side by side reads both sets of predictions and evaluates them pair by pair. The comparison is done by a large language model acting as a judge. For each pair, it decides which response is better against the criteria for that task. And it returns a reason for the decision rather than just a verdict, which is what lets you sanity check

[04:11:35] whether the judgements make sense. The whole job is orchestrated by Asian platform pipelines, which handles running the comparison end to end. Finally, the evaluation output is written back to BigQuery or Cloud Storage, so you have the individual judgements and the aggregate results in a place you can query and keep for the record.

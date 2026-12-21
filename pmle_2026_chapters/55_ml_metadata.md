# 55. ML Metadata

**Time Range:** 3:27:36 – 3:30:30  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=12456s

---

[03:27:36] Okay, so Asian platform ML metadata. So let's look at the diagram which illustrates how Asian platform ML metadata serves as the central single source of truth for metadata in Asian platform. In the middle we have Asian platform ML metadata store. You can think of this as a central database that captures all the metadata related to your machine learning workflow. Things like data sets, training jobs, model artifacts, and deployments. It organizes all this information as a

[03:28:12] graph so their relationships between these elements are preserved and traceable. Now this metadata doesn't just appear on its own. It's written into the store by services like custom training, AutoML, and Asian platform pipelines. So, whether you're training a model manually or orchestrating a pipeline, the system logs metadata in the background. Things like hyperparameters used, accuracy scores, and which dataset version was involved.

[03:28:48] Once this metadata is in the store, other tools start to read from it. The experiments UI pulls it in to show side-by-side comparisons of different training runs. That makes it easier to evaluate how your models are performing and what tweaks might be worth promoting. Meanwhile, the model registry UI reads the same underlying metadata to track things like model versions, deployment stages, and lineage. Then, the ML metadata UI is where you

[03:29:25] view this metadata in the Asian platform console. This is where you can directly explore the raw metadata itself. It gives you access to the technical view, how a dataset flowed through training, which model it produced, and where it got deployed. So, if you come across a question that references Asian platform ML metadata and it seems a bit redundant, it's helpful to remember that it's not replacing other tools. It's just the shared backend that keeps everything connected and traceable.

[03:30:02] Each UI builds on that same data source, and it can be helpful to look at it directly in one place. And if you need programmatic access, the Asian platform metadata API lets you query and write metadata directly, which is what you would reach for inside a pipeline components or a custom training script.

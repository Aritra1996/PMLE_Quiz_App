# 54. Experiments, TensorBoard, and Model Registry

**Time Range:** 3:20:42 – 3:27:36  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=12042s

---

[03:20:42] Okay, now for Asian platform experiments. So model development takes a lot of iteration. It takes a lot of trying out different model architectures, parameters, hyperparameters, data formats, so on and so forth. In your first run, maybe you tried one architecture, used one version of your dataset, and set some default hyperparameters. You check the performance, make some notes, and decide to try a different model next. In the second run, you adjust the

[03:21:18] architecture, tweak some hyperparameters, and use a slightly more complex version of the dataset with new features. Then you measure performance again and compare it with your previous attempt. You repeat this process, adjusting inputs, trying different combinations, and observing what changes. This continues through multiple runs. Some models improve, others don't, and eventually you start to lose track of which changes led to which results.

[03:21:55] So you're essentially creating a lot of different trials, a lot of different intermediary models before you even decide to save multiple models or model versions in the same model registry. When you realize how many trial runs it takes to get a good model, some questions arise. How do you keep a record of all these iterations? And if something worked well two weeks ago, how do you trace it back and reproduce that setup? It's helpful to have a way to track these runs, look back at what you did,

[03:22:32] what worked, what didn't worked, and potentially recreate them where needed. That's where Asian Platform Experiments comes in. Asian Platform Experiments gives you a lightweight way to track and organize all your training runs. Each time you try a different setup, maybe you adjust the learning rate, change your data splits, or test a new architecture, you can log it as a separate experiment run. You can record key metadata for each run,

[03:23:08] the parameters used, the model type, the evaluation metrics, and the datasets. This makes it easier to see what you have tried, compare runs side by side, and figure out what helped and what didn't. You can filter, sort, and review past runs without digging through notebooks or safety scripts. And if one of those runs turns out to be promising, you can promote the resulting model directly to the model registry for versioning and deployments.

[03:23:48] Now let's look at the tool that handles the visual side of experiment tracking. Asian Platform TensorBoard is a managed version of the open source TensorBoard project used for visualizing ML experiments. Google hosts and maintains it for you, so there is no server to stand up, and it connects directly to your training runs. It tracks and visualizes model metrics across training runs. The metrics that experiments logs as numbers, TensorBoard renders as curves

[03:24:24] over time. A metrics table tells you the final number, but a curve tells you how you got there. Whether the model converged smoothly, plateaued early, or started overfitting after a certain number of steps. It also visualizes model graphs, weight histograms, and embeddings. The model graph shows the structure of your network, the operations, and how they connect to each other. Weight histograms show how the distribution of your weights shifts as

[03:25:01] training progresses, which is how you spot problems like vanishing or exploding gradients. And embeddings get projected into a space you can actually navigate. So you can spot clusters and outliers in your data. And you access it through Asian platform experiments in the console. Each experiment run is associated with a TensorBoard instance. And you open the visualizations from the run itself. [sighs and gasps] The interface gives you tabs for the

[03:25:37] different views, scalars, histograms, distributions, hyperparameters, graphs, and a few others. So you can switch between metric curves and model structure without leaving the tool. And there are controls for how these charts behave, like smoothing to cut the noise out of a jagged loss curve. And a list of your runs with checkboxes so you can select which ones to overlay against each other. And each metric gets its own chart. And they update while the job is still

[03:26:14] running. So you don't have to wait for training to finish to see whether the is heading in the right direction. [gasps] Asian platform model registry is a centralized repository for managing ML model artifacts, versions, and associated metadata throughout the model life cycle. In this screenshot you can see a list of registered models down the center including auto ML models, custom trained models, and imported models.

[03:26:50] Even ones that were imported from outside of Asian platform. Each model has versioning info, deployment status, and type such as tabular, object detection, or image classification. As you can see you can also get visibility into which version is active by default and how many versions exist per model. You can label and organize models and associate additional metadata like team ownership or deployments or application context.

[03:27:26] So the model registry gives you a unified view of all your models and versions.

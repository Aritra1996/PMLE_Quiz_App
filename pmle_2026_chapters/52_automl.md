# 52. AutoML

**Time Range:** 3:15:51 – 3:18:57  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=11751s

---

[03:15:52] So, in contrast with custom training, Auto ML offers a no-code solution for the entire model development process. That means you don't need to write any training scripts or manage infrastructure. Everything is handled through the interface. It takes your data and automatically builds, trains, and tunes models. You upload your data sets, specify the prediction targets, and AutoML takes it from there. There is no need to configure containers, set up VMs,

[03:16:28] or define execution strategies. Behind the scenes, it automatically creates features, tests different model types, adjust settings or hyperparameters like learning rate or max depth, evaluates model performance, and can deploy the resulting model to an endpoint, all without requiring manual coding. On the left, we start with input data, which looks very similar to the first step of the custom training process. Input data might come from Cloud

[03:17:04] Storage, BigQuery, or from a managed data set you've already set up in Asian platform. It can be tabular, image-based, or text depending on the use case. That data is passed into the AutoML pipeline. The pipeline begins with feature engineering, things like normalization and encoding. Then comes model search where it tries multiple algorithms to find strong candidates. After that, hyperparameter tuning runs to optimize each candidate model's

[03:17:40] performance. Then AutoML trains those models using managed resources under the hood. Finally, it evaluates the trained models and selects the one that performs best on the validation set. Once that best model is chosen, you can deploy it with one click. It's pushed into the Asian platform model registry, which tracks model metadata and versioning. From it is deployed to an endpoint and begins serving predictions through a REST API.

[03:18:18] [sighs] control over the model and feature configurations. And your input data must follow specific formatting rules. So, while AutoML simplifies the workflow, it does so by making some choices for you, which, if you want more control of, you should use custom training. So, how do you choose between pretrained

[03:18:54] APIs, AutoML, and custom training?

# 9. Parameters and Hyperparameters

**Time Range:** 42:41 – 45:00  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=2561s

---

[00:42:41] Okay, so moving on to model training, let's briefly define hyperparameters and how they relate to model parameters. Model training is a process of the model learning which parameter values will minimize loss. The model is essentially searching through possible values to find the combination that best fits the training data. Hyperparameters control how these parameters are learned. They are settings we configure before training begins that determine the learning process itself.

[00:43:17] Let's look at the diagram to see how these concepts connect. At the top, we have hyperparameters. These are the settings for how the model learns. Here are just some examples. We set the learning rate, which controls how quickly the model updates its parameters during training. We choose the model batch size, which determines how many examples the model processes before making an update. We specify the number of epochs or how many complete passes through the training data the model will make.

[00:43:53] We also select the activation function which determines how neurons process and transform information. These are just some examples, but you can probably consider them the main ones. These hyperparameters shown in blue directly influence how the parameters are learned during training. At the bottom in green, let's look at some parameters themselves. Again, this is what the model actually learns during training. This include weights that determine the strength of connections between neurons,

[00:44:29] biases that allows for shifting decision boundaries, embeddings that represent data in learned vector spaces, and many other internal values that the model adjusts during training. The key insight is that hyperparameters are choices we make before training begins, while parameters are values the model discovers through the training process guided by those hyper parameter settings.

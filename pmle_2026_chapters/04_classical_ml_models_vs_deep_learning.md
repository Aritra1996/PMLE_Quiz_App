# 4. Classical ML Models vs. Deep Learning

**Time Range:** 13:20 – 19:22  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=800s

---

[00:13:22] For the PMLE exam, you don't need to know many details about individual models, but it's important to have a grasp of where classical models fit into the ML landscape. Classical machine learning includes a variety of model families, each with different assumptions about how the data behaves. Linear models assume that the target variable is a linear combination of the input features. In practice, that means each feature contributes independently and additively

[00:13:58] to the prediction. The common examples include linear regression and logistic regression. Next are tree-based models. These work by learning a series of conditions or rules that split the data into smaller and smaller subsets to predict results. The splits are based on feature thresholds and the decision boundaries are always perpendicular to the axis in the feature space. Examples include decision trees, random

[00:14:33] forest, XGBoost, and LightGBM. Distance-based models rely on placing data points in feature space. They don't explicitly learn parameters in the way linear or tree-based models do. Instead, they compare new data points to those seen during training. The closer two points are, the more similar their predicted outcomes. Support vector machines and k-nearest neighbors both fall into this category.

[00:15:13] Finally, we have probabilistic models. This estimates the likelihood of different outcomes by modeling uncertainty directly with probability distributions. Examples include naive Bayes and Bayesian networks. Now let's walk through a summary of the key differences between classical models and deep learning models. Starting with feature engineering, classical models rely heavily on manual feature creation.

[00:15:48] That means practitioners need to define which variables or transformations might be meaningful, which often requires domain expertise and experimentation. In contrast, deep learning models are designed to learn relevant features automatically from raw data, especially when given enough training examples. Next, representational capacity. Classical models tend to work well for simpler, more structured patterns, like those found in tabular data.

[00:16:26] Their ability to capture complex relationships is limited by their architecture, although they are still able to handle a lot of complex use cases. Deep learning models, on the other hand, can model highly non-linear relationships and are particularly effective at handling unstructured data, such as images, text, and audio. In terms of interpretability, classical models are generally easier to understand and interpret the results of.

[00:17:04] Their parameters and outputs are often transparent, which makes them useful in regulated or high-stakes domains. Deep learning models often act as black boxes. While techniques exist to interpret them, they usually don't offer the same level of transparency. Looking at resource requirements, classical models can often be trained and deployed using standard CPUs. They are lightweight and accessible from a hardware perspective.

[00:17:41] Deep learning models, by contrast, often require GPUs or CPUs and can consume significant memory, especially during training. Training speed is another major distinction. Classical models are usually fast to train and tune, making them suitable for experimentation and iterative development. Deep learning models take longer to train and are more computationally intensive, particularly as model size and data scale increase.

[00:18:18] From a maintenance standpoint, classical models tend to be simpler to manage. They are easier to monitor, retrain, and deploy, especially in low resource environments. Deep learning systems often involve more complex infrastructure and life cycle management, particularly when working with large models or distributed training. Finally, transfer learning. Classical models generally have limited ability to transfer knowledge from one task to another.

[00:18:55] In most cases, you need to retrain a new model from scratch when the task changes. Deep learning models, particularly large pre-trained models, can be fine-tuned for new tasks using relatively little data. This transfer learning ability is one of the major reasons they've been adopted so widely in recent years.

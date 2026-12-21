# 3. Supervised, Unsupervised, and Reinforcement Learning

**Time Range:** 6:07 – 13:20  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=367s

---

[00:06:07] Supervised learning is a category of machine learning where the model learns how to map inputs to outputs using labeled data. In other words, during training, each input is paired with the correct answer and the model gradually learns the relationship between them. Most supervised learning tasks fall into one of two groups, classification where the goal is to predict a category and regression where the goal is to predict a continuous value.

[00:06:44] In the bottom left, we have an example of image classification. In this case, the model is being asked to predict whether an image shows a cat or a dog. This would be a supervised model that is used to generalize from labeled examples of cats and dogs. Linear models such as linear regression and logistic regression are a foundational type of supervised learning model. They work well when the output variable is continuous. Tree-based models like decision trees

[00:07:21] and ensembles such as random forest or gradient boosted trees split the input space based on decision rules. These are useful for capturing non-linear relationships and tend to work well on tabular data. Support vector machines are margin-based classifiers. They work by finding the optimal boundary that separates classes in the feature space and can be extended with kernels to handle more complex cases.

[00:07:57] K-nearest neighbors takes a different approach. It classifies a new example by looking at the labels of its closest neighbors in the training set. These are some of the most common model families used in supervised learning. You don't need to memorize the material on this slide, but you should know what supervised learning is. In supervised learning, the presence of labeled data provides a clear objective.

[00:08:34] The model is trained to approximate an unknown mapping from inputs to outputs. But not all data sets come with such structure. In many real-world scenarios, we are given inputs without labels, and the task becomes discovering the structure that underlies the data itself. This brings us to unsupervised learning. Unsupervised learning refers to a class of techniques where the goal is to identify patterns,

[00:09:09] groupings, or structure within unlabeled data. The model is not guided by known outcomes. Instead, it must make sense of the data based solely on the relationships between the inputs. One core application is clustering, where algorithms attempt to group data points based on similarity. Techniques like K-means or hierarchical clustering operate by evaluating distances between points and organizing them into coherent

[00:09:46] groups. These methods are frequently used in exploratory data analysis, recommendation systems, or market segmentation, where understanding the structure of a data set is often more valuable than making predictions. A second common use case is anomaly detection. Rather than focusing on average behavior, these models are designed to identify outliers, data points that differ substantially from the norm.

[00:10:21] Anomaly detection is essential in domains where rare events are important to know about, such as fraud detection or system failure monitoring. Last on this slide, we have principal components analysis or PCA. PCA is not concerned with labels, but with reducing dimensionality. It finds directions or components along which the data varies most and uses this to project the data into a smaller number of dimensions.

[00:10:59] This allows for more efficient storage, visualization, and often improves the performance of downstream models by eliminating noise. In short, while supervised learning requires labeled data to train predictive models, unsupervised learning is focused on discovering latent structure, often serving as a foundation for understanding complex data sets in the absence of predefined targets.

[00:11:34] Now let's look at a different kind of learning approach, reinforcement learning. Unlike supervised learning, which learns from labeled examples, or unsupervised learning, which detects patterns inherent in the data, reinforcement learning is based on interaction. It uses an approach of trial and error based on a reward function. It's often found in scenarios like robotics, AIs playing games,

[00:12:10] recommendation systems, and some generative AI use cases. This type of learning is particularly useful in situations where explicit training data is hard to come by where outcomes depend on a sequence of decisions. On the right side, we have the basic feedback loop. The agent or AI takes an action, the environment responds, and the agent receives a reward or penalty. That reward signal guides the agent's

[00:12:45] learning process. Each action results in some kind of feedback from the environment, either a reward if the action moves the agent toward its goal or a penalty if it doesn't. The agent uses this feedback to gradually improve its behavior over time. It's similar to how humans or animals learn by trial and error, exploring, making mistakes, and adjusting based on what works.

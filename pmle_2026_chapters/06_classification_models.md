# 6. Classification Models

**Time Range:** 22:09 – 30:46  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=1329s

---

[00:22:10] While regression models output a continuous numeric value, classification models are used when the outputs we want to predict fall into discrete categories. In other words, the model assigns inputs to one or more classes for a predefined set. Here are just some examples that highlight different types of classification problems. On the far left, we have spam detection. It predicts either spam or not spam based on features like email content or

[00:22:45] sender information. Next, sentiment analysis can be another classification task, labeling a piece of text as expressing either positive or negative sentiment. Some sentiment models output a numerical value, but some just categorize as positive or negative. Another example would be labeling movies as belong to different genre categories. And finally, a famous example is identifying handwritten digits. Each image is assigned to one of 10

[00:23:22] possible classes from zero through nine. Each of these tasks illustrates how classification models map input data to a categorical outputs depending on the structure of the problem. Now let's look more closely at the different types of classification problems. In binary classification, the model predicts one of exactly two possible outcomes. Each input is mapped to one of two mutually exclusive categories.

[00:23:58] For example, an email might be classified as either spam or not spam, which we've seen before. That would be a binary classification problem. Labeling a customer review as positive or negative would also be a binary classification problem. Or in finance, a loan application might be either approved or denied. Another binary outcome and binary classification problem. These are all cases where the outcome space is limited to two discrete labels

[00:24:34] and the model's job is to separate the inputs accordingly. While binary classification is common, not all tasks can be reduced to just two categories. In multi-class classification, the model chooses one label from three or more possible classes. For instance, the handwritten digit recognition example involves classifying handwritten numbers from 0 to 9, so 10 classes in total. In healthcare, disease diagnosis often

[00:25:09] requires the model to distinguish among several potential conditions based on symptoms or data collected about a pathogen. We also see multi-class classification in support systems where incoming queries are rooted to the correct department. And in news categorization, articles might be labeled as sports, politics, technology, or entertainment. Only one of which is selected, for example. The key point here is that exactly one

[00:25:44] label is chosen, even though there are multiple possibilities. There is also a third structure worth recognizing, multi-label classification. This occurs when a single input can belong to more than one category at the same time. We would usually call those labels. For example, a movie might be labeled as comedy, romance, and action. A product could be described as a boot, as having a heel, and as using leather.

[00:26:21] Wearable biometric data might point to multiple symptoms like fatigue and dizziness. Or in a photo annotation, an image might contain mountains, clouds, and sky all at once. Unlike multi-class tasks where we choose a single label, multi-label classification allows multiple outputs for each input. It's a more flexible structure that models overlapping categories rather than mutually exclusive ones.

[00:26:57] Now that we've seen examples of binary, multi-class, and multi-label classification, let's look at some of the most common models used for these tasks and when each one tends to be a good choice. At the bottom right, as a quick recap, we have the classification types we just looked at. Binary classification involves just two possible outputs. Multi-class classification expands this to three or more mutually exclusive classes, and multi-label classification allows for multiple labels to be assigned to a

[00:27:33] single input. Starting at the top left, logistic regression is one of the simplest and most interpretable models. It's efficient to train and works well when the relationship between features and classes is roughly linear. It's commonly used for binary classification tasks. Decision trees offer a more flexible alternative. They can model non-linear relationships and work well with both numerical and categorical data.

[00:28:09] Trees are also easy to visualize, making them a reasonable option when interpretability is important. They are used across both binary and multi-class tasks. Random forests takes this idea further by combining many decision trees into an ensemble. This approach improves generalization, reduces overfitting, and often performs well without much tuning. They are especially useful when the feature space is large or noisy.

[00:28:46] Support vector machines are well suited for high dimensional data and can handle both linear and non linear patterns depending on the kernel used. They are most effective when there is a clear margin of separation between classes and tend to be used for more structured or complex classification problems. K nearest neighbors is a simple non parametric approach. It doesn't make strong assumptions about the underlying data distribution and can adapt to local patterns well.

[00:29:25] It's often used for problems with irregular boundaries or when the number of classes is known and limited. Naive Bayes is based on conditional probabilities and works surprisingly well for many tasks, especially with text data. It's fast, requires relatively little data, and is often used in spam filtering or document classification. Finally, neural networks are powerful, but that doesn't necessarily mean they

[00:30:00] are always the best choice. They do automatically learn relevant features from the data and can handle all classification types, including more complex multi class and multi level problems. That said, they can be more than what's needed and may overfit. Each of these models has its own tradeoffs and choosing the right one depends on the task, the data, and the level of complexity you are working with. You don't have to memorize the details of them or how to implement them for the

[00:30:37] exam, but knowing the types of problems each one is good for is a good idea. Convolutional neural networks are

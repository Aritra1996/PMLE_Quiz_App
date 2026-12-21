# 10. Bias-Variance Trade-off, Overfitting, and Underfitting

**Time Range:** 45:00 – 52:26  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=2700s

---

[00:45:00] Okay, so this is the fundamental challenge that underlies all of machine learning, the bias variance tradeoff. Let's first clarify our definition. Bias is how much your model's average predictions differ from the true values. That's the systematic error. When bias is high, the model is underfitting. It's too simple to capture what's really going on in the data. Variance is how sensitive your model is to training on different samples of

[00:45:36] data, the inconsistency. When variance is high, the model is overfitting. It's so tuned to its training data that it fails to generalize. And here's the crucial point. Reducing one usually means increasing the other. Let's walk through the chart to see how this tradeoff plays out. The horizontal axis represents model complexity from simple models on the left to complex models on the right.

[00:46:12] The vertical axis shows the error we experience. Starting on the left with simple models, we see high bias shown by the red curve. Simple models make strong assumptions and often miss important patterns leading to systematic errors. But notice that variance, shown in blue, is low for simple models. They give consistent predictions because they are not flexible enough to be influenced by training data quirks.

[00:46:47] As we move right toward more complex models, something interesting happens. The bias decreases, shown by the red curve dropping, because more flexible models can capture intricate patterns in the data. But simultaneously, variance increases as shown by the blue curve rising. Complex models become more sensitive to the specific training examples they see. The black curve shows total error, which is the sum of bias and variance.

[00:47:25] Notice its characteristic U-shape. At the bottom of this U, marked by the dotted line, we find the optimal model complexity. The sweet spots where the combined effect of bias and variance would be minimized. This reveals the fundamental challenge stated at the bottom. Develop models that are complex enough to capture the underlying patterns in the data, which would reduce bias, but simple enough to generalize well to new unseen data, which would reduce

[00:48:02] variance. This is a fundamental concept in machine learning that explains a lot of what the work in AI and machine learning is about. Constantly navigating this balance in order to find the right amount of complexity for our model. When we encounter underfitting, we have three main strategies to address it, each targeting a different aspect of the problem. First, on the left, we can increase model complexity. This means giving our model more capacity to learn complex patterns,

[00:48:38] adding more layers to a neural network, increasing the number of neurons per layer, or choosing more sophisticated or appropriate classical models for the given problem. The visual here shows a simple network growing into a more complex one with additional layers and connections. We We also reduce regularization or dropouts. The dial here represents turning down these constraints that we normally use to prevent overfitting. When we are underfitting, these techniques are actually working against

[00:49:14] us. They are preventing the model from using its full capacity to learn. So we decrease the L2 regularization strength, reduce dropout rates, or remove other regularization techniques that are holding the model back. Finally, on the right, we can add more features or improve our feature engineering. This is represented by the data set expanding. We are giving the model richer information to work with. This might mean including additional relevant input features, creating polynomial or interaction

[00:49:50] features, or using domain knowledge to engineer better representations of our data. The underlying principle here is that underfitting means our model is too constrained to capture the patterns it needs to learn. These strategies address that by either increasing the model's capacity, removing artificial constraints, or providing better information to work with. And when we encounter overfitting, we have four main strategies to address it,

[00:50:25] each working to reduce the model's tendency to memorize rather than generalize. You will see that these are basically the opposite of the strategies we looked at to reduce underfitting. [gasps] We can choose a simpler architecture. This means reducing the model's capacity by using fewer layers, fewer neurons per layer, or simpler model types altogether. By constraining what the model can learn, we force it to focus on the most important patterns rather than memorizing every detail of the training

[00:51:01] data. We can also use feature pruning or selection. The grid here shows reducing the number of input features we give to the model. By removing irrelevant or redundant features, we reduce the dimensionality of the problem and make it harder for the model to find spurious correlations to memorize. We can also increase regularization. The dial represents turning up techniques like L2 regularization, which penalizes large weights and pushes the model towards simpler solutions.

[00:51:37] Higher regularization strength creates pressure against complexity, encouraging the model to find patterns that generalize rather than just fit the training data perfectly. And finally, we can apply dropout. Here we see a network where some neurons are grayed out, representing the random deactivation of neurons during training. This prevents the model from becoming too dependent on any specific neurons and forces it to learn more robust distributed representations.

[00:52:13] All four approaches work toward the same goal, reducing the model's ability to memorize while preserving its capacity to learn meaningful patterns.

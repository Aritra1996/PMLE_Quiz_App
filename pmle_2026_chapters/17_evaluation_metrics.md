# 17. Evaluation Metrics

**Time Range:** 1:18:25 – 1:33:06  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=4705s

---

[01:18:25] Now let's look at some evaluation metrics, specifically classification metrics. Let's start with a couple of basic metrics. [sighs and gasps] When someone asks how good is your model, the first thing that comes to mind is usually accuracy. Let's look at what accuracy actually measures. Here we see the formula. Accuracy equals total correct predictions divided by total predictions. It's asking a very straightforward question.

[01:19:00] Out of all the predictions we made, how many did we get right? Now let's see the example. We have 18 predictions represented as circles. The green circles are correct predictions and the red circles are incorrect ones. If we count up all the green circles, we get 14 correct predictions out of 18 total. And we can see the calculation. 14 divided by 18 equals 78 percent. So our model has 78 percent accuracy.

[01:19:37] The formula is simple and doesn't distinguish between different types of correct predictions. It doesn' matter whether we are dealing with true positives, true negatives, false positive, or false negatives. Accuracy just cares about whether each prediction was right or wrong. This makes accuracy really appealing. It's exactly what most people mean when they ask about model performance. But there is a catch that we'll need to address. Accuracy can be misleading, particularly

[01:20:13] when we are working with imbalanced data sets where some classes are much more common than others. That's why we will need additional metrics to get a complete picture of how our model is actually performing. Now let's look at the flip side of accuracy, which is error rate. Error rate is simply asking the opposite question. Out of all our predictions, how many did we get wrong? [sighs] Here we see the formula. Error rate equals total incorrect

[01:20:48] predictions divided by total predictions. This is just the complement of accuracy. So if we have 78% accuracy, we would expect 22% error rate. Looking at the same example, we are now focusing on the red circles instead of the green ones. This represents our incorrect predictions. If we count them up, we get four incorrect predictions out of our 18 total predictions. And 4 divided by 18 equals 22%.

[01:21:23] So our model has a 22% error rate. You will notice that error rate and accuracy always add up to 100%. They are just two ways of looking at the same information. Some people prefer thinking about how often the model gets things right, while others prefer thinking about how often it gets things wrong. Error rate can be particularly useful when you are dealing with high performing models where small differences in accuracy become more meaningful. For instance, the difference between

[01:22:00] 99.1% and 99.5% accuracy might not seem like much, but that's the difference between a 0.9% error rate and a 0.5% error rate, which is nearly cutting your errors in half. Both metrics gives you the same information just from different perspectives. Now we have to talk about the concepts of false and true positives and false and true negatives. These terms form the foundation for

[01:22:36] understanding the other classification metrics we'll be discussing. Let's walk through this table systematically. This is a grid categorizing all of our data according to whether they were actually positive, actually negative, and whether we predicted them as positive or negative. The columns represent what actually happened, either actual positive or actual negative. The rows represent what our model predicted, either predicted positive or predicted negative. Starting with the top left, for examples

[01:23:11] that are actually positive and that we predicted positive, we call those true positives. This is when our model predicted positive and it actually was positive. We got it right. Moving to the top right, we have false positive. Here our model predicted positive, but it was actually negative. This is a mistake. We are claiming something is there when it isn't. Now let's look at the bottom row. On the left, we have false negative. Our model predicted negative, but it was

[01:23:47] actually positive. Another mistake, we are missing something that's actually there. Finally, in the bottom right, we have true negative. Our model predicted negative and it actually was negative. We got this one right too. So we have four possible outcomes. Two where we are correct, true positive and true negative, and two where we are wrong, false positive and false negative. This grid is very commonly used and is called a confusion matrix.

[01:24:23] This would be an example of a confusion matrix for binary classification where we are predicting positive or negative class. This framework helps us understand not just how often our model is wrong, but what kinds of errors it's making. Now we need to introduce two metrics that dig deeper into model performance, precision and recall. These metrics helps us understand different aspects of how our model is making mistakes. They are highly likely to show up on the

[01:24:58] exam in some way. Let's start with precision on the left. Looking at the formula, precision equals true positives divided by all predicted positives. The denominator here is true positives plus false positives. That's everything our model labeled as positive, whether it was right or wrong. Precision essentially answers the question below. What are the chances that a given predicted positive is actually positive? In other words, when our model says something is positive, how often is it

[01:25:35] right? Now let's look at recall on the right. The formula for recall is true positives divided by all actual positives. The denominator here true positives plus false negatives. That's everything that really is positive, whether we caught it or miss it. Recall in turn, answer the question, what are the chances that a given actual positive was correctly recognized by my model? This is asking of all of the things that really are positive,

[01:26:11] how many did we successfully catch? The key difference is what we are measuring against. Precision looks at our predictions and asks how accurate they are. Recall looks at reality and asks how complete our detection is. Now let's look at F1 score, which combines precision and recall into a single metric. You will see F1 score a lot in machine learning. The formula is two times precision times

[01:26:46] recall divided by precision plus recall. This is what's known as the harmonic mean of precision and recall. The harmonic mean is a special type of average that heavily penalizes low values. It's a combined metric where both have to be decent for F1 to be good. For example, a model with 95% precision but 5% recall gets an F1 of 9 percent. That's terrible. Even though the precision looks impressive, the extremely low recall

[01:27:23] drags the F1 score down significantly. Compare that to a model with 70% precision and 70% recall, which gets an F1 of 70 percent. That's pretty good. The balanced performance gives us a much better F1 score than the unbalanced model. This is the key insight about F1 score. It forces you to care about both precision and recall. You can't just optimize one metric and ignore the other. A model that's excellent at precision

[01:28:00] but terrible at recall will get a poor F1 score and vice versa. F1 score is particularly useful when you want a single number to compare models and you care about both avoiding false positives and avoiding false negatives. Another combined metric that is very popular is the area under the curve of the receiver operating curve abbreviated as AUC of ROC. This metric is used for binary classification and plots true positive

[01:28:37] rate versus false positive rate. The diagonal line which is dotted on the right hand graph represents random performance no better than a coin flip. So we are essentially measuring how much better our model is than that. The AUC equals the probability that your model correctly distinguishes a positive example from a negative example. Now let's look at the graph carefully to make sure we understand it. The x-axis shows the false positive rate

[01:29:15] running from zero to one. The y-axis shows the true positive rate also running from zero to one. The dashed diagonal line from bottom left to top right represents random performance with an AUC of 0.5. This is what you would get if you were just guessing randomly. The blue curve shows our actual model's performance. Notice how it starts at the origin then rises very steeply up the left side of the graph.

[01:29:52] This at low false positive rates, we are achieving high true positive rates, which is exactly what we want. The curve then levels off as it approaches the top right corner, ending at the point 1 1. The fact that this blue curve bows out significantly above the diagonal line indicates good performance. The shaded blue area under the curve is what we are measuring. This gives us our AUC value of 0.92. The larger this area, the better the

[01:30:29] model's ability to separate positive and negative classes across all possible decision thresholds. That's the area under the curve of the receiver operating curve. Now let's look at precision recall curves, which provide another way to evaluate classification performance. These curves shows the tradeoff between precision and recall across different classification thresholds. They are particularly useful for imbalanced data sets where the positive class is rare, like fraud detection or disease

[01:31:06] detection. Precision recall curves are actually better than ROC curves for imbalanced data because they focus more directly on the performance for the minority class that you care about. We use the metric average precision to summarize the curve into a single number, similar to how AUC summarizes the ROC curve. Now let's examine the example on the right. The x axis shows recall from 0 to 1

[01:31:41] and the y axis shows precision from 0 to 1. The dashed horizontal line at the bottom represents the random classifier baseline of 0.13. This low baseline reflects the class imbalance. If only 13% of examples are positive, then randomly guessing would give you 13 precision. The purple curve shows our model's performance. Notice how it starts at the top left with high precision and low recall,

[01:32:16] then generally trends downward as recall increases. This demonstrates the fundamental tradeoff. As we try to catch more positive cases, higher recall, our precision tends to drop. The curve stays well above the random baseline for most of its range, which is good. The area under this precision recall curve gives us our average precision of 0.78, which indicates solid performance on this imbalanced dataset.

[01:32:53] Better performance would be represented by a curve that stays closer to the top right corner, maintaining high precision even at high recall values.

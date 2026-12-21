# 5. Regression Models

**Time Range:** 19:22 – 22:09  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=1162s

---

[00:19:22] Now let's talk about regression models. Regression is a type of supervised learning, meaning the model learns from labeled examples. But unlike classification, which predicts categories, regression is used when the output is a continuous numeric value. This makes it well suited to estimation problems where we want to predict something measurable based on input features. Example use cases include estimating housing prices based on property

[00:19:59] features, predicting temperature from sensor readings of other quantities, inferring someone's age from behavioral or demographic data, or forecasting customer lifetime value from usage patterns and transaction history. In each case, the model learns to map features to continuous numerical outcome. So, linear regression is about predicting a continuous number. But sometimes we want to predict a yes

[00:20:34] or no answer instead. That's where logistic regression comes in. The model still outputs a continuous value, but instead of predicting something like a price, it predicts the probability of a binary outcome, like whether someone gets hired. Let's look at the example on the right. Here, we are looking at years of experience as the input, and the outcome is whether the person was hired. The X marks represent actual

[00:21:10] observations, either zero for not hired or one for hired. The blue curve is the logistic or sigmoid function applied to the output of a linear model. It transforms that output into a number between zero and one. This number represents the model's confidence in predicting a yes. We then apply a threshold, commonly 0.5, to make it a classification. If the predicted probability is above 0.5, the model predicts hired.

[00:21:48] If it's below, it predicts not hired. So, logistic regression takes a linear function and passes it through a squashing function to produce interpretable probabilities, making it a good fit for binary classification tasks.

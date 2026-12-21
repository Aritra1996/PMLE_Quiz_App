# 16. Train-Test Splits and Cross-Validation

**Time Range:** 1:15:50 – 1:18:25  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=4550s

---

[01:15:50] [sighs] Okay, so moving on to model evaluation. The principle behind a train test split is that we validate our model by training it on 60 to 90% of our data, and then seeing how it performs on the remaining unseen data. This works because the model never saw that held-out portion during training, so its performance there gives us an honest read on how it might handle new data in the future. There is also the option of using a

[01:16:25] train validation test split. This allows us to tune the model and run repeated experiments informed by its performance on a validation sets, which we use until we are ready to measure its final performance on a test set. The reason we need this extra split is that real development is rarely a single pass. We try different approaches, adjust settings, and make dozens of small decisions along the way. And if we used our test set to guide all

[01:17:03] of that, we would slowly contaminate it and lose it the honest evaluation it is meant to provide. The validation set gives us a safe space to experiment and make those calls while the test set stays untouched until the very end. But it is a real shame that both of these approaches prevents us from using all of the data we have available to us to train our model. What if there were a way to use all the data to train our model?

[01:17:39] Without letting the model pick at the test data. Well, there is another approach we can take called k-fold cross validation that allows us to do just that. The way this works is we divide our data set into equally sized folds, train the model on all but one of them and test it on the fold that was left out. Repeating this until every fold has had its turn as the test set.

[01:18:15] The model's final performance is then based on the average result across all of those hold out folds.

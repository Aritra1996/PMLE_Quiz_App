# 69. BigQuery ML

**Time Range:** 4:31:14 – 4:41:46  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=16274s

---

[04:31:14] Okay, so now we are coming back to BigQuery here at the end because a few things about BigQuery ML connect directly to Asian platform and we wanted to cover those first. So BigQuery ML lets you build and run machine learning models directly inside BigQuery using SQL. That means you don't need to move your data or set up a separate ML pipeline. It's a low code tool, not no-code. You write sequel statements to train and use models. This makes it especially appealing for

[04:31:51] ML engineers who are comfortable with sequel and don't want to write Python when they don't have to and don't want to move their data or don't want to deal with managing infrastructure in a different tool. Okay, so the first sequel command we need to cover is create model. Create model lets you actually train your model using the data you have in BigQuery. Here is the example create model statement. The first line creates a new model named

[04:32:26] turn model in the data set called my data set. If the model already exists, it gets replaced with this new version we are about to train. Next, we specify the model type we want to train. Here we are using logistic regression, which is well suited for binary classification problems like in our case predicting whether a customer will turn or not. Moving down to the select clause, we are selecting the features to include in our model.

[04:33:02] We have age, the age of the account in days, and the number of logins last week as our input features. Those are the variables the model will use to learn patterns about customer behavior. Then we tell BigQuery ML which column is the target variable by labeling turn as our label. This must always be called label. That's how BigQuery ML knows what we are trying to predict. Finally, we specify our training data sets, which is the customer turn BigQuery table

[04:33:38] in the BigQuery data set called my data set. This table contains all the historical data about customers, including both those who turned and those who didn't. When this query runs, BigQuery ML examines the relationships between our selected features and the turn outcomes, learning the patterns that distinguish customers who live from those who stay. [gasps] Now let's look at ml.evaluate, the function we use to score a model we have already trained.

[04:34:14] What ml.evaluate does is take a trained model and compute performance metrics against evaluation data. You hand it a model and unseen rows that already have known labels, and BigQuery runs predictions on those rows and compares them against the truth. The function returns a single row containing metrics relevant to the specified model type, such as precision, recall, F1 score, log loss, and ROC AUC. It's one row because these are aggregate

[04:34:49] numbers calculated across the entire evaluation set, not per prediction. And the metrics change with the model type. So a logistic regression model like our turn model returns precision, recall, accuracy, F1 score, log loss, and ROC AUC. While a linear regression model returns error metrics instead, like mean absolute error and mean squared error. The ML.EVALUATE function tells BigQuery to use the specified model to run the

[04:35:25] evaluation. Then we have a select statement that picks the label column and the features we want to evaluate against. The label is the important part here because without the true values, BigQuery has nothing to compare the predictions to. The label column name has to match the one used during training. And the feature columns have to match the columns the model was trained on. [gasps] One useful detail is that the evaluation data is optional. If you call ML evaluate with just the

[04:36:01] model and no query, BigQuery uses the evaluation split it reserved when the model was trained. Now, once we know the model performs well, we can put this to work making predictions on new data. This is where ML predict comes in. It uses our trained model to generate predictions on customers we haven't seen before. We start with select star to make sure we get all the columns from our eventual prediction results. Then we use the ML predict function

[04:36:38] which tells BigQuery to use the specified model to generate predictions. [sighs and gasps] We are pointing to our churn model in my data sets, the same model we just trained. This model contains all the learned parameters about how age, account age, and login frequency relate to churn behavior. Inside the ML predict function, we have a select statement that pulls the features we want to make predictions on. Notice we are selecting the same features we used during training, age, account age days,

[04:37:15] and number of logins last week. This consistency is important. The model expects to see the same input structure it was trained on. The data comes from our customer churn table, but notice that we are filtering with where churn is null. This means we are focusing on rows where no label has been provided. Essentially, customers whose churn status we don't know yet and we want to predict. When this query runs, BigQuery ML will return predictions for each customer,

[04:37:53] typically including both a predicted class and a probability score indicating how confident the model is about each prediction. This gives us actionable insights about which customers might be at risk of churning. Now, beyond the predictions themselves, we often need to understand why the model made those predictions. That's where ML Explain Predict comes in. It returns feature attribution scores that show us which factors are driving each prediction.

[04:38:30] The beginning of the query looks similar to our regular prediction query, but we are using ML Explain Predict instead of ML Predict. We are still pointing to our churn model and selecting the same features we used for training. Notice the additional parameter at the bottom. Struct true as top k features, three as top k. This tells BigQuery to focus on the top three most important features for each prediction, which helps keep the outputs manageable. Looking at the example outputs on the

[04:39:06] right, we can get a clearer sense of how this works. The function generates multiple rows per prediction, one for each feature. For user 1023 who has a predicted probability of 0.87 for churning, we can see that number of logins last week has a positive attribution score of 0.52, meaning fewer logins are pushing the prediction toward churn. Account age days has a negative score of 0.18, suggesting this customer's account age is actually working against the churn

[04:39:43] prediction. For user 2047 who has a low churn probability of 0.23, we see negative attribution scores for most features, indicating they are all contributing to the prediction of zero, indicating they are not likely to turn. And zooming out from individual predictions, we have ML Global Explain. This function returns overall feature importance across the model. So instead of asking why one customer was predicted to turn, you're asking which features drive the

[04:40:20] model's behavior in general. The query here is much simpler. There is no input data and no feature list, just the model reference, because the function works off the evaluation data the model already has. It takes the attribution each feature received on every row and averages the absolute values into one number per feature. Looking at the output, we get one row per feature with a single attribution score. Number of logins last week comes in

[04:40:55] highest at 0.41, account age days follows at 0.27, and recent promotion sits at 0.09. So here each score is just the feature's average attribution across all the rows. The same attributions ML Explain Predict shows one row at a time added up into a single number per feature. So reading this, login activity is the strongest signal the model relies on. Account age matters but less,

[04:41:31] and recent promotion barely moves the needle. This is the kind of insight you use to decide which features are worth keeping and which ones are only adding noise.

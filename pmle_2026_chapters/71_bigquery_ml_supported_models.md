# 71. BigQuery ML Supported Models

**Time Range:** 4:49:23 – 4:51:38  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=17363s

---

[04:49:23] Now let's go over the supported models in BigQuery ML. There are quite a few regression and classification models available. For predicting continuous values, you have linear regression which finds the best straight line through your data. For binary classification problems like our churn example from before, logistic regression works well. When you need more complex patterns, boosted trees and random forest can capture non-linear relationships that simpler models might miss.

[04:49:59] For deep learning approaches, you can use DNN regression for continuous outcomes or DNN classification for categorical predictions. There is also AutoML models which automatically select and tune the best algorithm for your data. For unsupervised learning, BigQuery ML offers clustering with K-means. This helps you discover natural groupings in your data without needing labeled examples. You might use this to segment customers based on their behavior patterns or identify similar products.

[04:50:38] When you have high dimensional data with many features, dimensionality reduction becomes useful. Principal component analysis or PCA helps you reduce the number of variables while preserving the most important information. This can make your data easier to visualize and can improve the performance of other models. Finally, for time series forecasting, you have ARIMA Plus for standard time series prediction and ARIMA Plus X Reg which includes external predictors. These models help you forecast future

[04:51:14] values based on historical patterns accounting for trends, seasonality, and external factors that might influence your predictions. So once you have trained a model in BigQuery ML, you are not limited to running predictions inside BigQuery. And now we will cover the options you have for using that model elsewhere.

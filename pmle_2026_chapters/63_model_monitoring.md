# 63. Model Monitoring

**Time Range:** 4:01:30 – 4:08:38  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=14490s

---

[04:01:30] Now Asian platform model monitoring. The purpose of Asian platform model monitoring is to track how our models perform once they are out in the real world. Even with retraining, our models are inevitably going to degrade and drift because the real world itself is not static. [gasps] And model monitoring allows us to track the quality of our predictions over time on real world production data so that we can catch model degradation as soon as possible.

[04:02:05] And you can be told about it automatically. Model monitoring can send email notifications when a threshold you set is exceeded, so you find out about degradation without having to check on it yourself. Now the vast majority of the time, the cases where you will use model monitoring and where you will see it in exam questions are with online prediction or Asian platform endpoints. However, you should know that it can also be used on batch prediction.

[04:02:41] And just for the sake of awareness and continuity as you read about it or see other people talk about it, it used to be called continuous evaluation, but now it's called model monitoring. Now we need to cover the difference between drift and skew because you can choose both for either features or feature attributions. Let's start with feature drift. Feature drifts occurs when the statistical distribution of a feature in production changes compared to itself over time.

[04:03:19] Notice the key phrase here, compared to itself. We are looking at the same feature in the same production environments, but at different time periods. In our visualization, you can see how feature A starts with one distribution shape and then evolves into a different shape over time. This is purely a temporal comparison within production. Next, feature skew. Feature skew occurs when a feature's statistical distribution in production is or becomes different from its

[04:03:55] statistical distribution in training. The key difference here is that we are comparing across environments, training versus production. In our chart, you can see the blue distribution from training data alongside the orange distribution from production data. They have different shapes indicating skew between the two environments. Moving on to feature attribution drift, this tracks how the predictive contributions of features in production change compared to themselves over time.

[04:04:33] Again, notice compared to themselves. We are looking at the same features in production, but their importance to the model's decisions has shifted over time. In our bottom left visualization, you can see how the contribution bars for each feature change from the earlier period to the later period within production. Finally, feature attribution skew. This measures when the predictive contributions of features in production are or become different from their predictive contributions in training.

[04:05:09] We are the relative importance of features across environments. How much each feature mattered during training versus how much it matters in production. The bottom right chart shows this clearly with different contribution levels between training and production for the same features. [gasps] The fundamental pattern here is that drift is always about changes over time using just the production data while skew is always about differences between training and production environments.

[04:05:45] Also note that skew is also called training serving skew. They are the same concept as serving just means production. Now let's look at how sampling rates and monitoring frequency work together to determine your overall monitoring strategy. We set our sampling rates which controls which prediction requests are logged for analysis. We add monitoring frequency which determines how regularly the model monitoring analysis is run on that collected data.

[04:06:21] Together this determine how quickly you will detect drift or skew. Higher frequency means faster detection while higher sampling rates means you are more likely to catch the changes when they happen. Second, they control how reliably you will detect problems. Higher sampling rates gives you more comprehensive coverage of your prediction traffic making it less likely that you will miss important distribution changes. And both parameters directly impact your monitoring costs. Higher sampling rates means more data

[04:06:57] storage and processing while higher frequency means more compute resources spent on analysis. For critical financial models where rapid degradation could cost millions, you would want high sampling and high frequency. You need both comprehensive coverage and immediate alerts because the stakes are so high. With high volume recommender systems that have predictable traffic patterns but still need fast alerts, you can get away with low sampling and

[04:07:33] high frequency. The patterns are stable enough that small samples are sufficient, but you still want quick detection. For diagnostic models with manageable patient volume where changes develop slowly, high sampling with low frequency makes sense. You want comprehensive data for regulatory compliance, but daily monitoring is sufficient since medical conditions and diagnostic patterns don't shift rapidly. Finally, for large scale content

[04:08:09] recommendation systems serving millions of users, low sampling and low frequency works well. The traffic is massive, but content preferences change gradually over weeks or months, so you don't need intensive monitoring. The key is matching your monitoring configuration to your specific use case and risk tolerance. And these kinds of scenarios could show up on the exam.

# 21. Bias Reduction

**Time Range:** 1:39:33 – 1:42:44  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=5973s

---

[01:39:33] Now let's look at bias reduction. Imagine we are building a loan approval system for a financial institution. This model needs to process various applicant information to make lending decisions. There are many features that this model might consider as inputs, features like annual income, employment history, credit score, and so on. These variables could all help predict loan repayment likelihood. But look at the bottom feature. While we might want to see if this is

[01:40:09] statistically predictive of whether someone will pay back their loan, using it directly will be both illegal and unethical. Fair lending laws explicitly prohibit racial discrimination in credit decisions. So, we removed this feature entirely. However, eliminating race doesn't solve our bias problem. Consider zip code. This seemingly neutral geographic indicator often correlates strongly with racial demographics

[01:40:45] due to historical housing patterns and residential segregation. When our model learns that certain zip codes predict higher default rates, it may actually be learning racial patterns without explicitly using race data. This kind of variable that indirectly contains information about another variable is called a proxy variable. So, we would need to determine whether to include zip code or reduce its correlation with race.

[01:41:21] Even other features might be a problem here. Education levels and income can reflect historical inequities that correlate with protected classes as well. [sighs] As you can see, something that appears to be a straightforward technical decision quickly becomes ethically complex. This illustrates a fundamental challenge in responsible AI developments. Bias can creep into models through indirect pathways, even when we consciously try to exclude protected attributes.

[01:41:56] For the exam, you need to know that ML engineers must be mindful of how models could exacerbate discriminatory practices. The consequences extend beyond technical performance to include regulatory penalties, reputational damage, lawsuits, and just fundamentally unethical outcomes. Proxy variables such as zip code in this instance also create hidden bias pathways by correlating with protected characteristics like race, gender, or disability status.

[01:42:32] Effective bias reduction requires examining not just obvious protected features, but the broader web of correlations in your data.

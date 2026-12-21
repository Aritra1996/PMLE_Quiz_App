# 70. BigQuery ML Feature Preprocessing

**Time Range:** 4:41:46 – 4:49:23  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=16906s

---

[04:41:46] Now let's look at some of the feature engineering functions available in BigQuery ML. Let's start with the Transform clause. What the Transform clause does is specify preprocessing transformations during model creation and then automatically apply those same transformations during prediction and evaluation. [gasps and sighs] The statistics BigQuery calculates while training things like the minimum and maximum of a column get stored with the model. So when you later run predictions, you don't have to reapply or recompute

[04:42:21] anything on your side. The model carries that information forward, so new data gets processed the same way the training data was. And setting transform only as the model type creates a model that performs only the transformations with no training at all. That lets you separate preprocessing from training, so one set of preprocessing rules can be captured once and reused by several different models. This statement creates a model called

[04:42:57] price model in the sales data sets. Inside the transform clause, ML min max scalar is applied to the square feet column and the result is aliased as square feet scaled, which rescales square footage into a range between zero and one based on the smallest and largest values in the column. [sighs and gasps] And the price column is listed without any transformation. The over clause is there because these functions are analytic functions, so they compute their statistics across the

[04:43:33] full set of rows rather than row by row. Below that, the select statement pulls square feet and price from the sales house table as the training data. Now, since those transformations are stored inside the model, there is a way to run them on their own and look at the results. That's ML transform, which applies the data transformations defined in an existing model's transform clause and returns the transformed columns. The query is short. We select everything from ML Transform

[04:44:10] and we pass it two things, the model we want the transformations from and the table we want transformed. So the model we points to here is the same price model created by the statement above, which is what ties the two queries together. The transformations were written once at model creation and this second query simply reaches back into that model and pulls them out. The output gives us back the columns as the transform clause defines them, so square feet scale and price.

[04:44:45] The raw square feet values are gone, replaced by scaled values. And the reason those specific numbers come out is that ML Transform is not recalculating anything. It reuses the minimum and maximum that were recorded when the model was trained, so the values are on the same scale the model actually learned on. And since the transformations are already defined and stored, other models can reuse them rather than each redefining its own. Next up are a pair of encoders, ML One

[04:45:23] Hot Encoder and ML Multi Hot Encoder. Starting with One Hot Encoding, the query selects the row column and calls ML One Hot Encoder on a food column from table one. The source data has three rows and each one holds a single food value, pizza, sushi, and burger. And the result returns each input row with an index and a value. Pizza maps to index one, sushi maps to index two, and burger maps to index three. And in every case the value is one.

[04:46:00] That index and value pairing is actual output of the function, and it's a clever way to handle this. Rather than creating a column for every category, BigQuery only records the position that is switched on, which stays compact even when a feature has thousands of categories. To make that easier to read, picture what a wide equivalent would look like. One binary column per category, which is what we normally picture when we think of one-hot encoding. Pizza becomes 100,

[04:46:36] sushi becomes 010, and burger becomes 001. Same information, just laid out visually. But what the function actually returns is still the compact version. One index number per row, telling you which category is switched on, which keeps the whole thing efficient at scale. And by default, BigQuery ML one-hot encodes all non-numeric, non-array, non-timestamp features, except for tree-based models. So for something like a linear or

[04:47:12] logistic regression model, you often get this behavior without asking for it. ML multi-hot encoder follows the same shape. The query selects the row column and calls the function on a food column. The difference shows up in the source, where each row holds an array instead of a single value. Row one contains pizza, sushi, and burger, and row two contains pizza and burger. The result keeps the same index and value structure, but now a single input row can produce

[04:47:48] several entries. Row one produces three entries. Index one for pizza, index two for sushi, and index three for burger, each with a value of one. Row two produces two entries. Index one for pizza and index three for burger, again with a value of one. The index numbering is doing exactly what it did before, pointing at a position in the category list, and the value of one marks that position as switched on. And because an array can hold several categories at once, the function emits

[04:48:25] one entry per category present in that row. And categories that are absent, like sushi in row two, simply do not appear in the output. The wide equivalent makes the pattern obvious. Row one becomes one one one since all three foods are present. Row two becomes one zero one with sushi as the only gap. Several positions are switched on for the same row, which is the part that separates this from one hot encoding. And the same efficiency argument applies here.

[04:49:01] The function still returns only the positions that are switched on rather than a column for every category. And by default, BigQuery ML multi hot encodes all non-numeric array features, so a column holding arrays of strings get this treatment automatically.

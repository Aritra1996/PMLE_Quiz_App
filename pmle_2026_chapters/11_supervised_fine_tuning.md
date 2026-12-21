# 11. Supervised Fine-Tuning

**Time Range:** 52:26 – 54:26  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=3146s

---

[00:52:26] Next, supervised fine tuning or just fine tuning, as you will often hear it called, further trains a pre-trained LLM on a smaller data set so the model adapts to the specific tasks and to the data characteristics of your domain. For example, the base model already knows how language works, so you are not starting over. You're adjusting weights that already carry a lot of general knowledge. Higher accuracy is the payoff when you are working with domain-specific data.

[00:53:03] A generic base model answers medical coding or legal contract questions in a generic way, because that is what its training data look like on average. Fine tune it on your own examples and it starts answering in the vocabulary, formats, and conventions your domain actually uses. The tradeoff is that SFT requires labeled datasets and an additional training run, which adds development time and resource requirements.

[00:53:39] And whether that cost is worth it depends on the specific case. So in SFT, the starting point is a base LLM already pre-trained and usable as is. Then you pair it with a domain specific dataset, the labeled examples that show the model how you want it to respond in your context. Both feed into training where the model compares its predictions against the labeled answers and updates its weights to close the gap.

[00:54:14] And what comes out is the SFT model, a new set of weights that still behaves like the base model, but leans toward your task.

# 19. Model Optimization

**Time Range:** 1:35:56 – 1:37:39  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=5756s

---

[01:35:56] Okay, so now model model Model optimization is the process of transforming a model to make it more efficient while preserving acceptable accuracy. So the goal is to keep the model doing its job well just with less overhead. Common techniques for getting there include quantization, pruning, weight clustering, and distillation. Each one shrinks or simplifies the model in a different way, but they all aim at the same outcome, a lighter model that still performs close to the original.

[01:36:33] That efficiency shows up in a few concrete benefits. The first is size reduction, meaning the model takes up less storage and less memory once it's optimized. The second is latency reduction. A smaller, simpler model generally runs faster, so predictions come back quicker once it's deployed. The third is accelerator compatibility. Optimized models are often easier to run on specialized hardware like GPUs or TPUs

[01:37:08] since some of those accelerators work best with lower precision or simplified operations. None of this comes free, though. Optimizing for size or latency usually costs a bit of accuracy loss, and how much that matters depends on your model and your application. So it's worth keeping in mind how that trade-off could affect the user experience.

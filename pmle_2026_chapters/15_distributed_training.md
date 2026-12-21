# 15. Distributed Training

**Time Range:** 1:10:54 – 1:15:50  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=4254s

---

[01:10:54] Now let's look at how we scale training across multiple accelerators starting with data parallelism. Data parallelism splits the training data sets across multiple accelerators, and each one holds a full copy of the model. So every accelerator sees a different slice of the data, but they are all running the exact same model architecture and weights. This approach is best suited for models that fit entirely in memory on a single accelerator. If model itself is small enough to live

[01:11:32] comfortably on one GPU, the bottleneck isn't the model. It's how much data you can push through it. And that's exactly what data parallelism is built to solve. One challenge with this setup is that after each accelerator computes its results, those results need to be combined. Reduction server speeds up that aggregation by handling it on separate BM's tuned for high network throughputs, so your GPU workers stay focused on

[01:12:07] computation instead of getting tied up in communication overhead. And when you're implementing this in PyTorch, distributed data parallel runs a separate process per GPU. And this scales better across multiple nodes than the older data parallel approach, which relied on a single process to manage all the GPUs and often became a bottleneck as you added more of them. Everything starts with the training dataset. Instead of sending the full dataset to a

[01:12:42] single accelerator, it gets split into shards. Each shard goes to a different GPU worker. GPU worker one gets data shard one, but it also holds a full copy of the model, just like GPU worker two and three do with their own shards. Each worker processes its lights of data independently using the same model. Once each worker finishes its computation, the results flow down to the reduction server, which combines them into a single

[01:13:18] update. Now, where data parallelism splits the data, model parallelism takes the opposite approach. Model parallelism splits the model itself across multiple accelerators when it's too large to fit on one device. Instead of duplicating the model everywhere, you divide the model and spread it out. It does this by assigning different layers or sections of the network to different GPUs. Each accelerator only holds and computes

[01:13:54] a portion of the full model. This technique is best suited for very large models that exceed the memory capacity of a single accelerator. If a model has billions of parameters and simply can't fit on one GPU, no amount of batch size tuning will fix that. You need to distribute the model, not just the data. There are two common ways to implement this. One is pipeline parallelism, which organizes model layers into sequential stages and feeds small batches of training data

[01:14:32] through them to reduce idle time. Since each stage can start working on the next batch while earlier stages are still finishing the previous one. The other is tensor parallelism, which splits a single layer's operations across devices, so they compute in parallel rather than in sequence. Instead of waiting for one device to finish an entire layer's computation, multiple devices share that same layer's workload at the same time. Picture a model with six layers that

[01:15:08] need to run on a single accelerator. If accelerator one only has enough memory to hold three of those layers, the model as a whole simply doesn't fit and training can't proceed. [sighs] The fix is to spread those layers across devices instead. Under model parallelism, the first three layers go on accelerator one and the remaining three go on accelerator two. Now the full model fits just split across two devices instead of one, with data flowing from the first

[01:15:44] accelerator to the second as it moves through the network.

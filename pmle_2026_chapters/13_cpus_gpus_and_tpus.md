# 13. CPUs, GPUs, and TPUs

**Time Range:** 56:19 – 1:05:33  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=3379s

---

[00:56:19] CPUs or central processing units are the workhorses we are most familiar with and use most often. These are general purpose processors designed for sequential processing, meaning they handle tasks one after another in a methodical way. What makes CPUs distinctive is their architecture. They have a small number of powerful cores, typically anywhere from two to 64 cores in most cases, and each core is optimized for handling diverse computational tasks and complex

[00:56:55] branching logic. Think about what happens when you're cleaning and processing a data set. You might be parsing text files, handling missing values, transforming data types, and applying various business rules. These operations don't all look the same, and they often depend on the results of previous steps. CPUs excel at this kind of work because each core can quickly switch between different types of operations

[00:57:30] and make complex decisions based on the data it encounters. This is why CPUs work well for pre-training tasks like data pre-processing tasks and feature engineering. And they are also good for training classical machine learning models like linear regression, decision trees, or support vector machines. These algorithms don't require massive parallel computation, but they do benefit from the CPU's ability to handle varied computational patterns efficiently.

[00:58:08] On GCP, when you're working with smaller data sets or traditional ML algorithms, CPU-based instances provide a cost-effective foundation for your workloads. And on the right, we have an example of a CPU from Intel, one of the companies you've probably heard of who makes CPU chips. [gasps] Now let's look at GPUs or graphics processing units, which take a fundamentally different approach to computation. GPUs were originally designed for

[00:58:44] graphics rendering where you need to process thousands of pixels simultaneously to create smooth real-time visuals. This origin story actually explains a lot about why they are so useful for machine learning. The key architectural difference is in the cores. Where a CPU might have eight or 16 powerful cores, a modern GPU contains thousands of smaller, simpler cores. These cores aren't as individually powerful as CPU cores,

[00:59:20] but they are optimized for parallel processing of similar tasks simultaneously. [sighs] Think of it like the difference between having a few expert chefs in a kitchen versus having hundreds of line cooks who can all chop vegetables at the same time. Let's consider what happens during neural network training. When you're training a deep learning model, you are performing massive amounts of matrix multiplication and similar mathematical operations. These operations are highly repetitive and can be broken down into thousands of

[00:59:57] smaller identical calculations that don't depend on each other. This is exactly where GPUs shine. For example, when processing a batch of images through a convolutional neural network, the GPU can apply the same convolution operation to different parts of all the images in parallel. Each core handles a small piece of the computation, but collectively they can process the entire batch much faster than a CPU working through the operations sequentially.

[01:00:33] This parallel processing capability makes GPUs particularly effective for deep learning training, computer vision tasks, and any machine learning workload that involves large-scale matrix operations. On GCP, GPU accelerated instances can dramatically reduce training time for neural networks compared to CPU only alternatives. And on the right here, we have an example of the GPU from NVIDIA, currently probably the most well-known GPU chip maker.

[01:01:10] NVIDIA offers several GPU tiers, each built for a different balance of cost and performance. One example is the Tesla T4, which prioritizes cost efficiency and lower power consumption over raw training performance. It's a reasonable pick when you're running inference or training smaller models and don't want to pay for headroom you won't use. Another GPU tier is the V100, which delivers higher training performance than the T4

[01:01:46] and works well when you're training across multiple GPUs in a cluster. Then there is the A100, which pushes training performance farther past the T4 and V100, making it well suited for large-scale training workloads. And at the top end is the H100, which delivers the highest training performance of the group. This is the tier you would reach for when training the largest and most demanding models, where the extra cost is justified by the

[01:02:22] scale of the job. Finally, let's examine TPUs or tensor processing units, which represent Google's approach to purpose-built machine learning hardware. Unlike CPUs and GPUs, which were adapted for ML workloads, TPUs were designed from the ground up specifically for machine learning computations. The key insight behind TPUs is that machine learning, particularly deep learning, involves very specific types of mathematical operations that occur

[01:02:59] repeatedly. Google analyzed the computational patterns in their ML workloads and built hardware optimized specifically for these patterns. TPUs feature specialized matrix multiplication units and an optimized memory architecture designed around tensor operations, which are the fundamental data structures in most modern ML frameworks. what happens when you're training a large transformer model or a complex neural network with millions of

[01:03:35] parameters. The computation involves massive tensor operations that need to move large amounts of data between memory and processing units efficiently. TPUs are engineered to handle these data flows more efficiently than general-purpose processors with high bandwidth memory systems designed specifically for the access patterns common in ML workloads. This specialization makes TPUs particularly effective for very large-scale deep neural network

[01:04:11] training, especially when you're working with TensorFlow since Google optimized TPUs specifically for their own framework. You will often see TPUs used for training large language models, transformer architectures, and other computationally intensive ML models where the scale justifies the specialized hardware. However, it's worth noting that in practice, GPUs remain sufficient or even preferred for many large-scale deep learning projects,

[01:04:47] particularly when you need flexibility across different frameworks or when the workload doesn't fully utilize the TPU's specialized capabilities. Google has released several TPU generations over time, including the B4, B5E, B5P, B6E, and TPU 7X. Each generation brings improvements in performance and efficiency. So when you are choosing a TPU version for a project, the generation you pick usually comes down to the scale of the model and the

[01:05:25] training budget you are working with. So let's go over the different categories of machine types on GCP,

# 14. Machine Types for ML Workloads

**Time Range:** 1:05:33 – 1:10:54  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=3933s

---

[01:05:35] starting with general purpose machines on the left. These provide balanced workloads with moderate CPU and memory requirements. Think of this as your default choice when you're not sure what you need or when your workload doesn't have extreme requirements in any particular direction. The N1, N2, N4, and E2 series fall into this category and work well for data preprocessing, feature engineering, or training smaller ML models

[01:06:10] where you need reliable, consistent performance without specialization. A couple examples you will run into are N1 Standard 16 and N1 High CPU 64. Moving to compute optimized machines, these are designed for CPU bound tasks requiring heavy computation. The C2 series offers a higher CPU to memory ratio and faster processors. You will choose this when your workload is primarily about raw computational

[01:06:46] power rather than memory access patterns. This might be relevant for certain types of mathematical operations or when you are running CPU intensive algorithms that can benefit from faster clock speeds. On the name inside, you will see machines like C2 Standard 4 and C2 Standard 60. Memory optimized machines take the opposite approach. The M1 series is optimized for memory heavy tasks providing a much higher memory to CPU ratio.

[01:07:22] These become useful when you're working with large data sets that need to fit in memory or when your ML algorithms require substantial RAM for operations like large scale data transformations or in memory analytics. [gasps] That shows up in machine names like N1 Ultra Mem 40 and M1 Ultra Mem 80. Finally, GPUs and TPUs including the A2, A3, A4, A4X, G2 and G4 series along with the CT 5LP

[01:07:59] are designed for massive deep neural networks and parallel processing. These machine types are preconfigured with the right balance of CPU, memory and accelerators for ML workloads. Examples here include A2 high GPU 1G, A3 mega GPU 8G and A3 ultra GPU 8G with names like high GPU, mega GPU and ultra GPU reflecting increasing GPU capacity as you move up the tiers. And just as a note for awareness,

[01:08:36] there are other machine options on GCP but these are the machine types available on Asian platform for custom training. Each category represents a different optimization strategy allowing you to match your infrastructure costs directly to your workload characteristics. When you need GPU acceleration but want more control over your resource allocation, you can add GPU accelerators to general purpose or other machine types within your worker pool. This approach gives you flexibility in

[01:09:13] balancing CPU, memory and GPU resources for your specific workload requirements. Let's look at an example of adding two GPUs per worker. In this worker pool, we have three workers, each running the same N 1 standard Ford base machine type. However, each worker has GPU configurations attached. The worker on the left has two GPUs, the worker on the top right has two GPUs, and the worker on the bottom right also has two GPUs. This demonstrates how you can specify

[01:09:49] both the base machine specifications and the accelerator counts that gets applied consistently across all replicas in the pool. The key advantage here is customization. Rather than being limited to predefined GPU machine types with fixed CPU to GPU ratios, you can start with a machine type that provides the right amount of CPU and memory for your workload, then add exactly the number of GPUs you need. This is particularly useful when your training workload has specific

[01:10:26] requirements that don't align with the standard GPU machine types configurations. Each worker operates independently with its own dedicated resources, allowing for distributed training where the workload can be split across multiple GPUs accelerated instances while maintaining consistent hardware configurations throughout the pool.

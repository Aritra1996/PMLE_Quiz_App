# 50. Custom Training Jobs

**Time Range:** 3:10:22 – 3:13:14  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=11422s

---

[03:10:22] Okay, so Asian platform custom training jobs. So with custom training, you bring your own training code and let Asian platform run it on managed infrastructure. You stay in control of the model architecture and the training logic and the platform handles everything underneath. There are two ways to run these jobs, serverless training and training clusters. Serverless training runs your custom training job without provisioning or managing any infrastructure yourself.

[03:10:59] Your code executes inside containers and the configuration lives in a worker pool spec object. That object is where you declare both the compute and the container's specifications for the job. So a single spec describes what machine to use and what image to run on it. Here you're describing the hardware you want, not creating or maintaining it. Compute is provisioned on demand and deleted once the job finishes. That is why serverless training is the

[03:11:35] cheaper default for most work. You are only paying while the job is actually running and there is nothing left over to clean up. Training clusters take the opposite approach. A dedicated cluster of accelerators is reserved and remains allocated for the workload, which is ideal for large-scale or mission-critical jobs. Because the capacity is reserved, you get assured capacity and eliminate queue times, so jobs start immediately.

[03:12:12] Without a reservation, a large job can sit waiting for accelerators to become available. [sighs] Training clusters also automate the complex parts of running that hardware, including environment setup and hardware fault recovery to maximize continuous cluster uptime. On a long distributed run, a single failed node would normally kill the job. The cluster detects the failure and recovers the node, so training keeps going. [sighs] So the way to think about the

[03:12:48] two is that serverless training is what you reach for by default, since you only pay while the job runs and never touch the infrastructure. Training clusters are what you reach for when the job is large enough or important enough that waiting on capacity or dealing with hardware failures is not acceptable.

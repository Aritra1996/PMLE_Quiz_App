# 58. Autoscaling

**Time Range:** 3:38:22 – 3:42:22  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=13102s

---

[03:38:22] Okay, so now let's move on to auto scaling for Asian platform endpoints. Endpoint auto scaling automatically adjusts the number of inference nodes for a deployed model based on real-time traffic. So, instead of you picking a fixed amount of infrastructure and hoping it matches demand, the endpoint adds nodes when requests increase and removes them when things quiet down. You control the range with min replica count and max replica count which define

[03:38:58] the lower and upper limits for the number of nodes. Where you set that minimum is a balancing act. Setting min replica count close to your expected baseline traffic reduces scale-up delay during sudden spikes. But setting it too high wastes cost during slower periods. A scale-up takes time because a new node has to be provisioned and load the model before it can serve anything. Until it's ready, your existing nodes

[03:39:33] absorb everything and latency claims. Keeping a few nodes warm means the spike lands on capacity that is already serving. Now, going a level deeper, each node runs a container that serves the model through workers and the number of workers determines how much of the node's resources get used. A worker is a process handling prediction requests. So, if you have one worker on a machine with several cores, most of that machine sits unused

[03:40:10] no matter how many requests arrive. So, CPU usage gives you the signal here. If it stays low during high traffic, the node likely has too few workers. So, increasing the number of workers lets it use its resources fully and scale correctly. This is worth watching for because auto-scaling reacts to resource utilization. If requests are queuing but CPU never claims, the auto scaler sees an underused node

[03:40:46] and never triggers a scale up even though your users are waiting. And that brings us to the scaling metrics the endpoint actually watches. By default scaling is based on CPU utilization with a 60% target used to trigger scaling. And when GPUs are attached, scaling is based on whichever usage is higher between CPU and GPU against the same 60% target. That way a model that is bottlenecked on

[03:41:24] the accelerator still scales even if the CPU on that node looks relatively idle. You can also override the default scaling metric and target with the auto scaling metric specs configuration. CPU utilization can be set as the scaling metric with a target value of your choosing. And when you configure it as the only metric, GPU usage will not trigger scaling at all. And GPU duty cycle can be set as the auto scaling metric instead with a

[03:42:01] target to scale directly based on GPU usage. Duty cycle is the fraction of time the GPU is actively processing. So this is the metric you want when the accelerator is doing the real work and the CPU is not the bottleneck.

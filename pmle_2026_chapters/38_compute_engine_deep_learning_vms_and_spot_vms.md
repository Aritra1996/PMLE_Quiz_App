# 38. Compute Engine, Deep Learning VMs, and Spot VMs

**Time Range:** 2:30:04 – 2:36:28  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=9004s

---

[02:30:05] Okay, so let's dive into what Google Compute Engine or GCE is and how it works. Compute Engine enables the use of scalable high-performance virtual machines hosted on Google's state-of-the-art infrastructure. Virtual machines are software-based simulations of physical computers that provide users with the flexibility to run operating systems and applications in a logically isolated environment. This abstraction ensures a high degree of isolation and control while leveraging the shared resources of

[02:30:42] the underlying infrastructure. To understand the architecture of GCE, it is useful to examine the diagram starting from the foundational components. At the base lies the physical infrastructure, which consists of hardware elements such as CPUs, disks, storage, and RAM. These resources form the essential building blocks of the system, providing the computational power, memory, and storage necessary for all higher level operations.

[02:31:18] Above the physical infrastructure is the hypervisor, which serves as the intermediary layer responsible for virtualization. The hypervisor abstracts the physical hardware into multiple independent virtual machines by securely dividing and managing the allocation of underlying resources. It ensures that each virtual machine operates as if it has its own dedicated hardware, even though it shares the same physical infrastructure with other instances. At the topmost layer are the virtual

[02:31:53] machines themselves. These virtualized environments simulate the behavior of physical computers, enabling users to install operating systems and run applications within isolated environments. Each virtual machine operates independently, allowing for secure, flexible, and scalable compute operations. This layered approach, starting with physical hardware mediated by the hypervisor and culminating in isolated virtual machines, exemplifies the core design principles

[02:32:29] of GCE. The result is a platform that combines scalability, flexibility, and isolation while leveraging the robustness and efficiency of Google's global infrastructure. This architecture not only meets the diverse needs of users, but also ensures reliability and performance at scale. You also need to be aware of the option to use deep learning VMs. You can either create deep learning VMs from the GCP marketplace, which is an online store for adding products to your

[02:33:06] existing GCP environments, or you can create them using the command line with GCloud as shown here. Basically, deep learning VMs are pre-configured VMs that come with popular ML frameworks like TensorFlow, PyTorch, Scikit-learn, and other libraries already installed. Now, contrast this with what happens when you use regular Compute Engine VMs. You need to manually install all the software dependencies yourself. This means setting up Python environments, installing CUDA drivers if

[02:33:43] you want GPU support, configuring TensorFlow or PyTorch, and making sure all the versions play nicely together. It's workable, but it takes time and introduces potential compatibility issues if you're not careful. One thing to note, though, is that even with the pre-configured deep learning VMs, you still need to manually handle hardware selection. You're the one choosing whether you need GPUs, what type of GPUs, how much memory, how many CPU cores, and

[02:34:18] so on. The pre-configuration handles the software layer, but the hardware decisions still have to be made by you. The key advantage with deep learning VMs is that you can focus more of your time on the actual machine learning work rather than wrestling with environment setup. The pre-configured images remove one layer of complexity, though they don't eliminate all the infrastructure decisions you need to make. Spot VMs offer VMs at much lower prices

[02:34:55] with discounts up to 91% compared to on-demand pricing for standard VMs. That level of discount is possible because you're buying spare capacity that Compute Engine isn't using at the moment rather than capacity reserved for you, which brings us to the tradeoff. As Spot VM can be preempted anytime, GCP needs the capacity back. Meaning your instance is shut down and reclaimed with very little warning. That makes them best suited for fault

[02:35:31] tolerant workloads. Anything that can lose a node mid run and keep going. Like batch processing or a distributed training job that tolerates workers dropping out. They also pair well with checkpointing, so long training runs can resume after preemption. If your training loop saves a checkpoint to cloud storage every few minutes, a preempted job picks up from that last checkpoint instead of starting over. And you keep the discount without throwing away hours of compute.

[02:36:09] And one naming note worth keeping in mind is that Spot VMs are the latest version of preemptible VMs. So when you see preemptible VMs referenced in older documentation or in an exam question, it is the same underlying idea.

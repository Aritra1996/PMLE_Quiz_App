# 24. Cloud Storage, Filestore, and Managed Lustre

**Time Range:** 1:52:07 – 1:57:57  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=6727s

---

[01:52:07] Okay, so Cloud Storage. Cloud Storage holds all types of data. This includes everything from text files and images to videos and large datasets, often referred to as blob storage. This makes it the go-to solution for storing unstructured data. In the context of the professional ML engineer exam specifically, cloud storage is often used to store training data and model artifacts, which could then be read or used by Asian platform. You can think of cloud storage as

[01:52:43] Google's equivalent of AWS S3. Both services use object containers called buckets. Each item stored in cloud storage is called an object. You can think of objects as individual files or pieces of data, making it easy to organize and retrieve what you need. One of the main strengths of cloud storage is its ability to accommodate different data types. It can accommodate all data types in any format, which is what makes it great for unstructured data especially.

[01:53:20] Cost-wise, cloud storage is generally more economical than most other data storage solutions. It's a cost-efficient solution for backups, archives, and logs that aren't accessed frequently, but must be readily available. Also for very large files like video or audio. Additionally, cloud storage provides versioning and redundancy. Versioning allows you to keep multiple versions of the same object, which is useful if you need to recover from accidental deletions or unwanted

[01:53:55] changes. Redundancy ensures data is replicated across different locations, so your data is always safe even in the event of a failure. Finally, cloud storage allows you to choose different storage classes depending on how frequently you need to access your data. You can also select specific regions where your data is stored, which can help meet compliance requirements or optimize latency. [gasps] Filestore is a fully managed file storage service on GCP, so you

[01:54:31] don't provision disks, format them, or patch a file server. The defining behavior is that multiple instances can read and write to the same file system at the same time. Several VMs mount the same share concurrently, and a file written by one is immediately visible to the others. That concurrency comes from the protocol. Filestore supports NFS, the network file system protocol, which means a client mounts the share into its own directory tree and treats

[01:55:07] it like local disk. Your code opens paths and seeks into files normally, and the operating system handles turning that into network calls behind the scenes. This makes it a good fit for distributed training jobs that need shared storage. Think of a multi-worker job where every worker reads the same training data and every worker writes checkpoints to the same place. With Filestore, all of them mount the same share and read from a single consistent copy.

[01:55:43] And it is also a better choice than cloud storage when your workload needs fast, low-latency file access. Cloud storage is cheaper and effectively unlimited, but Filestore keeps latency far lower, which matters when a training loop is reading files continuously. So the bearing to remember is Filestore plus NFS, a managed file system that many VMs mount and share at once. Filestore covers shared file access for most workloads, but when you get into

[01:56:20] very large training clusters, GCP offers a second file service built for a different scale. Managed Lustre is a fully managed file storage service built on the open source Lustre file system. Lustre is a parallel file system and GCP runs it for you here. So you get that capability without standing up and tuning the underlying servers yourself. It's designed for high throughput and low latency at large scale. The reason it can hold that up is that

[01:56:56] files are spread across many storage servers at once. So when hundreds of clients read the same data, they aren't all queuing behind a single machine. Throughput scales with the size of the deployments rather than flattening out. That makes it a good fit for checkpointing in large distributed training jobs. In a large shop, checkpointing can put real pressure on a file system. Since many workers may be writing their slice of model state at the same moment

[01:57:31] and training doesn't resume until the slowest write finishes. A parallel file system absorbs that burst across many servers instead of handling it one writer at a time, which keeps the write from becoming a bottleneck in your training loop. So remember, the rule of thumb for managed Lustre is scale.

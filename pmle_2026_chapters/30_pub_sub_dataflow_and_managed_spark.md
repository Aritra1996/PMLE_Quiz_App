# 30. Pub/Sub, Dataflow, and Managed Spark

**Time Range:** 2:11:13 – 2:15:53  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=7873s

---

[02:11:13] Okay, so Pub/Sub is a global scale messaging service that allows communication between different systems by decoupling senders and receivers, making these systems more reliable. It helps to convert tightly coupled systems into loosely coupled systems, providing that buffer in the middle. And since it's serverless, there is no need to worry about managing infrastructure. Google handles all of that. Pub/Sub is often used for data ingestion. This means it can take in large amounts

[02:11:48] of data from multiple sources and buffer it for processing. It's useful for situations where you have streams of data coming in and want to decouple the producers of that data from the systems processing it. Pub/Sub can also connect to other pipeline services like Dataflow. It's often used in this way. Once Pub/Sub collects and buffers data, it can forward the data to Dataflow for real-time processing or transformations, creating an efficient data pipeline.

[02:12:24] And it also supports event-based workflows triggered by Cloud Storage object changes. When a file lands in a bucket or gets updated or deleted, Cloud Storage publishes a notification to a Pub/Sub topic, and whatever is subscribed to that topic picks it up and acts on it. This is how you avoid pulling a bucket on a scheduled to check for new files. The upload itself becomes the trigger. So, for example, a training job or a transformation step can start the moment the data arrives.

[02:13:05] Data flow can handle both batch and streaming data, solving the problem of needing separate pipelines for each. In fact, it is Google's managed version of open source Apache Beam. And Beam's name literally comes from combining the words batch and stream. Data flow is auto scaling serverless no ops. Many of GCP's most touted services are serverless, auto scaling, and built upon open source frameworks. Data flow natively integrates with cloud storage, Pub Sub, and BigQuery.

[02:13:42] There are also connectors available for BigTable and Kafka. Take fraud detection as an example, where monitoring credit card transactions means comparing real-time activity with historical data. Data flow enables a unified pipeline for this by handling both real-time and historical data seamlessly. As new transactions occur, they are processed in real time, allowing for immediate detection of suspicious activities. Meanwhile, historical data is processed in batch mode, providing a baseline for

[02:14:19] comparison. This integration allows continuous monitoring of current transactions against historical patterns, making detection more accurate and timely. Data flow simplifies your architecture by eliminating the need for multiple systems, reducing complexity and improving scalability. The managed service for Apache Spark is GCP's on-demand service for Apache Hadoop and Apache Spark. It's built for processing vast amounts of data with this familiar tools,

[02:14:55] but without the complexity of managing the infrastructure. With this service, you can quickly set up a Hadoop cluster to handle various data processing tasks from batch processing to real-time analytics. It integrates with other Google Cloud services, making it straightforward to build scalable and cost-effective data pipelines. This allow you to focus on gaining insights from your data rather than managing the cluster, streamlining analytical workflows and supporting faster data-driven decisions.

[02:15:33] This service used to be called Dataproc, but the official name is now Managed Service for Apache Spark. It is also commonly shortened to Managed Spark, so keep both names in mind, Managed Service for Apache Spark and Managed Spark.

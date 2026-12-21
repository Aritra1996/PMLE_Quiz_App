# 25. BigQuery and Cloud SQL

**Time Range:** 1:57:57 – 2:01:02  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=7077s

---

[01:57:57] BigQuery is another data storage solution and a cornerstone of GCP's data analytics offerings. BigQuery is a fully managed and serverless relational database. This means you don't have to worry about setting up or maintaining any infrastructure. Google handles all the behind the scenes work, so you can focus on what matters, your data. BigQuery is designed to excel at both storage and analysis. It can comfortably house petabytes of data and allows you to run complex queries against that data with incredible speed.

[01:58:35] One of its key strengths is its ability to auto scale both storage and compute. It's also flexible in how you load data. BigQuery accepts both batch and streaming loads and it supports importing a range of file formats including Avro, Parquet, ORC, CSV, JSON, Datastore, and Firestore. So in most cases you can load what you already have without converting it first. For querying it uses standard SQL.

[01:59:10] This is also known as ANSI SQL. Overall, BigQuery is a powerful, scalable, and user-friendly data warehouse solution that makes it easy to store, manage, and analyze massive datasets. It is truly one of GCP's flagship products. Some people even come to GCP just to be able to use BigQuery or they incorporate BigQuery into their architecture that mostly includes other cloud platforms. Cloud SQL is a cost-effective and fully managed relational database service on

[01:59:48] Google Cloud. Cloud SQL is perfect for those looking for a direct lift and shift solution for traditional MySQL or PostgreSQL workloads. Google Cloud manages the infrastructure, backups, and patches so you don't have to worry about maintenance. It does also support SQL Server, but there are some limitations compared to MySQL and PostgreSQL. Cloud SQL is particularly suitable for small to medium-sized datasets, single region deployments, and transactional

[02:00:23] use cases. It offers strong consistency and fast queries. It is also built to acid compliance, meaning it ensures data integrity even in the face of concurrent transactions or failures. Below we have the logos for MySQL, PostgreSQL, and SQL Server, which can be migrated to Cloud SQL. So if you are using a familiar relational database like MySQL, PostgreSQL, or SQL Server, Cloud SQL offers a great way to transition to a managed cloud

[02:00:59] environment.

# 33. Sensitive Data Protection

**Time Range:** 2:19:50 – 2:22:26  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=8390s

---

[02:19:50] Okay, so one of the most powerful tools for managing and securing sensitive data on GCP is Sensitive Data Protection. It is designed specifically for discovering, classifying, and protecting sensitive data across a wide range of sources. It automates several key actions, recognizing sensitive data, performing risk analysis, redacting data, and de-identifying it. It can protect and identify personally identifiable information, also known as PII,

[02:20:26] and protected health information, also known as PHI. This helps prevent accidental exposure or misuse of sensitive information. It's flexible, integrating easily with existing GCP services, but it can also operate as a standalone API, meaning we have more options for how we use it. It can also be a big help for meeting regulatory compliance needs since it identifies and sensitive data, it helps organizations align with

[02:21:01] requirements like GDPR, HIPAA, and others, making it easier to meet standards for data privacy and protection. The way you tell it what to look for is through information types or info types. Each info type is a detector for one category of data, like a person's name, an email address, or an ID number. And you choose the ones that matter for your scan. Those scans inspect and redact data across services like Cloud Storage, BigQuery, Data Flow, and Pub/Sub.

[02:21:38] So it works on data sitting in buckets and tables, as well as data moving through pipelines. And one thing worth knowing is that sensitive data protection was previously called Data Loss Prevention. The API itself was never renamed, so it is still the Cloud Data Loss Prevention API or DLP API. That is the name you will use when you enable it in a project or call it from your code. Overall, sensitive data protection provides us with an automated, reliable

[02:22:13] way to protect sensitive information and support regulatory compliance, which is essential for securely managing data on the cloud.

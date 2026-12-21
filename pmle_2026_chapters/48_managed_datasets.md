# 48. Managed Datasets

**Time Range:** 3:06:12 – 3:08:01  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=11172s

---

[03:06:12] Okay, agent platform manage datasets. So let's say you're building a product image classifier for an e-commerce site. You have thousands of photos scattered across storage buckets in different formats. The challenge isn't just having the data, it's getting it into a format that agent platform services can work with. Agent platform manage datasets solves this by storing and organizing your training data in a standardized formats that all agent platform services can easily consume.

[03:06:50] As shown by the screenshot of the interface, the supported data types are image, tabular, text, or video. Then you choose your objective, which tells the platform what kind of problem you're solving. And the data itself comes from one of two places, cloud storage or a BigQuery table. You point the dataset at whichever one holds your data and it reads directly from there. In the screenshot, we see single label classification selected,

[03:07:25] meaning each image gets one category label. The other options handle different scenarios, multilevel for items in multiple categories, object detection for finding objects within images, and segmentation for pixel level labeling. What's happening behind the scenes is that manage datasets structures your data according to these objectives, ensuring compatibility with both AutoML and custom training. [sighs and gasps]

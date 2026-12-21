# 39. GKE and Deep Learning Containers

**Time Range:** 2:36:28 – 2:40:05  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=9388s

---

[02:36:28] Now let's dive into Google Kubernetes Engine or GKE. GKE is a managed Kubernetes service provided by Google Cloud. It allows you to run, manage, and scale containerized applications using Google Cloud's infrastructure without dealing with the underlying complexities of Kubernetes yourself. Let's go over some of the main benefits of GKE. One is that it uses Kubernetes, which is open source and therefore compatible with other platforms, making it a versatile solution for multi

[02:37:04] cloud and hybrid cloud environments. Being built on Kubernetes ensures portability across providers. GKE also simplifies essential tasks like scaling, updates, and maintenance. It automates processes such as scaling your application based on demand, rolling out updates, and performing routine maintenance, all with minimal downtime. Another key advantage is that GKE is fully integrated with the rest of GCP. This integration allows you to take

[02:37:39] advantage of tools like cloud monitoring, cloud logging, and identity and access management, making it easier to monitor, secure, and manage your applications seamlessly. Finally, GKE is particularly well suited for complex microservice architectures. It enables you to deploy, scale, and manage microservices efficiently, making it an ideal choice for modern large-scale applications. Deep learning containers are preconfigured Docker images that ship

[02:38:16] with a machine learning framework already installed and tuned for performance, along with the tools and libraries you would normally set up around it. You pick the image that matches the framework you need, and the environment is ready to run. They also support building derivative containers. You take one of these images as your base and layer your own dependencies on top, so the optimized framework stays underneath while your job gets the specific packages it needs.

[02:38:51] That combination is what lets you reduce setup time. Instead of starting from a bare operating system and installing and version matching everything yourself, you start from an image where the compatibility work is already done. Think about what a typical training job depends on. Libraries like NumPy, TensorFlow, Pandas, PyTorch, and Scikit-learn. Those are exactly the pieces that come packaged inside a deep learning container, installed and tested to work together.

[02:39:27] And if your job needs something that isn't in that image, you add your custom dependencies on top and build a derivative container. Because Docker builds in layers, the new image inherits the full base environments and only adds what you specified, which is why you keep the framework optimizations instead of rebuilding them. This is the approach to reach for on any given platform when you need a standard framework plus additional dependencies like specialized Python libraries.

# 68. Colab Enterprise and Workbench

**Time Range:** 4:22:25 – 4:31:14  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=15745s

---

[04:22:25] Okay, so we have covered models and agents, and now we move into the last section of agent platform, notebooks. Notebooks are interactive code development environments for building, testing, and developing AI workflows. You write your code in cells and run them one at a time, and the output shows up right under the cell you just run. That style of working fits machine learning well. Most of the work is iterative. You load a data set, inspect it,

[04:23:00] adjust a feature, retrain, then check the metrics, and go again. The notebook keeps the result of every step in front of you while you work through that. In agent platform, you get two notebook environments, Colab Enterprise and Workbench. Both of them run notebooks. What separates them is how much of the environments you manage yourself. Colab Enterprise is built around real-time collaboration. Notebooks are shared resources inside

[04:23:36] your project, so teammates can open the same notebook and edit it at the same time, seeing each other's changes as they happen, rather than each working on a separate copy and reconciling them later. It also reduces infrastructure management effort because the compute behind the notebook is a runtime that GCP provisions on your behalf. If you don't configure anything, a default runtime is created the first time you run a cell and your code just runs.

[04:24:12] Workbench goes the other direction and gives you greater control and customization of the development environments. A Workbench instance is a Jupyter Lab environment running on hardware that you define, so you choose the machine type, attach GPUs when you're training them, and install the packages or the custom container your project depends on. You take on more of the setup, and in exchange, the environment behaves exactly the way you want it to.

[04:24:48] So the choice comes down to what your team values more, getting into a shared notebook quickly with almost no setup, or shaping the machine and the software stack around a specific workload. So AI Platform Workbench provides managed Jupyter notebook environments that are specifically designed for machine learning workflows. These are Jupyter Lab instances that run on Compute Engine VMs. Workbench comes preconfigured for machine learning work.

[04:25:24] You get popular frameworks like TensorFlow, PyTorch, and Scikit-learn already installed, along with other essential ML libraries like XGBoost. This eliminates setup overhead. When you need more computational power, you have the option to add GPUs to your instances, which is especially useful for deep learning workloads or large-scale feature engineering tasks. Workbench also connects easily with other Google Cloud services and Asian platform components.

[04:26:00] And Workbench also supports synchronization with remote GitHub repositories, which gives you version control over your notebooks and a way to collaborate with your team. Keep in mind that this is not real-time collaboration. Two people are not editing the same notebook at the same time. They are pushing and pulling changes through their repository. The Workbench instance itself runs on a compute engine VM. In this example, an E2 standard 2 instance with your Jupiter environment on top

[04:26:37] containing all those pre-installed ML frameworks. From your Workbench instance, you can easily connect to be query to pull in your raw data for feature engineering and more. You also have seamless access to cloud storage for bringing in data from there or for storing intermediate results, data sets, or model artifacts. So on the right side, we see the tight integration with Asian platform services. From your notebook, you can push engineered features directly to the

[04:27:12] feature store, kick off training pipelines, register models in the model registry, and deploy to serving endpoints. This creates a unified workflow where you can go from data exploration and feature engineering all the way through to production deployments without leaving your notebook environments. This integration creates a smooth workflow from experimentation through production deployments. So, Colab Enterprise takes a familiar notebook environments and brings it into

[04:27:50] GCP. So, let's start with where it came from. Google Colab is a notebook environment from Google that has been around for a while. It launched in 2017 and runs entirely through a web browser, so there is nothing to install and nothing to configure before you write your first line of code. What made it popular is that people can write and execute code collaboratively in real time. Several people can be inside the same notebook at once and see each other's edits as they happen,

[04:28:26] the same way a shared document works. And Colab Enterprise is that same environment brought into GCP. It was introduced in 2023 and it keeps Colab's collaborative features while adding GCP security and compliance capabilities on top. The practical difference is where the notebook lives. It is a resource inside your GCP project instead of a file sitting in someone's personal accounts. So, it falls under the same controls as

[04:29:01] the rest of your cloud infrastructure. That change shows up first in how sharing works. Access is managed through IAM for individuals, groups, or entire domains instead of Google Drive. In Google Colab, a notebook is a Drive file and you share it the way you share any documents. Here, you grant a role to a principal, which means your existing groups and policies carry over, and an administrator can see and revoke access centrally.

[04:29:37] The compute side is handled for you as well. Colab Enterprise provisions managed runtimes automatically, so there is no cluster or BM for you to create before you start working. If you have not configured anything, a default runtime is created the first time you execute a cell and your code runs. Automatic does not mean fixed, though. You can customize machine types, accelerators, and disk space through runtime templates. A template is a saved configuration that a runtime gets created from.

[04:30:15] So a platform team can define one template with a GPU for training work and another smaller one for exploration, and everyone on the team spins up runtimes from those rather than configuring machines individually. For code history, you can connect Git repositories and use them for notebook version control. You commit your notebook to the repository the same way you would with any other source file, so you get a full change history and the ability to roll back to an earlier version of the notebook.

[04:30:53] And Colab Enterprise is part of Asian platform, but the same notebooks are also accessible through the BigQuery UI. So if you're already querying data in BigQuery, you can create and run a notebook against it without leaving that interface.

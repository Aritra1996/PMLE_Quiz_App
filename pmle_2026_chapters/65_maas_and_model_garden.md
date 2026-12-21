# 65. MaaS and Model Garden

**Time Range:** 4:12:03 – 4:16:06  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=15123s

---

[04:12:04] Okay, so let's take a look at Mass. So Mass is a serving model rather than a thing you deploy. It serves selected models through a serverless API, so you don't provision or manage any infrastructure behind them. No endpoint to create, no machine type or accelerator to pick, and no autoscaling to configure. GCP hosts the model and you just send requests to it. That also means it isn't a product you go and find in the console.

[04:12:39] It's just a way of consuming a model through an API call. [sighs and gasps] So there are two things to know about using it. One is that it requires enabling that specific model's API from Model Garden first. Each Mass model has its own API to turn on, so access is granted per model rather than all at once. And once enabled, the model is callable through the Google GenAI SDK for Python by referencing the model ID.

[04:13:14] Your code stays the same. The GenAI SDK handles the call, and the model ID is what determines which mass model answers the request. Now, Model Garden. Model Garden is a comprehensive AI ML model library within Asian platform that lets you discover, test, customize, and deploy models from Google and its partners. It's the catalog layer, the single place you go to find a model before you do anything with it.

[04:13:49] It supports hosting open models on Asian platform endpoints for serverless deployments or on GKE for advanced infrastructure control. Those are the two hosting paths, and which one you pick depends on how much of the service stack you want to own. It also enables discovery and enablement of mass models which are ready to use without deployments. For those, Model Garden is where you turn the model's API on, and from there you call it directly.

[04:14:25] And it's accessible through the console, the Model Garden SDK, the API, and the CLI. So you can browse it visually or wire it into code. The catalog covers a diverse ecosystem. You have first-party models from Google like Gemini, Gemma, Bio, and Chirp. You also have open weight models including Llama, Gemma, DeepSeek, Whisper, Stable Diffusion, and ControlNet. And you have partner models like Claude, Mistral, and Jamba.

[04:15:00] So let's look at the visual. Take model A. Many models in the catalog support one-click deployments which stands up a fully managed endpoint on Asian platform. You select the model, configure the deployments, and Model Garden takes care of the rest. Now take model B. Here the deployment goes GKE instead, which means you are running the model on a cluster you manage, configuring the nodes, the accelerators, and the scaling yourself. The trade-off between the two comes down

[04:15:37] to what you are willing to manage. With an endpoint, you get faster deployments and the MLOps features that come built into Asian platform serving. With GKE, you take on more setup work, but you get full infrastructure control, which matters when you have strict infrastructure or compliance requirements that a managed endpoint won't accommodate.

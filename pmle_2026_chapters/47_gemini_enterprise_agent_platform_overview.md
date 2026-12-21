# 47. Gemini Enterprise Agent Platform Overview

**Time Range:** 3:03:42 – 3:06:12  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=11022s

---

[03:03:43] Okay, so now let's explore Gemini Enterprise Asian platform, which is by far the most important service for the PMLA certification. Gemini Enterprise AI platform is GCP's end-to-end platform for machine learning operations and AI agents. The core idea is straightforward. Instead of stitching together multiple tools, you can train, host, and serve your machine learning models within a single integrated environment. This platform was formerly Vertex AI and

[03:04:19] has evolved into the Gemini Enterprise AI platform with additional capabilities focused on enterprise AI agents. You will also see it commonly shortened to just AI platform, and that's how we are going to refer to it throughout this video. Just be aware that both names point to the same service. So if you see AI platform or the full Gemini Enterprise AI platform in documentation or on the exam, they mean the same thing. You access it through the GCP console or

[03:04:56] programmatically through the AI platform SDK, the AI platform API, and the gcloud CLI. That programmatic access is what lets you automate workflows without having to interact with the console manually. So the entire Vertex AI service became AI platform. Nothing was taken away. The model tooling you already knew is still there. It just lives under a new name with new capabilities layered on top. Those capabilities are organized into

[03:05:32] two primary sections. [sighs and gasps] The first one is models, which covers the classical machine learning workflow, training, tuning, deploying, and monitoring models. This is the older part of the platform. And the second section is agents, which is the newer addition focused on building and running AI agents that can reason and use tools. It's worth knowing this section exists and we will cover it as well, but as of right now, agents carry much less weight on the ML

[03:06:07] exam than models do.

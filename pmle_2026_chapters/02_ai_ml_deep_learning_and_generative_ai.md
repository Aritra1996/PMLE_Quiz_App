# 2. AI, ML, Deep Learning, and Generative AI

**Time Range:** 1:28 – 6:07  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=88s

---

[00:01:28] Let's start by clarifying a few terms that are often confused with one another. AI, machine learning, deep learning, and generative AI. At the broadest level, we have artificial intelligence or AI. AI refers to the general effort to build systems that can exhibit behavior we associate with intelligence, things like reasoning, problem solving, or decision making. It's a branch of computer science focused on building nations that can act autonomously in a given environment.

[00:02:07] Machine learning or ML is a subset of AI. Rather than trying to manually define intelligence, machine learning trains systems to recognize patterns in data. We don't explicitly program every rule. Models learn from examples. For instance, if we want a model to recognize cats, we don't tell it what a cat looks like. We give it many labeled images and it figures out the relevant features on its own.

[00:02:42] A commonly used technique within machine learning is deep learning, which relies on artificial neural networks. These networks are composed of many layers of interconnected nodes and they are especially good at learning from unstructured data like images, audio, and text. Deep learning is behind many of the recent advances we've seen from language translation to autonomous driving. Finally, we have generative AI, which is a subcategory of deep learning.

[00:03:19] These models are trained not just to classify or predict, but to create new content, text, code, images, even music. What makes them different is that the output they generate wasn't seen in the training data, but is instead created based on what the model has learned. So the structure looks like this. Generative AI is a type of deep learning, which is a type of machine learning, which in turn is a subset of the brother AI field.

[00:03:55] It's worth having a clean mental model of these terms and how they relate hierarchically. And AI agents are systems built on top of generative models. An AI agent is a system that uses AI to achieve goals and perform tasks on behalf of users. Rather than just answering a single prompt, an agent works through multiple steps on its own, deciding what actions to take to get to that goal.

[00:04:32] At the center of the system sits the orchestrator. This is the component that loops passing information back and forth until the LLM returns a final answer. Above it, we have the user who sends a request into the orchestrator and receives a response back once the process is complete. The orchestrator passes that request along to the LLM, which decides whether it can answer directly or whether it needs to take an action

[00:05:07] outside itself first. If it needs an action, the LLM returns a tool call to the orchestrator instead of a final answer. When that happens, the orchestrator forwards the call to tools, which execute the action and send the output back. The orchestrator then feeds that tool outputs along with the original request back to the LLM. And the loop continues until the LLM has enough information to respond directly

[00:05:43] to the user. This loop is what lets an agent handle multi-step tasks on its own instead of stopping after a single response. GCP offers a range of services related to agents, and we will come back to this topic later to look at in detail.

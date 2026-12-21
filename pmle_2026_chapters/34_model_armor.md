# 34. Model Armor

**Time Range:** 2:22:26 – 2:25:24  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=8546s

---

[02:22:26] Model Armor protects AI applications by proactively screening the prompts going into an LLM and the responses coming back out. It filters both inputs and outputs, blocking malicious contents on the way in and protecting sensitive data on the way out. That two-way screening matters because a model can leak sensitive information in a response even when the prompt looked completely harmless. You configure it using templates which hold your filters and the thresholds for specific

[02:23:03] security confidence levels. [sighs] A threshold set too high lets borderline content through, and one set too low starts blocking legitimate prompts. So this is the setting you tune per application. It can also integrate directly with sensitive data protection, which lets you transform, tokenize, and redact data as part of the screening. That gives you the identification techniques applied inline to prompts and responses.

[02:23:38] Anything that gets blocked is logged to cloud logging, both prompts and responses, so you can monitor what is being caught and analyze patterns over time. And it deploys across GCP and other cloud providers, so you can enforce one consistent security policy even when your models are not all running in the same place. So it starts with the user who sends a prompt into the application. Before that prompt reaches anything, it passes through model armor, which screens it and forwards it on if it

[02:24:15] clears the filters. The prompt then arrives at the application, your chatbot agent, or whatever is wrapping the model, and from there it goes straight to the LLM. The response comes back the other way, and this is where the second model armor checkpoint sits. The output is screened before it reaches the application, which then passes it back to the user. The reason there are checkpoints in both directions is that the two carry different risks. On the way in, you are watching for

[02:24:52] prompt injection and malicious content. On the way back, you are watching for the model revealing something it should not, like PII pulled its context. That outbound checkpoint is also where you can attach sensitive data protection if you want deidentification applied to what passes through, which is a good option when responses are likely to carry sensitive data like personally identifiable information.

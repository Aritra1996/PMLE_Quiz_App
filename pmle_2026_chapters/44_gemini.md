# 44. Gemini

**Time Range:** 2:52:40 – 2:59:05  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=10360s

---

[02:52:41] Okay, so moving on to Gemini. Gemini is Google's flagship foundation model family. It is the most widely used by consumers and by businesses and the most widely integrated into Google's own products. You can see how central it is just from the naming. Gemini Enterprise Asian platform, the most important AI service on GCP, carries Gemini right in its name, which tells you how much of Google's AI strategy is built around this model family.

[02:53:16] On the capability side, Gemini has reasoning capabilities, while the other Google foundation models do not. Reasoning means the model works through a problem in intermediate steps before it commits to an answer instead of producing the response in a single pass. It is also natively multimodal. It doesn't just handle text. It can process text, images, audio, and video. In terms of where you can access it, Gemini is available through the Gemini web app, Asian platform, and the Gemini

[02:53:53] API directly. It is also deployed through Gemini for Workspace, which brings it into Google's productivity tools and Gemini for GCP, where it functions as an assistant inside the Cloud Console. One more thing to keep in mind is that Gemini is a proprietary model family. You cannot download the weights and run it on your own infrastructure, so every use of Gemini goes through Google's managed endpoints. If a scenario requires a model that runs fully self-hosted, Gemini is not the

[02:54:30] answer. Let's picture how this model works, starting with the large context window. It keeps growing with every model release, and that basically just means Gemini can take in a lot of data and large file sizes relative to the other foundation models. Then you have the formats themselves. You can feed it video, text, and images as inputs in whatever combination you need, and they don't have to be converted into text first. So you're working with a wide range of

[02:55:07] formats and a lot of room to fit them in. Gemini processes all of those formats together and reasons over them in the same pass. So it can compare what it sees in an image against what a document says about it. And what comes back out can be in those same formats. Video, text, and images work on both sides. And that's what we mean when we call Gemini multimodal. Now that we know what Gemini

[02:55:42] let's look at the two model tiers you will be choosing between, Gemini Flash and Gemini Pro. Starting with Flash, it delivers frontier-class performance comparable to larger models, but at high speed and at a fraction of the cost. The way it gets there is by being a smaller, lighter model, which means less computation for every request and therefore lower latency and a lower price. So Flash is what you consider when speed and cost are what you care most about

[02:56:17] and the task doesn't demand the strongest reasoning available. Moving to Pro, this tier brings advanced intelligence, complex problem-solving skills, and strong agentic capabilities. So Pro is the tier you consider when the task itself is demanding enough that you want the most capable model available. And now let's take a look at the Gemini Live API. This API enables low-latency, real-time interactions using voice, video, and text inputs,

[02:56:54] which is what makes a natural conversational experience possible. Latency is the whole point here. In a normal request and response call, you send a full prompt and wait for a full answer, but a conversation falls apart if there is a pause of several seconds before the model replies. It supports multimodal interactions by processing what users say, type, and show. So a user can be talking while pointing a camera at something and the model works with both streams at the same

[02:57:30] time. It can generate both audio and text responses in the same session. You don't have to pick one output format up front and stick with it. It also natural speech generation and supports multilingual conversations. So, the audio it produces sounds like speech rather than a synthesized readout. And it integrates with tools like function calling and Google Search, which means the model can look something up or trigger an action in the middle of a live conversation

[02:58:07] instead of ending the turn first. Now, there is an important distinction on how language is handled. Native audio Gemini models switch languages naturally during the conversation. So, if the user starts speaking Spanish mid session, the model follows them without being told. And if you need one of these models to stay in a single language, you do that through the system instructions. On the other hand, non-native audio Gemini models don't switch on their own.

[02:58:43] They rely on the speech config dot language code parameter to set the spoken language, such as PTBR for Brazilian Portuguese or JAJP for Japanese. That parameter is fixed for the session, so the model stays in that language regardless of what the user speaks.

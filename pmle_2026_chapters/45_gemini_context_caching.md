# 45. Gemini Context Caching

**Time Range:** 2:59:05 – 3:02:17  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=10745s

---

[02:59:05] Now, let's take a look at how Gemini handles context caching. Without caching, this is what happens. You send Gemini a prompt that contains a large block of reference material, maybe a long document or a detailed system instruction, and the model processes every token of it. Then you send a second request with that same block and it processes all of it again. The third request, same thing. Every request pays full price for content that hasn't changed.

[02:59:40] And with caching, this is what happens. The first request still pays the full cost, because the model has to read that contents once. But the second and third requests drop sharply, because the repeated portion is already stored and doesn't have to be processed from scratch each time. What you're paying for on those later requests is mostly just the new part of your prompt. That's the core benefit. Context caching reduces cost and latency for prompts with repeated content.

[03:00:17] Latency improves for the same reason cost does, since there are fewer tokens to process before the model can start generating a response. There are two ways this happens, and the first is implicit caching. Implicit caching is enabled by default and requires no setup. Gemini detects repeated content across your requests and handles the caching for you. You get the savings automatically, but you don't decide what gets cached or how long it stays. The second is explicit caching, which is

[03:00:54] what you use when you want that control. Explicit caching lets you manually define exactly what content to cache, giving you more control over cache lifetime and cost than implicit caching offers. You create the cache, point your requests at it, and you know precisely what's being reused. By default, an explicit cache defaults to a 60-minute expiration, unless you set a custom time to live or TTL. After that hour, the cached content is

[03:01:31] dropped, and the next request that needs it pays the full processing cost again. A custom TTL keeps the cache alive as long as needed. This is useful when the same reference material gets reused over hours or days, like a product manual or a policy documents that many users query against. Set the TTL too short and you keep repaying to reload the same contents. Set it far longer than you actually need it and you're paying storage on a cache

[03:02:06] nobody is hitting. So the TTL should roughly match how long that material stays relevant to your workload.

# 57. Endpoint Deployment Patterns

**Time Range:** 3:33:41 – 3:38:22  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=12821s

---

[03:33:41] Now let's look at the deployment patterns you can use with Asian platform endpoints. The first one is deploying models to the same endpoint. This means more than one model lives behind a single serving address and incoming traffic gets divided between them. So a request comes in from a client application and hits one endpoint. From the application's point of view, nothing changes. There is one URL to call and one place to send prediction requests.

[03:34:17] Behind that endpoint, traffic splitting decides where each request actually goes. You assign a percentage to each deployed model and Asian platform routes requests according to those percentages. In this case, 75% of the traffic goes to model version one, which is the version that has been running reliably in production. The remaining 25% goes to model version two, marked here as the canary. A canary is a new version that receives a small share of real traffic, so you

[03:34:54] can observe how it behaves before committing to it. This gives you a few things. The first is gradual rollout since you control the percentages and can move them over time. You might start a new version at 5%, raise it to 25 like we have here, then 50, and eventually take it to 100% once you trust it. The second is risk mitigation. If the new version starts returning bad predictions or its latency spikes,

[03:35:31] only a quarter of your users are affected, and you can shift traffic back to the stable version without redeploying anything. And the third is AB testing because both versions are serving real production requests at the same time, you can compare their accuracy, latency, and business metrics on the same live traffic instead of relying on offline evaluation alone. The reason all of this works without touching your application is that the split happens inside the endpoint

[03:36:07] itself. Changing the percentages is a configuration change on the endpoints, not a code change or a redeployment. [sighs and gasps] The second pattern is deploying models to multiple endpoints. Here, each deployment gets a separate serving address and each one runs on its own infrastructure. So, for example, here we have an endpoint configured as low performance, serving model version one. This deployment is sized for lighter demand

[03:36:43] with a smaller machine type and a low replica count. And we also have a high performance endpoint serving model version one as well. Same model artifact but backed by stronger machines, possibly accelerators, and a higher replica count to absorb heavy traffic. So one benefit of this pattern is that you can assign different resources to each environment. One deployment can be sized for development or a low traffic internal tool,

[03:37:19] while another is sized for your customer facing production application. It also lets you isolate demanding workloads. If one application starts sending a burst of requests, it consumes only its own endpoint's capacity. So the other application's latency is unaffected. And it helps you avoid over provisioning for low demand apps. If everything shared one endpoint, that endpoint would have to be sized for your heaviest consumer. And you would be paying for that

[03:37:55] capacity even during the periods where only the light workloads are sending requests. So the thing to keep in mind is that a model deployed to two endpoints is running as two independent sets of nodes. You get isolation and independent scaling and in exchange you are paying for both deployments separately.

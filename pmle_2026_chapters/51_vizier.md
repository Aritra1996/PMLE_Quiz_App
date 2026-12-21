# 51. Vizier

**Time Range:** 3:13:14 – 3:15:51  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=11594s

---

[03:13:14] Asian platform BCR automates hyperparameter tuning and complex optimization tasks. Instead of you manually guessing learning rates or batch sizes and re-running training over and over, BCR searches that space for you. It suggests trial values based on the defined goals and parameters without running the trials itself. So BCR is a suggestion service. You tell it what you're optimizing for and what ranges each parameter can take. It hands back a set of values to try

[03:13:52] and you're the one who runs them and reports back the results. It also performs optimization tasks for ML and non-ML workloads across multi-cloud environments. Because Vizier never executes the workload, it can optimize things beyond model training. As long as you can report a metric back, Vizier can work with it, even if that workload runs outside GCP. So it starts with you. You define the goal and the parameters, meaning the

[03:14:29] traffic you want to maximize or minimize, and the search space each parameter is allowed to move within. That goes to Asian platform Vizier, which suggests trial values, meaning one specific combination of parameters for you to test. Then you run the workload with those values and measure the outcome. The result goes back to Vizier, which evaluates results and uses them to inform the next suggestion. Every trial gives it more information to

[03:15:05] work with, so each round of values is a better guess than the one before. The loop keeps running until you reach the trial limit you set or you stop it yourself. Now, if you would rather not run those trials yourself, Vizier powers hyperparameter tuning jobs. These pair Vizier with serverless training, so each trial runs as a serverless training job, and the values adjust based on each trial's results.

[03:15:41] Same optimization engine underneath, except the execution and the feedback loop are handled for you.

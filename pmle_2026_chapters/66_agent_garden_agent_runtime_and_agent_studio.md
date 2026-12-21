# 66. Agent Garden, Agent Runtime, and Agent Studio

**Time Range:** 4:16:06 – 4:20:41  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=15366s

---

[04:16:06] Okay, so we are now moving from the models section of Asian platform into the Asian section, starting with Asian Garden. So Asian Garden is a library within Asian platform that provides pre-built Asian templates. Each template is a working sample built around a common Asian pattern with the logic already configured. It also allows deep customization by offering direct access to source code repositories. The samples run as they are, but you can

[04:16:43] also pull down the code behind them and change the ancient itself, its logic, its tools, its prompts, and how it orchestrates them. And once you have an Asian, there are three deployment targets to choose from, Asian runtime, Asian cloud, and Gemini Enterprise applications. Asian runtime is where you deploy for development and testing. It's the quickest path, so it fits prototyping and rapid iteration while you are still figuring out

[04:17:18] whether the Asian behaves the way you want. Asian cloud is where you deploy the production workloads once the agent needs to run reliably at scale rather than just answer a few test prompts. And Gemini Enterprise Applications is where you deploy for organizational access and governance. Registering the agent there is what makes it discoverable across the organization and puts it under enterprise policy controls. So take template A. This is a sample that already does what

[04:17:54] you need, so you don't touch the code at all. You go straight to the deploy step where you pick one of the three destinations, agent runtime, agent cloud, or a Gemini Enterprise Application. Now take template B. This one is close to what you need, but not exact. So before deploying, you go into the source code and change it. You might swap the model, add a tool, or rewrite how the agent handles a particular type of request.

[04:18:31] After that, you deploy choosing from the same three destinations. So customization and deployments are independent choices. The template, with or without your changes, decides what the agent does, and the target decides where it runs and who can reach it. Agent Studio serves as a low-code visual designer within Agent platform for creating and testing agents. It lives in the console, so you assemble the agent through the interface,

[04:19:08] giving it instructions and attaching tools rather than building it in code. It allows you to design, test, and manage prompts for Gemini models and selected partner and open models. It also enables iterative prompt design, configuration comparison, and real-time response testing. You change a system instruction, change a temperature setting, or switch to a different model, and you see the effect immediately. The comparison view is what makes this

[04:19:44] useful because you can put two configurations side by side and judge them against the same inputs. Beyond individual prompts, it maps agent workflows visually before deploying or transitioning to code. You layout the main agents and its salvations on a canvas and see the control logic as a diagram. And when you've taken it as far as you want in the visual designer, you can pull out the underlying code and keep developing it in the agent

[04:20:19] development kits. And finally, you can deploy prompts as Cloud Run web applications for user testing and collaboration. The app runs as a standalone web page, so people can try the prompt directly without needing access to your project.

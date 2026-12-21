# 59. Custom Inference Routines

**Time Range:** 3:42:22 – 3:45:01  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=13342s

---

[03:42:22] Okay, so Asian platform custom inference routines allow custom containers to run preprocessing and post processing code together with a trained model at serving time. So instead of the endpoint receiving a request and handling it straight to the model. Your own code runs first, and it runs again on the way out. Preprocessing is everything that happens before the model sees the inputs. You might transform the inputs into the format the model expects

[03:42:59] or fetch additional data from external services, for example, looking up a feature that the client application doesn't have. Postprocessing is the other side of it where you format the results into whatever shape the caller needs or apply business logic like suppressing a prediction that falls below a confidence threshold. [sighs] To do this, you need to implement a predictor interface, which is a Python class that defines the logic executed for each prediction request.

[03:43:36] You fill in the methods for loading the model, for preprocessing, for the prediction itself, and for postprocessing, and Asian platform calls them in that order every time a request arrives. And one naming note here, this feature was formerly called custom prediction routines in case you come across that term. [sighs] So you start by building a custom Docker container that holds the model artifacts along with your custom inference routine including the preprocessing and postprocessing logic you wrote.

[03:44:14] Then you push that container image to artifact registry, which is where your images are stored. From there, you upload the model to Asian platform model registry pointing it at the image you just pushed. And finally, you deploy it to an endpoint which pulls the image, runs your container, and serves predictions through your predictor class. So custom inference routines are best suited for models that need lightweight Python preprocessing or postprocessing without managing containers or servers.

[03:44:53] When performance is the priority instead, you will reach for NVIDIA Triton Inference Server.

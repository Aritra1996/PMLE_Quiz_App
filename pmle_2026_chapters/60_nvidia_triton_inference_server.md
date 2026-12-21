# 60. NVIDIA Triton Inference Server

**Time Range:** 3:45:01 – 3:48:39  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=13501s

---

[03:45:01] So now let's explore Asian platform NVIDIA Triton Inference Server. So Triton is an open source model serving platform built by NVIDIA. What it does is standardize model deployments so that models trained in different machine learning frameworks and running on different hardware targets like GPUs or CPUs are all served through one common server. The point of that standardization is to maximize prediction performance without having to build a separate serving stack or every framework you

[03:45:38] use. On the GCP side, Asian platform offers a Triton container for serving models trained in frameworks such as PyTorch, TensorFlow, and ONNX. This is the NVIDIA image packaged so that it already meets Asian platform's requirements for a custom serving container, which means Triton detects that it's running on Asian platform and speaks the inference protocol that platform expects for prediction requests.

[03:46:13] Triton also supports custom logic in the serving layer, both preprocessing before the model runs and postprocessing after it returns. That's the same capability we saw with custom inference routines, but here it lives inside Triton itself, running as its own step in the serving pipeline rather than as a Python class you hand to a managed model server. And configuration is handled through a config.pbtxt file. Each model gets one and it tells Triton

[03:46:49] how that model should be loaded and served. So on the left you have your trained models, PyTorch, TensorFlow, and ONNX. PyTorch models can also be exported to ONNX first, which is a portable format that lets the same model run across different platforms and runtimes. Whichever framework the model comes from, it gets served by the Triton server. And that's what handles the incoming request. So a prediction request arrives and hits

[03:47:25] preprocessing first, where your logic reshapes or transforms the input into what the model expects. From there it goes to model inference where Triton hands the input to the right backend for that model and runs the prediction. Then the result passes through post processing where it gets turned into whatever the caller needs. For example, converting raw class scores into labels. Sitting underneath all of that is the configuration file, which is what tells Triton how to load

[03:48:02] and run the model. So the takeaway here is that Triton is best suited for cases needing high performance serving across multiple frameworks or GPU optimized inference at scale. If you just need lightweight Python logic around a single model, custom inference routines are the simpler path. But when you're consolidating several frameworks behind one server or maximizing GPU performance, Triton is the one you reach for.

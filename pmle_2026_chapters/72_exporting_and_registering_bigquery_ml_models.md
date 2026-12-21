# 72. Exporting and Registering BigQuery ML Models

**Time Range:** 4:51:38 – 4:54:23  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=17498s

---

[04:51:38] Let's start with exporting. BigQuery ML allows you to export models that you have trained making them portable for use in other environments or serving platforms. You use the export model statement followed by the model name you want to export and specify a cloud storage location where the exported model should be saved. The format of the exported model depends on the type of model you are working with. For tree-based models like boosted tree classifiers, boosted tree regressors and random forest regressors,

[04:52:14] BigQuery exports them in XGBoost formats with a .bst file extension. This format is widely supported and can be used with XGBoost libraries in various programming environments. For all other models, including DNN classifiers, DNN regressors, K-Means, linear regressors, logistic regression, PCA, and AutoML models, BigQuery exports them in TensorFlow SavedModel format. This creates a complete SavedModel directory structure that includes the model architecture, weights, and

[04:52:50] metadata needed for serving. So what actually happens even if you didn't actually specify a deep learning model is that when your model is exported, it becomes a TensorFlow SavedModel. The exported models retain their functionality and can be used for predictions outside of BigQuery. This is particularly useful when you want to deploy models to edge devices, integrate them into web applications, or use them in batch processing pipelines that run outside of the BigQuery environment.

[04:53:26] This way you can preserve the model's learned parameters and structure, so you get consistent predictions whether you're using the model within BigQuery or in its exported form. And exporting isn't the only way to work with a BigQuery ML model outside of BigQuery. You can also register a model, new or existing, directly to AI Platform Model Registry. And you can do that from the console, with SQL, with the BQ command line tool, or through the API. The key point here is that no export is

[04:54:03] required. You don't have to write the model out to Cloud Storage first. Once it's registered, you get versioning and a single place to track your models alongside the ones you trained in Asian platform. And you can deploy it to an endpoint for online predictions.

# 37. Cloud Build and Artifact Registry

**Time Range:** 2:27:41 – 2:30:04  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=8861s

---

[02:27:41] Cloud Build is a fully managed serverless CICD platform. CICD stands for continuous integration, continuous delivery. This means you can automate the entire lifecycle of your applications from building and testing to deploying without having to worry about managing any underlying infrastructure. With Cloud Build, you can set up automated pipelines that trigger builds, run tests, and deploy your code whenever changes are pushed to your version control system. It integrates seamlessly with popular

[02:28:17] platforms like GitHub, Bitbucket, and Cloud Source Repositories, which was GCP's managed Git service, but is being deprecated. If you need to perform custom tasks during your build process, Cloud Build allows you to define custom build steps using containerized tools, giving you the flexibility to adapt to your specific development workflow. Ultimately, Cloud Build brings automation, scalability, and reliability to your software development cycles.

[02:28:54] It eliminates manual steps, reduces errors, and accelerates your time to market. Artifact Registry provides a central location for storing packages and Docker container images. Instead of scattering your build outputs across different systems, everything lands in one managed repository. It also integrates with Cloud Build and other CICD tools, which means a build can push its output straight into the registry as part of

[02:29:29] the pipeline, and your agent platform training job can pull that image later. For security, it works inside a VPC Service Controls perimeter, so your artifacts can only be pulled from within the boundary you define. And it's the standard container registry in GCP now, expanding on what Container Registry offered, with support for more package formats and finer-grained access control per repository.

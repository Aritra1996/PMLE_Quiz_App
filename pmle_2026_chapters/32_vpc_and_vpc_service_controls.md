# 32. VPC and VPC Service Controls

**Time Range:** 2:17:36 – 2:19:50  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=8256s

---

[02:17:36] Now for Cloud VPC. Fundamentally, a VPC is a virtualized version of a traditional physical network. On the left side, we see the characteristics of a physical network. It relies on tangible hardware like routers, switches, servers, and cables to enable communication and data transfer between devices. In contrast, a virtual network on the right abstracts these physical components into software defined elements. This means we are dealing with virtual firewalls, network policies, and

[02:18:13] segmentation, all managed through software. At the bottom, we define a cloud VPC as a logically isolated virtual network within GCP. Think of it as having your own private network carved out within GCP's vast infrastructure. It functions much like a physical network, but everything is virtualized, offering greater flexibility and control. Now let's look at how VPC service controls provide isolation at the

[02:18:49] service layer. With VPC service controls, we can a security perimeter around each project. This perimeter acts as a protective boundary to prevent data exfiltration and to ensure that resources in one project cannot access resources in another project. For example, in project A, we have a set of services within VPC network A, like Data Flow and Cloud Run. In project B, we have other services in VPC network B, such as Compute Engine

[02:19:25] and Managed Spark. By setting up the service control perimeters around each, resources inside project A are restricted from accessing resources in project B and vice versa. This way, each project operates securely within its own boundaries with no cross-project data leakage.

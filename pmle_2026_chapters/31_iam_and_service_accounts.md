# 31. IAM and Service Accounts

**Time Range:** 2:15:53 – 2:17:36  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=8153s

---

[02:15:53] Simply puts, identity and access management or IAM lets you manage who, meaning a person or a service account, has what access, meaning roles or permissions, to which resources in GCP. And in order to understand the importance of Cloud IAM, we need to understand what a principal is. A principal basically refers to any identity or member than can be granted access to GCP resources. In other words, principals are what IAM policies are applied to.

[02:16:31] There are two types of identities that you will hear people talk about in regards to GCP and Cloud in general, user accounts and service accounts. A user account is pretty self-explanatory. It's an account that is associated with a human being. It provides the identity and credentials necessary for a person to authenticate and access cloud services and resources. Users authenticate via username and password. In the context of cloud computing, a service account is a special kind of

[02:17:07] account intended for use by applications and virtual machines rather than individual users. It allows services to authenticate with each other and access resources securely. It's used to enable automated or scheduled tasks often times. And service accounts authenticate via keys and tokens instead of usernames and passwords.

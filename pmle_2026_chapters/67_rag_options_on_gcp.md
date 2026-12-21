# 67. RAG Options on GCP

**Time Range:** 4:20:41 – 4:22:25  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=15641s

---

[04:20:41] Okay, so now let's compare the three main RAG options available on GCP. RAG or Retrieval Augmented Generation means retrieving relevant data and feeding it into a model context so it can generate more accurate grounded responses. Picture an application you are building on GCP that needs RAG. It can take one of three paths depending on which option you plug in underneath it. Agent search, RAG engine, and vector search

[04:21:17] arranged here by complexity and control. On one end, agent search sits at lower complexity and lower control since it's the most managed option, handling parsing, indexing, and retrieval for you out of the box. On the other end, vector search sits at higher complexity and higher control since it hands you the raw building block and expects you to assemble the rest around it. Rag engine sits in between and it can

[04:21:52] rely on either of the other two to handle retrieval. It can use agent search as its retrieval source, meaning it hands off searching to agent search directly, or it can use vector search as its vector database, meaning it manages the search itself on top of vector search's storage. And agent search itself also falls back on vector search as its own vector database.

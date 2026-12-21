# 40. Natural Language API and Document AI

**Time Range:** 2:40:05 – 2:46:04  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=9605s

---

[02:40:06] So now we are going to discuss pre-trained APIs in GCP. Pre-trained APIs are designed to help you solve common ML tasks without building or training your own models. They are ready to use right away through a simple API call. These are great for general purpose use cases like extracting text, analyzing images, converting audio to text, or translating between languages. Let's go over each one.

[02:40:41] The Cloud Natural Language API is one of Google Cloud's pre-trained APIs, and it is designed to help you analyze text without needing to build or train a model yourself. It works well for general use cases, especially when you're dealing with unstructured text and don't require domain-specific customization. This API gives you access to several useful features out of the box. The main ones are sentiment analysis, entity extraction, and syntax parsing. Here's the sentence we are analyzing.

[02:41:19] John loves his new iPhone. Sean loves his new iPhone that he bought in New York last week. We use that sentence to show how the API breaks things down. On the left, we start with sentiment analysis. The model looks at the entire sentence and assigns a sentiment score. In this case, it returns a score of + 0.85 which indicates a strongly positive tone. The word loves is probably having a big impact here. Sentiment analysis is a major use case

[02:41:55] of the natural language API. In the middle, we have entity extraction. This is where the API identifies specific things mentioned in the text. People, places, products, and so on. Here it recognizes John as a person, iPhone as a consumer good, New York as a location, and last week as a date. Each of these entities comes with metadata like type and salience, and the API can also return links to external resources like Wikipedia when

[02:42:31] relevant. And then on the right, we have syntax parsing. This tells us how the sentence is structured grammatically. The API returns each token in the sentence along with its part of speech like noun, verb, adjective, and its syntactic role like subject or object. In this case, John is labeled as a proper noun and marked as the subject of the sentence. Loves is labeled as a verb and identified as the root of the sentence.

[02:43:08] We don't have room to include the result for the entire sentence, but it will continue. You get the idea. This information is useful when you want to extract relationships or understand how ideas are connected within a sentence. So all together, Cloud Natural Language API gives you a fast way to break down and analyze raw text. It's especially helpful for things like summarizing contents, entities, or building basic understanding into text heavy workflows.

[02:43:43] Another pre-trained API in this group is Document AI. It extracts, classifies, and processes information from documents automatically using machine learning. Let's walk through four capabilities. First, document classification. Document AI automatically categorizes documents by type, whether it's an invoice, contract, claim form, or tax documents. Instead of someone manually sorting and organizing, the system does it. Second, entity extraction.

[02:44:20] This pulls key information from unstructured documents. If you have an invoice, it extracts the invoice number, date, vendor name, line items, and total amount. If you have a contract, it can pull out parties, dates, key clauses, and obligations. Third, document processing. This is document AI applied at scale, handling invoices, contracts, forms, and claims in high volume. Rather than processing one document at a time, you point it at batches and it works

[02:44:57] through them. And fourth, the custom extractor. The pre-built processors are trained on common document types, so they work well when your documents looks like everyone else's. When they don't, when you're dealing with a form that's specific to your company or your industry, you create a custom extraction solution instead. You give it labeled examples of your own documents and it learns which fields to pull from that unique layout. And Document AI also integrates directly

[02:45:34] with BigQuery, which uses remote connections to execute Document AI custom extractors natively using SQL commands. The remote connection is what makes this work. It gives BigQuery a path to call out to your Document AI processor, so you can run extraction over documents from inside a query instead of building a separate pipeline to move files back and forth.

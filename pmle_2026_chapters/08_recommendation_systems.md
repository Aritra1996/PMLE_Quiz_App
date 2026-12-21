# 8. Recommendation Systems

**Time Range:** 35:48 – 42:41  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=2148s

---

[00:35:48] Collaborative filtering is a common approach in recommendation systems that could show up as an answer choice on the exam. Collaborative filtering is a technique that recommends items by identifying patterns across similar users or similar items based on past behavior. It relies entirely on user interaction data such as purchases, views, or ratings rather than the content or attributes of the items themselves. There are multiple ways to apply it

[00:36:24] including item-based and user-based similarity approaches and these methods can be implemented using traditional techniques or with deep neural networks. Let's say we have a customer, call him customer A, who has read three books And we want to figure out what other books to recommend this user. Well, using collaborative filtering, we can find another customer, customer B, who similarly read the same three books.

[00:37:00] And let's say that customer B also read a fourth book that customer A has not read. Well, what we can do is we can recommend that fourth book to customer A. Because customer A and customer B have demonstrated similar reading patterns, the recommender implies that customer A might also be interested in the fourth book that customer B already read. This is just one simple example of collaborative filtering. It can be done many ways, but you get the idea.

[00:37:38] Content-based filtering is another recommendation strategy that's worth knowing for the exam. This approach recommends items with similar attributes to what a user has liked before. It analyzes the intrinsic features of the items themselves, things like genre, style, or author, not what other users have done. And because it doesn't depend on user behavior, it works well even for new items with no interaction history.

[00:38:13] This helps address what's called the cold start problem with recommenders. We again have a customer who's read three books. This time, the system looks at the characteristics of those books. Maybe they're all in the same genre or have the same tone. It then finds a fourth book that shares similar features, regardless of who else has read it. So the system recommends that new book based on content similarity, not collaborative behavior.

[00:38:51] Now let's examine knowledge based recommenders which represent an important approach within recommendation systems. This systems use explicit domain knowledge such as rules or item attributes to make recommendations rather than relying on user behavior patterns or intrinsic item similarities. While they are indeed models, they would not be considered machine learning because they aren't trained and learned from data. They are more rules based. Knowledge based recommenders are

[00:39:28] particularly effective when you're just starting out and lack sufficient historical data that would be required for collaborative filtering or other ML based approaches. This makes them a practical first step in many recommendation scenarios. At first glance, they might appear similar to content based filtering since both consider items attributes, but there is a fundamental difference. Content based filtering matches item features to user preferences through

[00:40:03] similarity calculations while knowledge based systems apply explicit rules and constraints to determine recommendations rather than computing similarity scores. On the right, we have a table of prioritized personalization rules. The high priority rule states that if the user's purpose is classroom, then book reading levels must fall within appropriate grade ranges. This ensures educational suitability.

[00:40:40] Our first medium priority rule manages page limits specifying that if a page limit is provided, the recommended books page count should not exceed that limit by more than 10%. The second medium priority rule handles thematic content requiring that if the user wants coming of age books, the system will find titles containing themes like identity or growing up. Finally, the low priority rule addresses

[00:41:16] diversity directing that if diverse authors are requested, the system selects books written by authors from varied backgrounds. When we examine the flow below, we start with user requirements. In this case, a teacher needs materials for a classroom with a 300 page limit and a coming of age theme. We then apply the rules where each criterion is systematically checked. Reading level appropriateness, page count constraints,

[00:41:53] thematic contents, and author diversity. Finally, this produces our recommendation on the right, The House of Mango Street by Sandra Cisneros, which satisfies all the specified criteria with its appropriate reading level, manageable length, relevant themes, and diverse authorship. This structured rule-based approach is particularly valuable for specialized domains where expert knowledge can be explicitly codified.

[00:42:28] And it's also good when you're just starting out with a recommender and you don't have historical data to do collaborative filtering or an ML model on.

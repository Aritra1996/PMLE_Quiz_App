# 41. Vision, Video Intelligence, and Translation APIs

**Time Range:** 2:46:04 – 2:49:05  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=9964s

---

[02:46:04] Okay, so this slide introduces the Cloud Vision and Video Intelligence APIs, both of which offer similar capabilities, but they are built for different types of inputs. Vision API works with images, while Video Intelligence API is designed for analyzing videos frame by frame. In the top left, we have location detection, which is only available through the Vision API. This feature can identify famous landmarks in an image like Saint Basil's Cathedral here.

[02:46:39] It returns not just the name, but also geographic coordinates and even a matching map reference. To the right, we see image or video labeling. This is where the API identifies general concepts or objects present in an image, things like people, streets, or mode of transport. It's broad and high-level, and it's often used for categorizing content or adding metadata. In the bottom left, we have object localization, sometimes just called object detection.

[02:47:15] This is more detailed than labeling. It doesn't just say what's in the image. It also tells you where each object is by drawing bounding boxes around them. This is helpful when you need count or track specific instances. And finally, text detection. You can perform OCR recognizing both printed and handwritten text. You can see that it extracts and outlines the text on the sign here. This is useful for scanning documents,

[02:47:50] reading signage, or structuring visual data that contains written language. So overall, both APIs offer powerful pre-trained capabilities. You just pick the one that matches your media type. The Cloud Translation API offers fast and scalable language services across applications. On the left, we have language translation, which supports over 100 languages. You just send text and it returns a translated version.

[02:48:26] No training or tuning required. In the center, the API can also detect the language of any input text automatically. That's helpful when the source language isn't known ahead of time. And on the right, it supports document translation with format retention. That means you can translate full documents like PDFs or Word files and preserve the original structure and formatting. Together, these features make it easy to integrate high-quality translation into websites, apps, and content workflows.

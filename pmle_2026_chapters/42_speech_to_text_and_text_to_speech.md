# 42. Speech-to-Text and Text-to-Speech

**Time Range:** 2:49:05 – 2:51:37  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=10145s

---

[02:49:06] Next up, we have the speech-to-text API and the text-to-speech API. Speech-to-text takes an audio file like a recording of someone speaking and returns a text transcription. This is useful for captions, voice commands, or call center logs. Text-to-speech does the reverse. It takes written text and synthesizes human-like audio. You can customize voice, pitch, and speed, making it great for things like virtual assistance or reading apps.

[02:49:44] Both APIs let you choose which model handles the request. And while there are a few options depending on your use case, Chirp is one of Google's model families available on either side. Now let's focus on speech to text and a few details worth knowing for the exam. It provides speaker leveling, identifying which parts of a conversation came from which speaker, like speaker one and speaker two. It supports real-time and batch transcription, so it works for live

[02:50:20] streaming use cases as well as pre-recorded files. For those batch cases, it uses synchronous recognition for audio below 60 seconds and asynchronous recognition for audio above 60 seconds. With synchronous recognition, you get the transcript back in the same response. With asynchronous recognition, the API starts a long-running operation and you check back for the result when it finishes. So an hour-long meeting has to go through the asynchronous path.

[02:50:56] And as a best practice, audio should be captured at 16,000 Hz or higher. And existing audio should not be resampled. The sample rate determines how much of the original sound was actually recorded. And 16,000 Hz or 16 kHz is where the frequencies that carry speech get captured cleanly. Resampling 8 kHz audio up to 16 kHz won't recover detail that was never recorded, so send it at its native rate instead.

[02:51:35] And another API that could show on the

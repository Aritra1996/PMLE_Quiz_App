# 12. Checkpointing

**Time Range:** 54:26 – 56:19  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=3266s

---

[00:54:26] Okay, so checkpointing is a training technique that saves snapshots of a model's intermediary weights and parameters at set intervals during training. If a training job hits an unexpected disruption, checkpointing lets you restore the job from its latest saved state instead of starting over. That matters because long training runs can take hours or days. Without checkpoints, any interruption means throwing away all that progress and beginning again from scratch.

[00:55:02] With checkpoints in place, you only lose the work done since the save. In this example, in the first run, training starts and hits a checkpoint halfway through, saving the model's current weights. Training continues and hits a second checkpoint, saving progress again. Then a failure occurs, interrupting the job. Because checkpoints were saved along the way, the second run doesn't start from zero. It picks up from the most recent

[00:55:37] checkpoint and resumes training from there, covering only the portion of work that was lost, rather than repeating the entire first run. This is why checkpoint frequency matters. Checkpoint too rarely, and you risk losing a large chunk of training time if something fails between saves. Checkpoint too often, and you add overhead from constantly writing model state to storage. The write interval balances how much progress you are willing to lose against

[00:56:13] how much that saving overhead costs you.

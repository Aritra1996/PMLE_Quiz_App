# 7. CNNs and RNNs

**Time Range:** 30:46 – 35:48  
**Video Link:** https://www.youtube.com/watch?v=W1o_MSfUwmA&t=1846s

---

[00:30:47] designed for data that has a grid-like structure, like with spatial data or image data, images being the most common example. [sighs] Important to note that they are not well suited for sequential data such as time series or natural language, where models like RNNs or transformers are typically used instead. You may have a question on the exam that gives you sequential or time series data and CNNs are one of the answer choices. Do not pick CNNs in that situation.

[00:31:24] Let's look at the diagram. On the far left is the input layer. This represents the raw image, here a grayscale picture of a koala. Each pixel in the image is passed into the model as numerical inputs. Next is the convolutional layer. This part applies small filters, also called kernels, that slide over the image to detect local patterns. These filters might learn to respond to simple features like edges or textures in specific regions.

[00:32:00] Each filter produces its own feature map and the stack of blue squares here represents those maps. The output of the convolutional layer is passed to the pooling layer. Pooling reduces the spatial dimensions of the feature maps, usually through max pooling, which selects the most activated value in a small window. This helps reduce computation while retaining the most important information. After pooling, we reach the flatten layer.

[00:32:35] The multi-dimensional feature maps are reshaped into a single vector. This transformation is necessary because the next layer, the dense layer, expects a one-dimensional input. Then is the fully connected or dense layer. Here, each neuron receives input from every element of the flattened vector. This layer integrates all the extracted features and learns how to combine them to make a final prediction. Finally, the output layer produces the

[00:33:11] results. In this case, it's a binary classification, whether the image contains a koala or not. That's how convolutional neural networks work. You don't need to memorize this architecture, but it helps you understand what they do. ResNet is a type of convolutional neural network that's widely used for complex, large-scale image classification tasks. It uses skip connections, which allow the training signal to flow more easily through the network,

[00:33:47] making it possible to train much deeper models without running into vanishing gradients. That's what enables ResNets to go significantly deeper than earlier models with more layers and larger layers. The diagram here shows a common version of this architecture, ResNet 50, which has become one of the most popular deep CNN backbones in practice. You can see the network starts with a few standard layers, then progresses through five stages of residual blocks,

[00:34:23] and ends with average pooling and a fully connected layer for classification. This structure has been widely adopted in both research and real-world applications. Recurrent neural networks or RNNs are used for tasks involving sequential or time-dependent data. This commonly includes things like time series forecasting or language modeling where earlier inputs provide important context for what comes next. In this diagram of an RNN model

[00:34:59] architecture, the input is a sequence of words. These words are processed step by step and the model passes information from one step to the next using what's called recurrence. That looping arrow shows how the model retains some memory of what it's already seen. This hidden state is updated as each new word comes in and helps inform the final output which in this case is the word jumped. Recurrence gives the model a memory of

[00:35:35] previous states that makes RNNs a good fit for problems where the sequence or order of elements influences the output.

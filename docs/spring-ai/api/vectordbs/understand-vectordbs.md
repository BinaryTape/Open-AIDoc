# 理解向量

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

向量具有维度和方向。
例如，下图展示了笛卡尔坐标系中表示为一个箭头的二维向量 `\vec{a}`。

向量 `\vec{a}` 的箭头端点位于点 `(a_1, a_2)`。
**x** 坐标值为 `a_1`，**y** 坐标值为 `a_2`。这些坐标也被称为向量的分量。

## 相似度 {#vectordbs-similarity}

可以使用几种数学公式来确定两个向量是否相似。
其中最直观、易于可视化和理解的是余弦相似度。
请看以下展示了三组图表的图像：

![vector similarity](/spring-ai/vector_similarity.png)

当向量 `\vec{A}` 与 `\vec{B}` 的指向彼此接近时（如第一张图所示），它们被认为是相似的。
当它们相互垂直时被视为无关，而当它们背向彼此时则被视为相反。

它们之间的夹角 `\theta` 是衡量其相似度的一个良好指标。
如何计算夹角 `\theta` 呢？

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

我们都熟悉[勾股定理 (Pythagorean Theorem)](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)。

如果 **a** 和 **b** 之间的夹角不是 90 度呢？

这就需要用到[余弦定理 (Law of cosines)](https://en.wikipedia.org/wiki/Law_of_cosines)。

::: info 余弦定理
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

下图以向量图的形式展示了这种方法：
![lawofcosines](/spring-ai/lawofcosines.png)

该向量的模长（大小）根据其分量定义如下：

::: info 模长
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

两个向量 `\vec{A}` 与 `\vec{B}` 之间的点积根据其分量定义如下：

::: info 点积
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

用向量模长和点积重写余弦定理，可得到以下公式：

::: info 向量形式的余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

将 `||\vec{C}||^2` 替换为 `||\vec{B} - \vec{A}||^2` 可得到：

::: info 仅以 `\vec{A}` 和 `\vec{B}` 表示的向量形式余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[将其展开](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db)后，我们便得到了[余弦相似度 (Cosine Similarity)](https://en.wikipedia.org/wiki/Cosine_similarity) 的计算公式。

::: info 余弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

尽管难以可视化，该公式同样适用于高于 2 维或 3 维的空间。不过，[在某种程度上它仍然可以被可视化](https://projector.tensorflow.org/)。
在 AI/机器学习应用中，向量具有数百甚至数千个维度是很常见的。

使用向量分量表示的高维相似度函数如下所示。
它利用[求和数学语法](https://en.wikipedia.org/wiki/Summation)将前面给出的模长与点积的二维定义扩展到了 **N** 维。

::: info 采用向量分量表示的余弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

这是向量存储简易实现中使用的核心公式，可在 `SimpleVectorStore` 实现中找到——仅适用于测试和演示目的。
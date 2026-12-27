# 理解向量

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

向量具有维度和方向。
例如，下图展示了笛卡尔坐标系中的二维向量 `\vec{a}`，表现为一个箭头。

向量 `\vec{a}` 的箭头端位于点 `(a_1, a_2)`。
**x** 坐标值为 `a_1`，**y** 坐标值为 `a_2`。
这些坐标也称为向量的分量。

## 相似度 {#vectordbs-similarity}

可以使用几种数学公式来确定两个向量是否相似。
其中最直观、最易于理解和可视化的方法之一是余弦相似度。
请看下面展示的三组示意图：

![vector similarity](/spring-ai/vector_similarity.png)

当向量 `\vec{A}` 和 `\vec{B}` 的指向非常接近时（如第一幅图所示），它们被认为是相似的。
当向量彼此垂直时，它们被视为不相关；当它们指向相反方向时，则被视为相反。

它们之间的夹角 `\theta` 是衡量其相似度的一个良好指标。
那么应该如何计算夹角 `\theta` 呢？

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

我们都对[勾股定理](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)非常熟悉。

如果 **a** 和 **b** 之间的夹角不是 90 度该怎么办？

这就需要引入[余弦定理](https://en.wikipedia.org/wiki/Law_of_cosines)了。

::: info 余弦定理
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

下图以向量图的形式展示了这种方法：
![lawofcosines](/spring-ai/lawofcosines.png)

该向量的模长通过其分量定义如下：

::: info 模长
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

两个向量 `\vec{A}` 和 `\vec{B}` 之间的点积通过其分量定义如下：

::: info 点积
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

利用向量模长和点积重新表述余弦定理，可得出如下结果：

::: info 向量形式的余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

将 `||\vec{C}||^2` 替换为 `||\vec{B} - \vec{A}||^2` 可得：

::: info 仅用 `\vec{A}` 和 `\vec{B}` 表示的向量形式余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[将其展开](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db)后，我们便得到了[余弦相似度](https://en.wikipedia.org/wiki/Cosine_similarity)的计算公式。

::: info 余弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

该公式同样适用于高于 2 维或 3 维的情况，尽管此时较难直观呈现。
不过，[它在某种程度上仍然可以被可视化](https://projector.tensorflow.org/)。
在 AI/ML 应用中，向量拥有数百甚至数千个维度是很常见的。

在更高维度下使用向量分量表示的相似度函数如下所示。
它使用[数学求和符号](https://en.wikipedia.org/wiki/Summation)，将前面给出的模长与点积的二维定义扩展到了 **N** 维。

::: info 使用向量分量表示的余弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

这是向量存储简易实现中使用的核心公式，可以在 `SimpleVectorStore` 实现中找到——仅适用于测试和演示目的。
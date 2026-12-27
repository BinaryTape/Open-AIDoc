# 理解向量

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

向量具有維度與方向。
例如，下圖在笛卡兒座標系中描繪了一個表示為箭頭的二維向量 `\vec{a}`。

向量 `\vec{a}` 的箭頭端位於點 `(a_1, a_2)`。
**x** 座標值為 `a_1`，**y** 座標值為 `a_2`。
這些座標也稱為向量的分量 (components)。

## 相似度 {#vectordbs-similarity}

有多種數學公式可用於判斷兩個向量是否相似。
其中最直觀、最容易視覺化且易於理解的便是餘弦相似度 (cosine similarity)。
請參考以下顯示三組圖形的圖片：

![vector similarity](/spring-ai/vector_similarity.png)

當向量 `\vec{A}` 和 `\vec{B}` 的指向彼此接近時（如第一張圖所示），它們被視為相似。
當它們互相垂直時被視為無關，而指向相反方向時則被視為相反。

它們之間的夾角 `\theta` 是衡量其相似度的好指標。
該如何計算角度 `\theta` 呢？

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

我們都對[畢氏定理](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)很熟悉。

但如果 **a** 與 **b** 之間的夾角不是 90 度時該怎麼辦？

這時就要用到[餘弦定理](https://en.wikipedia.org/wiki/Law_of_cosines)。

::: info 餘弦定理
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

下圖以向量圖展示了這種方法：
![lawofcosines](/spring-ai/lawofcosines.png)

此向量的長度（Magnitude）根據其分量定義如下：

::: info 向量長度 (Magnitude)
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

兩個向量 `\vec{A}` 與 `\vec{B}` 之間的點積（Dot Product）根據其分量定義如下：

::: info 點積 (Dot Product)
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

使用向量長度與點積改寫餘弦定理，可得到以下形式：

::: info 向量形式的餘弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

將 `||\vec{C}||^2` 替換為 `||\vec{B} - \vec{A}||^2`，可得到以下結果：

::: info 僅由 `\vec{A}` 與 `\vec{B}` 表示的向量形式餘弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[將此展開後](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db)，即可得到[餘弦相似度](https://en.wikipedia.org/wiki/Cosine_similarity)的公式。

::: info 餘弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

此公式同樣適用於高於 2 或 3 的維度，儘管在視覺上較難想像。
然而，[在某種程度上仍然可以進行視覺化呈現](https://projector.tensorflow.org/)。
在 AI/ML 應用中，向量具有數百甚至數千個維度是相當常見的。

使用向量分量表示的高維度相似度函式如下所示。
它利用[數學求和語法](https://en.wikipedia.org/wiki/Summation)將前述長度與點積的二維定義擴展到 **N** 維。

::: info 使用向量分量的餘弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

這是向量儲存 (vector store) 簡易實作中所使用的核心公式，可見於 `SimpleVectorStore` 實作中——該實作僅適用於測試與示範目的。
# ベクトルの理解

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

ベクトルには次元数と方向があります。
たとえば、次の画像はデカルト座標系（cartesian coordinate system）における2次元ベクトル `\vec{a}` を矢印として描いたものです。

ベクトル `\vec{a}` の終点（矢印の先端）は点 `(a_1, a_2)` にあります。
**x** 座標の値は `a_1`、**y** 座標の値は `a_2` です。
この座標は、ベクトルの成分（components）とも呼ばれます。

## 類似度 {#vectordbs-similarity}

2つのベクトルが類似しているかどうかを判定するために、いくつかの数式を使用できます。
視覚化して理解するのが最も直感的なものの1つが、コサイン類似度（cosine similarity）です。
3組のグラフを示した次の画像をご覧ください。

![vector similarity](/spring-ai/vector_similarity.png)

1つ目の図のように、ベクトル `\vec{A}` と `\vec{B}` が互いに近い方向を向いている場合、それらは類似していると見なされます。
互いに直交している場合は無関係と見なされ、反対方向を向いている場合は逆（正反対）と見なされます。

それらの間の角度 `\theta` は、類似度の優れた指標となります。
角度 `\theta` はどのように計算できるでしょうか？

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

[ピタゴラスの定理（三平方の定理）](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)は誰もがよく知っています。

では、**a** と **b** の間の角度が90度ではない場合はどうでしょうか？

そこで登場するのが[余弦定理](https://en.wikipedia.org/wiki/Law_of_cosines)です。

::: info 余弦定理
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

次の画像は、このアプローチをベクトル図として示したものです。
![lawofcosines](/spring-ai/lawofcosines.png)

このベクトルの大きさ（magnitude）は、その成分を用いて次のように定義されます。

::: info 大きさ
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

2つのベクトル `\vec{A}` と `\vec{B}` の内積（dot product）は、その成分を用いて次のように定義されます。

::: info 内積
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

ベクトルの大きさと内積を使って余弦定理を書き直すと、次のようになります。

::: info ベクトル形式の余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

`||\vec{C}||^2` を `||\vec{B} - \vec{A}||^2` に置き換えると、次のようになります。

::: info `\vec{A}` と `\vec{B}` のみを用いたベクトル形式の余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[これを展開する](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db)と、[コサイン類似度（Cosine Similarity）](https://en.wikipedia.org/wiki/Cosine_similarity)の公式が得られます。

::: info コサイン類似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

この公式は、視覚化することは困難ですが、2次元や3次元より高次元でも成り立ちます。
ただし、[ある程度視覚化することは可能](https://projector.tensorflow.org/)です。
AI/MLアプリケーションにおけるベクトルが、数百あるいは数千もの次元を持つことは珍しくありません。

ベクトルの成分を用いた高次元における類似度関数を以下に示します。
これは、[総和記号（Summation）](https://en.wikipedia.org/wiki/Summation)を使用することで、前述した2次元における大きさや内積の定義を **N** 次元に拡張したものです。

::: info ベクトルの成分を用いたコサイン類似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

これはベクトルストアのシンプルな実装で使用される重要な公式であり、テストおよびデモ目的専用の実装である `SimpleVectorStore` の中にも見ることができます。
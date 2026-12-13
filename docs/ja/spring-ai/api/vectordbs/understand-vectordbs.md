# ベクトルの理解

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

ベクトルには次元と向き（方向）があります。
たとえば、以下の画像はデカルト座標系における2次元ベクトル `\vec{a}` を矢印として表したものです。

ベクトル `\vec{a}` の先端は点 `(a_1, a_2)` にあります。
**x** 座標の値は `a_1`、**y** 座標の値は `a_2` です。これらの座標はベクトルの成分（components）とも呼ばれます。

## 類似度 {#vectordbs-similarity}

2つのベクトルが類似しているかどうかを判断するために、いくつかの数式を使用できます。
その中で最も直感的に視覚化・理解しやすいものの1つがコサイン類似度（cosine similarity）です。
3組のグラフを示した以下の画像を見てみましょう。

![vector similarity](/spring-ai/vector_similarity.png)

最初の図のように、ベクトル `\vec{A}` と `\vec{B}` の向きが近い場合、それらは類似していると見なされます。
ベクトル同士が垂直を向いている場合は無関係と見なされ、互いに反対方向を向いている場合は逆であると見なされます。

2つのベクトル間の角度 `\theta` は、それらの類似度を測る良い指標になります。
では、角度 `\theta` はどのように計算できるでしょうか？

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

私たちにはおなじみの[ピタゴラスの定理（三平方の定理）](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)があります。

では、**a** と **b** の間の角度が90度でない場合はどうなるでしょうか？

そこで登場するのが[余弦定理](https://en.wikipedia.org/wiki/Law_of_cosines)です。

::: info 余弦定理
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

以下の画像は、このアプローチをベクトル図として示したものです。
![lawofcosines](/spring-ai/lawofcosines.png)

このベクトルの大きさ（magnitude）は、その成分を用いて次のように定義されます。

::: info 大きさ
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

2つのベクトル `\vec{A}` と `\vec{B}` の内積（dot product）は、その成分を用いて次のように定義されます。

::: info 内積
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

余弦定理をベクトルの大きさと内積で書き直すと、次のようになります。

::: info ベクトル形式の余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

`||\vec{C}||^2` を `||\vec{B} - \vec{A}||^2` に置き換えると、次のようになります。

::: info `\vec{A}` と `\vec{B}` のみを用いたベクトル形式の余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

これを[展開する](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db)ことで、[コサイン類似度](https://en.wikipedia.org/wiki/Cosine_similarity)の公式が得られます。

::: info コサイン類似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

この公式は、視覚化は難しくなりますが、2次元や3次元を超える高次元に対しても機能します。ただし、[ある程度は視覚化することも可能](https://projector.tensorflow.org/)です。
AI/MLアプリケーションにおけるベクトルが、数百あるいは数千の次元を持つことは一般的です。

ベクトルの成分を用いた高次元での類似度関数を以下に示します。
これは、[総和の数学記法（シグマ記法）](https://en.wikipedia.org/wiki/Summation)を使用して、前述の2次元における大きさと内積の定義を **N** 次元に拡張したものです。

::: info ベクトル成分を用いたコサイン類似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

これはベクトルストアの単純な実装で使用される重要な公式であり、テストおよびデモ目的専用の `SimpleVectorStore` 実装で確認できます。
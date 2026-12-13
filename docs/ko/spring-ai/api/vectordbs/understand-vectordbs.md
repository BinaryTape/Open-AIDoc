# 벡터 이해하기

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

벡터는 차원과 방향을 가집니다.
예를 들어, 다음 이미지는 데카르트 좌표계(Cartesian coordinate system)에서 화살표로 표현된 2차원 벡터 `\vec{a}`를 보여줍니다.

벡터 `\vec{a}`의 종점(끝점)은 `(a_1, a_2)` 좌표에 위치합니다.
**x** 좌표값은 `a_1`이고 **y** 좌표값은 `a_2`입니다. 이러한 좌표는 벡터의 성분(component)이라고도 부릅니다.

## 유사도 {#vectordbs-similarity}

두 벡터가 유사한지 확인하기 위해 여러 가지 수학 공식을 사용할 수 있습니다.
시각화하고 이해하기에 가장 직관적인 방법 중 하나는 코사인 유사도(Cosine similarity)입니다.
다음 세 가지 그래프 세트를 살펴보겠습니다.

![vector similarity](/spring-ai/vector_similarity.png)

첫 번째 다이어그램과 같이 두 벡터 `\vec{A}`와 `\vec{B}`가 서로 가까운 방향을 가리킬 때 유사하다고 판단합니다.
서로 수직을 이룰 때는 관련이 없다고 판단하며, 서로 반대 방향을 가리킬 때는 상반된다고 판단합니다.

두 벡터 사이의 각도인 `\theta`는 유사도를 측정하는 훌륭한 척도가 됩니다.
그렇다면 각도 `\theta`는 어떻게 계산할 수 있을까요?

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

우리 모두에게 친숙한 [피타고라스 정리(Pythagorean Theorem)](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)가 있습니다.

만약 **a**와 **b** 사이의 각도가 90도가 아니라면 어떻게 해야 할까요?

이때 [코사인 법칙(Law of cosines)](https://en.wikipedia.org/wiki/Law_of_cosines)이 등장합니다.

::: info Law of Cosines
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

다음 이미지는 이 접근 방식을 벡터 다이어그램으로 보여줍니다.
![lawofcosines](/spring-ai/lawofcosines.png)

이 벡터의 크기(magnitude)는 성분을 이용해 다음과 같이 정의됩니다.

::: info Magnitude
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

두 벡터 `\vec{A}`와 `\vec{B}` 사이의 내적(dot product)은 성분을 이용해 다음과 같이 정의됩니다.

::: info Dot Product
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

벡터의 크기와 내적을 사용하여 코사인 법칙을 다시 작성하면 다음과 같습니다.

::: info Law of Cosines in Vector form
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

`||\vec{C}||^2`을 `||\vec{B} - \vec{A}||^2`으로 치환하면 다음과 같습니다.

::: info Law of Cosines in Vector form only in terms of `\vec{A}` and `\vec{B}`
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[이를 전개하면](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db) [코사인 유사도(Cosine Similarity)](https://en.wikipedia.org/wiki/Cosine_similarity) 공식을 얻을 수 있습니다.

::: info Cosine Similarity
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

시각화하기는 어렵지만, 이 공식은 2차원이나 3차원을 넘는 고차원에서도 작동합니다. 다행히 [어느 정도는 시각화하여 확인](https://projector.tensorflow.org/)할 수도 있습니다.
AI/ML 애플리케이션에서 벡터가 수백 개 또는 수천 개의 차원을 갖는 것은 흔한 일입니다.

벡터 성분을 사용하여 고차원에서 계산하는 유사도 함수는 다음과 같습니다.
이는 [수학적 합의 표기법(Summation)](https://en.wikipedia.org/wiki/Summation)을 사용하여 앞에서 살펴본 크기와 내적의 2차원 정의를 **N**차원으로 확장한 것입니다.

::: info Cosine Similarity with vector components
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

이 공식은 벡터 스토어(Vector store)의 간단한 구현에 사용되는 핵심 공식이며, 테스트 및 데모 목적으로만 제공되는 `SimpleVectorStore` 구현에서도 확인할 수 있습니다.
# 벡터 이해하기

![vector 2d coordinates](/spring-ai/vector_2d_coordinates.png)

벡터는 차원(dimensionality)과 방향(direction)을 갖습니다.
예를 들어, 다음 이미지는 직교 좌표계(cartesian coordinate system)에서 화살표로 표현된 2차원 벡터 `\vec{a}`를 보여줍니다.

벡터 `\vec{a}`의 끝점은 `(a_1, a_2)` 좌표에 위치합니다.
**x** 좌표값은 `a_1`이고 **y** 좌표값은 `a_2`입니다.
이 좌표들은 벡터의 성분(components)이라고도 부릅니다.

## 유사도 {#vectordbs-similarity}

두 벡터가 유사한지 판단하기 위해 여러 수학 공식을 사용할 수 있습니다.
시각화하고 이해하기에 가장 직관적인 방법 중 하나는 코사인 유사도(cosine similarity)입니다.
세 가지 그래프 세트를 보여주는 다음 이미지를 살펴보겠습니다.

![vector similarity](/spring-ai/vector_similarity.png)

첫 번째 그림과 같이 벡터 `\vec{A}`와 `\vec{B}`가 서로 가까운 방향을 가리킬 때 두 벡터는 유사하다고 봅니다.
서로 수직(직교)인 방향을 가리킬 때는 서로 관계가 없는 것으로 간주되며, 서로 반대 방향을 가리킬 때는 반대(opposite)로 간주됩니다.

두 벡터 사이의 각도인 `\theta`는 유사도를 나타내는 좋은 척도입니다.
각도 `\theta`는 어떻게 계산할 수 있을까요?

![pythagorean triangle](/spring-ai/pythagorean-triangle.png)

우리 모두는 [피타고라스 정리(Pythagorean Theorem)](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)에 익숙합니다.

그렇다면 **a**와 **b** 사이의 각도가 90도가 아닐 때는 어떻게 될까요?

여기서 [코사인 법칙(Law of cosines)](https://en.wikipedia.org/wiki/Law_of_cosines)이 등장합니다.

::: info 코사인 법칙
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

다음 이미지는 이러한 접근 방식을 벡터 다이어그램으로 보여줍니다.
![lawofcosines](/spring-ai/lawofcosines.png)

이 벡터의 크기(magnitude)는 성분을 기준으로 다음과 같이 정의됩니다.

::: info 크기 (Magnitude)
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

두 벡터 `\vec{A}`와 `\vec{B}` 사이의 내적(dot product)은 성분을 기준으로 다음과 같이 정의됩니다.

::: info 내적 (Dot Product)
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

벡터의 크기와 내적을 사용하여 코사인 법칙을 다시 작성하면 다음과 같습니다.

::: info 벡터 형태의 코사인 법칙
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

`||\vec{C}||^2`을 `||\vec{B} - \vec{A}||^2`으로 대체하면 다음과 같습니다.

::: info `\vec{A}`와 `\vec{B}`로만 표현한 벡터 형태의 코사인 법칙
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[이를 전개하면](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db) [코사인 유사도(Cosine Similarity)](https://en.wikipedia.org/wiki/Cosine_similarity) 공식이 도출됩니다.

::: info 코사인 유사도
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

이 공식은 시각화하기는 어렵지만 2차원이나 3차원을 초과하는 고차원에서도 적용할 수 있습니다.
그러나 [어느 정도는 시각화해 볼 수도 있습니다](https://projector.tensorflow.org/).
AI/ML 애플리케이션의 벡터는 수백 또는 수천 개의 차원을 갖는 경우가 흔합니다.

벡터의 성분을 사용하여 고차원에서의 유사도를 구하는 함수는 다음과 같습니다.
이 함수는 [합 표기법(Summation mathematical syntax)](https://en.wikipedia.org/wiki/Summation)을 사용하여 앞에서 다룬 크기 및 내적의 2차원 정의를 **N**차원으로 확장합니다.

::: info 벡터 성분을 이용한 코사인 유사도
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

이 공식은 벡터 스토어(vector store)의 간단한 구현에 사용되는 핵심 공식이며, 테스트 및 데모 목적으로만 제공되는 `SimpleVectorStore` 구현체에서 확인할 수 있습니다.
![Coil](/coil/coil_full_colored.svg)

一款适用于 [Android](https://www.android.com/) 和 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 的图片加载库。Coil 具备以下特点：

- **快速**：Coil 进行了多项优化，包括内存和磁盘缓存、图片下采样、自动暂停/取消请求等。
- **轻量**：Coil 仅依赖 Kotlin、Coroutines 和 Okio，并且能够与 Google 的 R8 代码压缩器无缝协同工作。
- **易用**：Coil 的 API 充分利用了 Kotlin 的语言功能，以实现简洁性和最少的模板代码。
- **现代**：Coil 坚持 Kotlin 优先，并可与包括 Compose、Coroutines、Okio、OkHttp 和 Ktor 在内的现代库良好互操作。

Coil 是 **Co**routine **I**mage **L**oader（协程图片加载器）的首字母缩写。

其他语言翻译：[日本語](README-ja.md), [한국어](README-ko.md), [Русский](README-ru.md), [Svenska](README-sv.md), [Türkçe](README-tr.md), [中文](README-zh.md), [پارسی](README-fa.md), [O'zbekcha](README-uz.md), [العربية](README-ar.md)

## 快速入门 {id="quick-start"}

导入 Compose 库和一个[网络库](https://coil-kt.github.io/coil/network/)：

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

要加载图片，请使用 `AsyncImage` 可组合项：

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

## 许可证 {id="license"}

    Copyright 2026 Coil Contributors

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

       https://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.
[//]: # (title: Dokkaプラグイン)

> このガイドは Dokka Gradle プラグイン（DGP）v2 モードに適用されます。DGP v1 モードは現在サポートされていません。
> v1 から v2 モードにアップグレードするには、[移行ガイド](dokka-migration.md)に従ってください。
>
{style="note"}

Dokkaは最初から容易に拡張でき、高度にカスタマイズできるように設計されているため、コミュニティは標準機能として提供されていない不足している機能や、非常に特殊な機能に対応するプラグインを実装できます。

Dokkaプラグインの範囲は、他のプログラミング言語のソースコードのサポートから独自の出力形式まで多岐にわたります。独自のKDocタグやアノテーションのサポートを追加したり、KDocの記述に含まれるさまざまなDSLのレンダリング方法をDokkaに認識させたり、自社のWebサイトにシームレスに統合できるようにDokkaページの見た目を再デザインしたり、他のツールと統合したりと、非常に多くのことが可能です。

Dokkaプラグインの作成方法について詳しく知りたい場合は、[開発者向けガイド](https://kotlin.github.io/dokka/%dokkaVersion%/developer_guide/introduction/)を参照してください。

## Dokkaプラグインの適用 {id="apply-dokka-plugins"}

Dokkaプラグインは個別のアーティファクトとして公開されているため、Dokkaプラグインを適用するには依存関係として追加するだけです。それだけでプラグイン自身が自動的にDokkaを拡張するため、追加の操作は必要ありません。

> 同じ拡張ポイント（extension point）を使用したり、同様の方法で動作したりするプラグイン同士は、互いに干渉し合う可能性があります。
> これにより、表示の不具合や一般的な未定義の動作、さらにはビルドの失敗につながることがあります。ただし、Dokkaはミュータブル（可変）なデータ構造やオブジェクトを公開していないため、並行性に関する問題が発生することはありません。
>
> このような問題に気づいた場合は、どのプラグインが適用されていて、それらが何を行っているかを確認することをお勧めします。
> 
{style="note"}

[mathjaxプラグイン](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-mathjax)をプロジェクトに適用する方法を見てみましょう。

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.dokka") version "%dokkaVersion%"
}

dependencies {
    dokkaPlugin("org.jetbrains.dokka:mathjax-plugin")
}
```

> * 組み込みプラグイン（HTMLやJavadocなど）は常に自動的に適用されます。これらは設定するだけでよく、依存関係として宣言する必要はありません。
>
> * マルチモジュールプロジェクト（マルチプロジェクトビルド）のドキュメントを生成する場合は、[サブプロジェクト間でDokkaの設定とプラグインを共有する](dokka-gradle.md#multi-project-configuration)必要があります。
> 
{style="note"}

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.dokka' version '%dokkaVersion%'
}

dependencies {
    dokkaPlugin 'org.jetbrains.dokka:mathjax-plugin'
}
```

> [マルチプロジェクト](dokka-gradle.md#multi-project-configuration)ビルドのドキュメントを生成する場合は、[サブプロジェクト間でDokkaの設定とプラグインを共有する](dokka-gradle.md#multi-project-configuration)必要があります。
>
{style="note"}

</tab>
<tab title="Maven" group-key="mvn">

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    ...
    <configuration>
        <dokkaPlugins>
            <plugin>
                <groupId>org.jetbrains.dokka</groupId>
                <artifactId>mathjax-plugin</artifactId>
                <version>%dokkaVersion%</version>
            </plugin>
        </dokkaPlugins>
    </configuration>
</plugin>
```

</tab>
<tab title="CLI" group-key="cli">

[CLI](dokka-cli.md)ランナーを[コマンドラインオプション](dokka-cli.md#run-with-command-line-options)とともに使用している場合、Dokkaプラグインは`.jar`ファイルとして`-pluginsClasspath`に渡す必要があります。

```Shell
java -jar dokka-cli-%dokkaVersion%.jar \
     -pluginsClasspath "./dokka-base-%dokkaVersion%.jar;...;./mathjax-plugin-%dokkaVersion%.jar" \
     ...
```

[JSON設定](dokka-cli.md#run-with-json-configuration)を使用している場合、Dokkaプラグインは`pluginsClasspath`の下に指定する必要があります。

```json
{
  ...
  "pluginsClasspath": [
    "./dokka-base-%dokkaVersion%.jar",
    "...",
    "./mathjax-plugin-%dokkaVersion%.jar"
  ],
  ...
}
```

</tab>
</tabs>

## Dokkaプラグインの設定 {id="configure-dokka-plugins"}

Dokkaプラグインには、それぞれ独自の設定オプションが存在する場合もあります。利用可能なオプションについては、使用している各プラグインのドキュメントを参照してください。

アセットにカスタム画像を追加し（`customAssets`オプション）、カスタムスタイルシートを追加し（`customStyleSheets`オプション）、フッターメッセージを変更する（`footerMessage`オプション）ことで、組み込みのHTMLプラグインを設定する方法を見てみましょう。

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

型安全な方法でDokkaプラグインを設定するには、`dokka.pluginsConfiguration {}`ブロックを使用します。

```kotlin
dokka {
    pluginsConfiguration.html {
        customAssets.from("logo.png")
        customStyleSheets.from("styles.css")
        footerMessage.set("(c) Your Company")
    }
}
```

Dokkaプラグインの設定例については、[Dokkaのversioningプラグイン](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2/versioning-multimodule-example)を参照してください。

Dokkaでは、[カスタムプラグインを設定する](https://github.com/Kotlin/dokka/blob/v2.3.1/examples/gradle-v2/custom-dokka-plugin-example/demo-library/build.gradle.kts)ことで、その機能を拡張し、ドキュメント生成プロセスを変更することができます。

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
dokka {
    pluginsConfiguration {
        html {
            customAssets.from("logo.png")
            customStyleSheets.from("styles.css")
            footerMessage.set("(c) Your Company")
        }
    }
}
```

</tab>
<tab title="Maven" group-key="mvn">

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    ...
    <configuration>
        <pluginsConfiguration>
            <!-- プラグインの完全修飾名 -->
            <org.jetbrains.dokka.base.DokkaBase>
                <!-- オプション名 -->
                <customAssets>
                    <asset>${project.basedir}/my-image.png</asset>
                </customAssets>
                <customStyleSheets>
                    <stylesheet>${project.basedir}/my-styles.css</stylesheet>
                </customStyleSheets>
                <footerMessage>(c) MyOrg 2022 Maven</footerMessage>
            </org.jetbrains.dokka.base.DokkaBase>
        </pluginsConfiguration>
    </configuration>
</plugin>
```

</tab>
<tab title="CLI" group-key="cli">

[CLI](dokka-cli.md)ランナーを[コマンドラインオプション](dokka-cli.md#run-with-command-line-options)とともに使用している場合は、`fullyQualifiedPluginName=json`の形式でJSON設定を受け付ける`-pluginsConfiguration`オプションを使用します。

複数のプラグインを設定する必要がある場合は、`^^`で区切って複数の値を渡すことができます。

```Bash
java -jar dokka-cli-%dokkaVersion%.jar \
     ...
     -pluginsConfiguration "org.jetbrains.dokka.base.DokkaBase={\"customAssets\": [\"my-image.png\"], \"customStyleSheets\": [\"my-styles.css\"], \"footerMessage\": \"(c) 2022 MyOrg CLI\"}"
```

[JSON設定](dokka-cli.md#run-with-json-configuration)を使用している場合、同様に`values`にJSON設定を受け付ける`pluginsConfiguration`配列が存在します。

```json
{
  "moduleName": "Dokka Example",
  "pluginsConfiguration": [
    {
      "fqPluginName": "org.jetbrains.dokka.base.DokkaBase",
      "serializationFormat": "JSON",
      "values": "{\"customAssets\": [\"my-image.png\"], \"customStyleSheets\": [\"my-styles.css\"], \"footerMessage\": \"(c) 2022 MyOrg\"}"
    }
  ]
}
```

</tab>
</tabs>

## 主なプラグイン {id="notable-plugins"}

以下は、役立つDokkプラグインの一部です。

| **名前**                                                                                                                           | **説明**                                                                                              |
|------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| [Android documentation plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-android-documentation) | Androidでのドキュメント生成のエクスペリエンスを向上させます                                                   |
| [Versioning plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-versioning)                       | バージョンセレクターを追加し、アプリケーションやライブラリの異なるバージョンのドキュメント整理をサポートします |
| [MermaidJS HTML plugin](https://github.com/glureau/dokka-mermaid)                                                                  | KDocに含まれる[MermaidJS](https://mermaid-js.github.io/mermaid/#/)のダイアグラムやビジュアライゼーションをレンダリングします |
| [Mathjax HTML plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-mathjax)                        | KDocに含まれる数式を美しく表示（プリティプリント）します                                                     |
| [Kotlin as Java plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-kotlin-as-java)               | Javaの観点から見たKotlinのシグネチャをレンダリングします                                                     |
| [GFM plugin](https://github.com/Kotlin/dokka/tree/master/dokka-subprojects/plugin-gfm)                                                                                                                     | GitHub Flavored Markdown形式でドキュメントを生成する機能を追加します                                          |
| [Jekyll plugin](https://github.com/Kotlin/dokka/tree/master/dokka-subprojects/plugin-jekyll)                                                                                                                                                                                                           | Jekyll Flavored Markdown形式でドキュメントを生成する機能を追加します                                          |

Dokkaプラグインの作成者で、このリストに自身のプラグインを追加したい場合は、[Slack](dokka-introduction.md#community)または[GitHub](https://github.com/Kotlin/dokka/)からメンテナーにお問い合わせください。
[//]: # (title: Kotlin-jpa コンパイラープラグイン)

`kotlin-jpa` コンパイラープラグインは、Kotlin プロジェクトを Java Persistence API (JPA) 向けに設定します。
JPA には、Kotlin のデフォルト設定と競合する2つの要件があります。

* **引数なしのコンストラクター（ゼロ引数コンストラクター）:** JPA はリフレクションを通じてエンティティをインスタンス化します（このプロセスは *ハイドレーション（hydration）* と呼ばれます）。
  これには引数なしのコンストラクターが必要ですが、Kotlin クラスはデフォルトではこれを宣言しません。
* **final でないクラス:** JPA プロバイダーは、遅延ロード（例えば `@ManyToOne` や `@OneToOne` の関連付け）をサポートするために、
  エンティティのプロキシサブクラスを作成します。Kotlin のクラスとそのメンバーはデフォルトで `final` であり、
  これが妨げられます。エンティティが `open` でない場合、遅延ロードは機能しません。

`kotlin-jpa` プラグインはこれら両方に対応します。これは、以下を適用する事前構成済みのラッパーです。

* JPA アノテーションが付与されたクラスに対して引数なしのコンストラクターを生成する [`no-arg` プラグイン](no-arg-plugin.md)。
* JPA アノテーションが付与されたクラスとそのメンバーを `open` にする [`all-open` プラグイン](all-open-plugin.md)。

生成されたコンストラクターには `HIDDEN` レベルの `@Deprecated` アノテーションが付与されるため、Java からは呼び出せますが、Kotlin からは呼び出せません。
JPA はリフレクションを通じてこれを呼び出すことができます。

> JPA の依存関係を含めて [start.spring.io](https://start.spring.io/#!language=kotlin) でプロジェクトテンプレートを生成した場合、
> `kotlin-jpa` プラグインはデフォルトで有効になっています。
>
{style="note"}

## サポートされている JPA アノテーション {id="supported-jpa-annotations"}

JPA アノテーションには、従来の `javax.persistence`（Java EE）と、新しい `jakarta.persistence`（Jakarta EE 9 以降、Spring Boot 3.x 以降で使用）の2つのパッケージ名前空間が存在します。
`kotlin-jpa` プラグインは両方の名前空間を認識し、基盤となる `no-arg` および `all-open` プラグインに対して以下のアノテーションを自動的に指定します。

* `javax.persistence.Entity` および `jakarta.persistence.Entity`
* `javax.persistence.Embeddable` および `jakarta.persistence.Embeddable`
* `javax.persistence.MappedSuperclass` および `jakarta.persistence.MappedSuperclass`

使用しているフレームワークのバージョンと一致する名前空間のアノテーションを使用してください。どちらの名前空間に対してもプラグインの設定を行う必要はありません。
両方ともデフォルトで有効になっています。

## プラグインの適用 {id="apply-the-plugin"}

### Gradle {id="gradle"}

`build.gradle(.kts)` ファイルの `plugins {}` ブロックに `kotlin-jpa` プラグインを追加します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"  // 使用する Kotlin のバージョン
    kotlin("plugin.jpa") version "%kotlinVersion%" // Kotlin JPA プラグイン
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id "org.jetbrains.kotlin.jvm" version "%kotlinVersion%"
    id "org.jetbrains.kotlin.plugin.jpa" version "%kotlinVersion%"
}
```

</tab>
</tabs>

### Maven {id="maven"}

Maven では、`kotlin-jpa` プラグインのサポートは `kotlin-maven-noarg` プラグインによって提供されます。
これを `pom.xml` ファイルに追加します。

```xml
<properties>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>

<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <configuration>
        <compilerPlugins>
            <plugin>jpa</plugin>
        </compilerPlugins>
    </configuration>
    <dependencies>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-noarg</artifactId>
            <version>${kotlin.version}</version>
        </dependency>
    </dependencies>
</plugin>
```

> Kotlin 2.3.20 以降、`kotlin-maven-noarg` は暗黙的に `kotlin-maven-allopen` を含んでいるため、
> `all-open` の依存関係を明示的に追加する必要はなくなりました。
>
{style="note"}

## `kotlin-jpa` プラグインの使用 {id="use-the-kotlin-jpa-plugin"}

プラグインが適用されると、一般的な JPA アノテーションが付与されたクラスはコンパイル時に `open` になり、引数なしのコンストラクターが追加されます。
`open` キーワードを追加したり、手動で引数なしのコンストラクターを宣言したりすることなく、通常のクラスとしてエンティティを記述できます。

次の例では `jakarta.persistence` 名前空間を使用しています。フレームワークがまだ Java EE を使用している場合は、
代わりに `javax.persistence` から同じアノテーションをインポートしてください。プラグインはどちらも処理します。

```kotlin
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.Id

@Entity
class Message(
    var text: String,
) {
    // kotlin-jpa プラグインによりこのクラスは open になり、
    // JPA がインスタンス化に使用する引数なしのコンストラクターが生成されます
    @Id
    @GeneratedValue
    var id: Long? = null
}
```

## JPA エンティティのベストプラクティス {id="best-practices-for-jpa-entities"}

プラグインを適用するとエンティティが `open` になり、引数なしのコンストラクターが付与されますが、一部の Kotlin のイディオムは依然として JPA プロバイダーによるエンティティ管理方法と競合します。
一般的な問題を回避するために、以下のガイドラインに従ってください。

* **`data class` ではなく通常のクラスを使用する:** データクラスはイミュータブルな `val` プロパティを好み、すべてのプロパティから `equals()`、`hashCode()`、`toString()` を導出します。
  エンティティの場合、これによりプロキシが破損したり、`toString()` や `equals()` が遅延ロードの関連付けに対して余分なクエリを引き起こしたりする可能性があります。
  エンティティは通常のクラスとしてモデル化し（プラグインによって `open` になります）、データクラスは DTO やクエリ結果用として残しておいてください。
* **マッピングされるプロパティは `var` として宣言する:** JPA はエンティティをハイドレーションする際にフィールドを設定するため、マッピングされるプロパティはミュータブル（変更可能）である必要があります。
* **生成される識別子は null 許容かつミュータブルにする:** `@GeneratedValue` の識別子はエンティティが永続化されるまで `null` であるため、`var id: Long? = null` として宣言します。
  
  > Kotlin ではプリミティブ型に `lateinit` を使用することはできません。
  >
  {style="note"}
  
* **`equals()` と `hashCode()` はすべてのプロパティではなく、識別子と型のみに基づくようにする:** これにより、エンティティのライフサイクル全体を通じてこれらを安定させ、遅延フィールドのロードを回避できます。

これらの落とし穴に関する詳細な解説については、ブログ記事「[How to avoid common pitfalls with JPA and Kotlin](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/)」を参照してください。

> 用意された [スキル（prepared skill）](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-backend-jpa-entity-mapping/SKILL.md) を使用して、お好みの AI エージェントにエンティティマッピングの設計を任せることもできます。
> なお、AI による処理結果は完全に予測可能ではないことに留意してください。
>
{style="tip"}

## JPA アノテーションのないクラスへの適用 {id="cover-classes-without-jpa-annotations"}

`kotlin-jpa` プラグインは、[サポートされている JPA アノテーション](#supported-jpa-annotations) のみを設定します。JPA アノテーションが付与されていない型に対して引数なしのコンストラクターを生成したり、
クラスを `open` にしたりするには、独自のアノテーションを宣言し、基盤となる `no-arg` および `all-open` プラグインに登録します。

1. 独自のアノテーションを宣言します。

   ```kotlin
   package com.example

   annotation class OpenNoArgAnnotation
   ```

2. ビルドファイルで、基盤となるプラグインにアノテーションを登録します。

   <tabs group="build-script">
   <tab title="Gradle (Kotlin)" group-key="kotlin">

   `build.gradle.kts` ファイルで、`kotlin-jpa` プラグインを通じて使用可能な `noArg {}` および `allOpen {}` ブロック内にアノテーションを登録します。

   ```kotlin
   plugins {
       kotlin("jvm") version "%kotlinVersion%"
       kotlin("plugin.jpa") version "%kotlinVersion%"
   }

   noArg {
       annotation("com.example.OpenNoArgAnnotation")
   }

   allOpen {
       annotation("com.example.OpenNoArgAnnotation")
   }
   ```

   </tab>
   <tab title="Gradle (Groovy)" group-key="groovy">

   `build.gradle` ファイルで、`kotlin-jpa` プラグインを通じて使用可能な `noArg {}` および `allOpen {}` ブロック内にアノテーションを登録します。

   ```groovy
   plugins {
       id "org.jetbrains.kotlin.jvm" version "%kotlinVersion%"
       id "org.jetbrains.kotlin.plugin.jpa" version "%kotlinVersion%"
   }

   noArg {
       annotation("com.example.OpenNoArgAnnotation")
   }

   allOpen {
       annotation("com.example.OpenNoArgAnnotation")
   }
   ```

   </tab>
   <tab title="Maven" group-key="maven">

   `pom.xml` ファイルで、`kotlin-maven-plugin` の設定に `no-arg:annotation` および `all-open:annotation` オプションを追加します。

   ```xml
   <properties>
       <kotlin.version>%kotlinVersion%</kotlin.version>
   </properties>

   <plugin>
       <groupId>org.jetbrains.kotlin</groupId>
       <artifactId>kotlin-maven-plugin</artifactId>
       <version>${kotlin.version}</version>
       <configuration>
           <compilerPlugins>
               <plugin>jpa</plugin>
           </compilerPlugins>

           <pluginOptions>
               <!-- 複数のアノテーションがある場合は行を追加 -->
               <option>no-arg:annotation=com.example.OpenNoArgAnnotation</option>
               <option>all-open:annotation=com.example.OpenNoArgAnnotation</option>
           </pluginOptions>
       </configuration>
       <dependencies>
           <dependency>
               <groupId>org.jetbrains.kotlin</groupId>
               <artifactId>kotlin-maven-noarg</artifactId>
               <version>${kotlin.version}</version>
           </dependency>
       </dependencies>
   </plugin>
   ```

   </tab>
   </tabs>

3. JPA アノテーションを持たないクラスにマークを付けます。

   ```kotlin
   package com.example

   import jakarta.persistence.Entity
   import jakarta.persistence.GeneratedValue
   import jakarta.persistence.Id

   // kotlin-jpa プラグインによって自動的に処理されます
   @Entity
   class Message(
       var text: String,
   ) {
       @Id
       @GeneratedValue
       var id: Long? = null
   }

   // カスタムアノテーションによりクラスが open になり、
   // 引数なしのコンストラクターが生成されます
   @OpenNoArgAnnotation
   class MessageMetadata(
       var author: String,
   )
   ```

詳細については、[`no-arg`](no-arg-plugin.md) および [`all-open`](all-open-plugin.md) を参照してください。

## 次のステップ {id="what-s-next"}

* エンティティマッピングにおける一般的な問題の回避方法については、[こちらのブログ記事](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/) をお読みください。
* クラスを `open` にする必要がある Spring アプリケーションの場合は、`@Component`、`@Transactional`、`@Configuration` などの Spring アノテーションで `all-open` プラグインを設定する [`kotlin-spring` プラグイン](kotlin-spring-plugin.md) を使用してください。
* [Spring Boot と Kotlin を使い始める](jvm-get-started-spring-boot.md) チュートリアルを使用して、最初の Spring Boot アプリケーションを作成しましょう。
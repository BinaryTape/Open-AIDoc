[//]: # (title: KotlinでSpring Bootプロジェクトを作成する)

<web-summary>IntelliJ IDEAを使用して、KotlinでSpring Bootアプリケーションを作成します。</web-summary>

チュートリアルのこの第1部では、IntelliJ IDEAのProject Wizard（プロジェクトウィザード）を使用して、Gradleを用いたSpring Bootプロジェクトを作成する方法を説明します。

> このチュートリアルでは、ビルドシステムとしてGradleを使用することが必須ではありません。Mavenを使用する場合でも、同様の手順に従うことができます。
> 
{style="note"}

## 始める前に {id="before-you-start"}

最新バージョンの[IntelliJ IDEA](https://www.jetbrains.com/idea/download/)をダウンロードしてインストールし、Ultimateサブスクリプションを使用してください。

> UltimateサブスクリプションのないIntelliJ IDEAを使用している場合や、別のIDEを使用している場合は、[Webベースのプロジェクトジェネレーター](https://start.spring.io/#!language=kotlin&type=gradle-project-kotlin)を使用してSpring Bootプロジェクトを生成できます。
> 
{style="tip"}

## Spring Bootプロジェクトの作成 {id="create-a-spring-boot-project"}

IntelliJ IDEAのProject Wizardを使用して、Kotlinによる新しいSpring Bootプロジェクトを作成します：

1. IntelliJ IDEAで、**File** | **New** | **Project** を選択します。
2. 左側のパネルで、**Generators** セクションの **Spring Boot** を選択します。
3. **New Project** ウィンドウで以下のフィールドとオプションを指定します：
   
   * **Name**: demo
   * **Language**: Kotlin
   * **Type**: Gradle - Kotlin

     > このオプションはビルドシステムとDSLを指定します。
     >
     {style="tip"}

   * **Package name**: com.example.demo
   * **JDK**: Java JDK
     
     > このチュートリアルでは、**Amazon Corretto バージョン 23** を使用しています。
     > JDKがインストールされていない場合は、ドロップダウンリストからダウンロードできます。
     >
     {style="note"}
   
   * **Java**: 17
   
     > Java 17がインストールされていない場合は、JDKのドロップダウンリストからダウンロードできます。
     >
     {style="tip"}

   ![Create Spring Boot project](create-spring-boot-project.png){width=700}

4. すべてのフィールドが正しく指定されていることを確認し、**Next** をクリックします。

5. チュートリアルで必要となる以下の依存関係を選択します：

   * **Web | Spring Web**
   * **SQL | Spring Data JDBC**
   * **SQL | H2 Database**

   ![Set up Spring Boot project](set-up-spring-boot-project.png){width=700}

6. **Create** をクリックしてプロジェクトを生成し、セットアップします。

   > IDEが新しいプロジェクトを生成して開きます。プロジェクトの依存関係のダウンロードとインポートには少し時間がかかる場合があります。
   >
   {style="tip"} 

7. その後、**Project** ビューで以下の構造を確認できます：

   ![Set up Spring Boot project](spring-boot-project-view.png){width=400}

   生成されたGradleプロジェクトは、Mavenの標準ディレクトリレイアウトに対応しています：
   * `main/kotlin` フォルダの下には、アプリケーションに属するパッケージとクラスが存在します。
   * アプリケーションのエントリーポイントは、`DemoApplication.kt` ファイルの `main()` メソッドです。

## プロジェクトのGradleビルドファイルを確認する {initial-collapse-state="collapsed" collapsible="true" id="explore-the-project-gradle-build-file"}

`build.gradle.kts` ファイルを開きます。これはアプリケーションに必要な依存関係のリストを含むGradle Kotlinビルドスクリプトです。

このGradleファイルはSpring Bootの標準的なものですが、[`kotlin-spring` Gradleプラグイン](kotlin-spring-plugin.md)（`kotlin("plugin.spring")`）を含む、必要なKotlinの依存関係も含んでいます。

各部分と依存関係の説明を含む完全なスクリプトは以下のとおりです：

```kotlin
// build.gradle.kts
plugins {
    kotlin("jvm") version "%springBootSupportedKotlinVersion%" // 使用するKotlinのバージョン
    kotlin("plugin.spring") version "%springBootSupportedKotlinVersion%" // Kotlin Springプラグイン
    id("org.springframework.boot") version "%springBootVersion%"
    id("io.spring.dependency-management") version "1.1.7"
}

group = "com.example"
version = "0.0.1-SNAPSHOT"

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(17)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.springframework.boot:spring-boot-h2console")
    implementation("org.springframework.boot:spring-boot-starter-data-jdbc")
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.jetbrains.kotlin:kotlin-reflect") // Springでの動作に必要なKotlinリフレクションライブラリ
    implementation("tools.jackson.module:jackson-module-kotlin") // JSONを処理するためのKotlin用Jackson拡張機能
    runtimeOnly("com.h2database:h2")
    testImplementation("org.springframework.boot:spring-boot-starter-data-jdbc-test")
    testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
    testImplementation("org.jetbrains.kotlin:kotlin-test-junit5")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

kotlin {
    compilerOptions {
        freeCompilerArgs.addAll("-Xjsr305=strict", "-Xannotation-default-target=param-property") // `-Xjsr305=strict` はJSR-305アノテーションの厳格モードを有効化
    }
}

tasks.withType<Test> {
    useJUnitPlatform()
}
```

ご覧のとおり、GradleビルドファイルにはKotlin関連のアーティファクトがいくつか追加されています：

1. `plugins` ブロックには、2つのKotlinアーティファクトがあります：

   * `kotlin("jvm")` プラグインは、プロジェクトで使用されるKotlinのバージョンを定義します。
   * Kotlin Springコンパイラープラグインである `kotlin("plugin.spring")` は、Kotlinクラスに `open` 修飾子を追加して、Spring Frameworkの機能と互換性を持たせます。

2. `dependencies` ブロックには、いくつかのKotlin関連モジュールがリストされています：

   * `tools.jackson.module:jackson-module-kotlin` モジュールは、Kotlinクラスおよびデータクラスのシリアライズとデシリアライズのサポートを追加します。
   * `org.jetbrains.kotlin:kotlin-reflect` は、[リフレクション機能](reflection.md)の完全なサポートを有効にするKotlinリフレクションライブラリです。

3. 依存関係セクションの後には、`kotlin` プラグインの設定ブロックがあります。
   ここでは、さまざまな言語機能を有効化または無効化するために、コンパイラーに追加の引数を指定できます。

Kotlinコンパイラーオプションの詳細については、[](gradle-compiler-options.md)を参照してください。

## 生成されたSpring Bootアプリケーションを確認する {id="explore-the-generated-spring-boot-application"}

`DemoApplication.kt` ファイルを開きます：

```kotlin
// DemoApplication.kt
package com.example.demo

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class DemoApplication

fun main(args: Array<String>) {
    runApplication<DemoApplication>(*args)
}
```

<deflist collapsible="true">
   <def title="クラスの宣言 – class DemoApplication">
      <p>パッケージ宣言とimport文の直後に、最初のクラス宣言である <code>class DemoApplication</code> があります。</p>
      <p>Kotlinでは、クラスにメンバー（プロパティや関数）が含まれていない場合、クラス本体（<code>{}</code>）を完全に省略できます。</p>
   </def>
   <def title="@SpringBootApplication アノテーション">
      <p><a href="https://docs.spring.io/spring-boot/reference/using/using-the-springbootapplication-annotation.html#using.using-the-springbootapplication-annotation"><code>@SpringBootApplication アノテーション</code></a>は、Spring Bootアプリケーションにおける便利なアノテーションです。
      これはSpring Bootの<a href="https://docs.spring.io/spring-boot/reference/using/auto-configuration.html#using.auto-configuration">自動設定（auto-configuration）</a>、<a href="https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/context/annotation/ComponentScan.html">コンポーネントスキャン</a>を有効にし、「アプリケーションクラス」上で追加の設定を定義できるようにします。
      </p>
   </def>
   <def title="プログラムのエントリーポイント – main()">
      <p><a href="basic-syntax.md#program-entry-point"><code>main()</code></a> 関数は、アプリケーションへのエントリーポイントです。</p>
      <p>これは <code>DemoApplication</code> クラスの外部に<a href="functions.md#function-scope">トップレベル関数</a>として宣言されています。<code>main()</code> 関数はSpringの <code>runApplication(&#42;args)</code> 関数を呼び出して、Spring Frameworkでアプリケーションを起動します。</p>
   </def>
   <def title="可変長引数 – args: Array&lt;String&gt;">
      <p><code>runApplication()</code> 関数の宣言を確認すると、関数のパラメータが<a href="functions.md#variable-number-of-arguments-varargs"><code>vararg</code> 修飾子</a>でマークされていることがわかります（<code>vararg args: String</code>）。
        これは、関数に可変個のString引数を渡せることを意味します。
      </p>
   </def>
   <def title="スプレッド演算子 – (*args)">
      <p><code>args</code> は文字列の配列として宣言された <code>main()</code> 関数のパラメータです。
        文字列の配列が存在し、その内容を関数に渡したいため、スプレッド演算子（配列の前にアスタリスク記号 <code>&#42;</code> を付加）を使用します。
      </p>
   </def>
</deflist>

## コントローラーの作成 {id="create-a-controller"}

アプリケーションを実行する準備は整いましたが、まずはそのロジックを更新してみましょう。

Springアプリケーションでは、Webリクエストを処理するためにコントローラーが使用されます。
同じパッケージ内の `DemoApplication.kt` ファイルの隣に、次のように `MessageController` クラスを持つ `MessageController.kt` ファイルを作成します：

```kotlin
// MessageController.kt
package com.example.demo

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

@RestController
class MessageController {
    @GetMapping("/")
    fun index(@RequestParam("name") name: String) = "Hello, $name!"
}
```

<deflist collapsible="true">
   <def title="@RestController アノテーション">
      <p><code>MessageController</code> がRESTコントローラーであることをSpringに伝える必要があるため、<code>@RestController</code> アノテーションを付与する必要があります。</p>
      <p>このアノテーションにより、このクラスは <code>DemoApplication</code> クラスと同じパッケージにあるため、コンポーネントスキャンによって検出されます。</p>
   </def>
   <def title="@GetMapping アノテーション">
      <p><code>@GetMapping</code> は、HTTP GET呼び出しに対応するエンドポイントを実装するRESTコントローラーの関数をマークします：</p>
      <code-block lang="kotlin">
      @GetMapping("/")
      fun index(@RequestParam("name") name: String) = "Hello, $name!"
      </code-block>
   </def>
   <def title="@RequestParam アノテーション">
      <p>関数のパラメータ <code>name</code> は <code>@RequestParam</code> アノテーションでマークされています。このアノテーションは、メソッドのパラメータがWebリクエストパラメータにバインドされるべきであることを示します。</p>
      <p>したがって、ルートパスでアプリケーションにアクセスし、<code>/?name=&lt;your-value&gt;</code> のように「name」というリクエストパラメータを指定すると、そのパラメータ値が <code>index()</code> 関数を呼び出す引数として使用されます。</p>
   </def>
   <def title="単一式関数 – index()">
      <p><code>index()</code> 関数にはステートメントが1つしか含まれていないため、<a href="functions.md#single-expression-functions">単一式関数（single-expression function）</a>として宣言できます。</p>
      <p>つまり、波括弧を省略し、等号 <code>=</code> の後に本体を指定できます。</p>
   </def>
   <def title="関数の戻り値の型推論">
      <p><code>index()</code> 関数は戻り値の型を明示的に宣言していません。代わりに、コンパイラーが等号 <code>=</code> の右側にあるステートメントの結果を調べることによって戻り値の型を推論します。</p>
      <p><code>Hello, $name!</code> 式の型は <code>String</code> であるため、関数の戻り値の型も <code>String</code> になります。</p>
   </def>
   <def title="文字列テンプレート – $name">
      <p><code>Hello, $name!</code> という式は、Kotlinでは<a href="strings.md#string-templates"><i>文字列テンプレート（String template）</i></a>と呼ばれます。</p>
      <p>文字列テンプレートは、式が埋め込まれた文字列リテラルです。</p>
      <p>これは文字列の連結操作の便利な代替手段です。</p>
   </def>
</deflist>

## アプリケーションの実行 {id="run-the-application"}

これでSpringアプリケーションを実行する準備が整いました：

1. `DemoApplication.kt` ファイル内で、`main()` メソッドの横にあるガター（行番号の横の余白）の緑色の **Run** アイコンをクリックします：

    ![Run Spring Boot application](run-spring-boot-application.png){width=700}
    
    > ターミナルで `./gradlew bootRun` コマンドを実行することもできます。
    >
    {style="tip"}

    これにより、コンピュータ上でローカルサーバーが起動します。

2. アプリケーションが起動したら、以下のURLを開きます：

    ```text
    http://localhost:8080?name=John
    ```

    レスポンスとして「Hello, John!」が表示されるはずです：

    ![Spring Application response](spring-application-response.png){width=700}

## 次のステップ {id="next-step"}

チュートリアルの次のパートでは、Kotlinのデータクラスと、それをアプリケーションでどのように活用できるかについて学びます。

<list id="tour-nav">
  <li>
    <a as="button" href="jvm-spring-boot-add-data-class.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>
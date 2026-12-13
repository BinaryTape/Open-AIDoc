[//]: # (title: アプリでマルチプラットフォームリソースを使用する)
<web-summary>Compose Multiplatform で画像、文字列、フォント、raw ファイルにアクセスする方法と、リソースを他のライブラリに渡す方法を学びます。</web-summary>

<show-structure depth="2"/>

[プロジェクトのリソースを設定](compose-multiplatform-resources-setup.md)したら、プロジェクトをビルドして、リソースへのアクセスを提供する特別な `Res` クラスを生成します。
`Res` クラスやすべてのリソースアクセサを再生成するには、プロジェクトを再度ビルドするか、IDE でプロジェクトを再インポートします。

その後、生成されたクラスを使用して、コードや外部ライブラリから設定済みのマルチプラットフォームリソースにアクセスできるようになります。

以下のトピックについての詳細は、読み進めてご確認ください：

* [生成された `Res` クラスとアクセサのインポート](#importing-the-generated-class)
* [アクセサクラス生成のカスタマイズ](#customizing-accessor-class-generation): クラスを public にする方法、名前の変更、パッケージの割り当て、生成タイミングの制御
* 特定のリソースタイプの操作: [画像](#images)、[アイコン](#icons)、[文字列](#strings)、[フォント](#fonts)、[raw ファイル](#raw-files)
* [文字列 ID でマップされたリソースへのアクセス](#generated-maps-for-resources-and-string-ids)
* [マルチプラットフォームリソースを Android アセットとして使用する](#compose-multiplatform-resources-as-android-assets)
* Web 固有のリソースの処理:
  * ブラウザ機能と preload API を使用した[リソースのプリロード](compose-web-resources.md#preloading-of-resources-for-web-targets)
  * 不足している文字に対する[自動フォントフォールバック](compose-web-resources.md#automatic-font-fallback)
  * [Web リソースのキャッシュ](compose-web-resources.md#caching-web-resources)
* 外部リソースの操作: 
  [外部ライブラリから](#accessing-multiplatform-resources-from-external-libraries)、
  [リモートファイル](#remote-files)、
  [Java リソース](#using-java-resources)

## 生成されたクラスのインポート {id="importing-the-generated-class"}

準備したリソースを使用するには、生成されたクラスをインポートします。例：

```kotlin
import project.shared.generated.resources.Res
import project.shared.generated.resources.example_image
```

ここで：
* `project` はプロジェクト名です。
* `shared` はリソースディレクトリを配置したモジュールです。
* `Res` は生成されるクラスのデフォルト名です。
* `example_image` は `composeResources/drawable` ディレクトリ内の画像ファイルの名前です（例: `example_image.png`）。

`Res` とリソースアクセサに加えて、このパッケージには `allDrawableResources` など、文字列 ID でリソースにアクセスするための[生成されたマップ](#generated-maps-for-resources-and-string-ids)も含まれています。

## アクセサクラス生成のカスタマイズ {id="customizing-accessor-class-generation"}

Gradle の設定を使用して、生成されるクラスをカスタマイズできます。

`build.gradle.kts` ファイルの `compose.resources {}` ブロックで、プロジェクト用のクラス生成方法に影響を与えるいくつかの設定を指定できます：

```kotlin
compose.resources {
    publicResClass = true
    packageOfResClass = "me.sample.library.resources"
    nameOfResClass = "MyRes"
    generateResClass = always
}
```

* `publicResClass` – `true` の場合、生成されたクラスを public にします。
  デフォルトでは [internal](https://kotlinlang.org/docs/visibility-modifiers.html) です。
* `packageOfResClass` – 生成されたクラスを特定のパッケージに割り当てます。
  デフォルトでは、Compose Multiplatform はクラスを `{group name}.{module name}.generated.resources` パッケージに割り当てます。
* `nameOfResClass` – 生成されるクラスの名前を変更します。
  デフォルト名は `Res` です。
* `generateResClass` – クラスが生成されるタイミングを制御します：
  * `auto` – デフォルト値。現在のプロジェクトにリソースライブラリへの明示的な `implementation` または `api` 依存関係がある場合にのみクラスを生成します。
  * `always` – 無条件にクラスを生成します。
    これは、リソースライブラリが推移的（transitively）にのみ利用可能な場合に役立ちます。
  * `never` – クラスの生成を無効にします。

## リソースの使用 {id="resource-usage"}

### 画像 {id="images"}

drawable リソースには、単純な画像、ラスタライズされた画像、または XML ベクターとしてアクセスできます。
SVG 画像は Android を**除く**すべてのプラットフォームでサポートされています。

> SVG 画像が `commonMain` に配置されている場合、プロジェクトは Android 向けにビルドできますが、アプリは実行時に `Android platform doesn't support SVG format` というメッセージとともに `IllegalStateException` をスローします。
> 
> SVG 画像は、[デモプロジェクト](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)のように、カスタムの `nonAndroidMain` ソースセットなど、Android 向けにコンパイルされないソースセットの `composeResources/drawable` ディレクトリに配置してください。
>
{style="note"}

* drawable リソースに `Painter` 画像としてアクセスするには、`painterResource()` 関数を使用します：

  ```kotlin
  @Composable
  fun painterResource(resource: DrawableResource): Painter {...}
  ```
  
  例：

  ```kotlin
  Image(
      painter = painterResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```

  * `painterResource()` は、Web を除くすべてのターゲットで同期的に動作します。
    Web ターゲットの場合、最初のコンポジションでは空の `Painter` を返し、その後のリコンポジションで読み込まれた画像に置き換わります。

    Compose Multiplatform 1.13.0 以降では、実験的な `awaitPendingResourceStateLoads()` suspend 関数を呼び出して、スクリーンショットテストなどで保留中のすべての非同期リソース読み込みが完了するまで待機できます。
    失敗またはキャンセルされた読み込みも完了と見なされます。

  * `painterResource()` は、`.png`、`.jpg`、`.bmp`、`.webp` などのラスタライズされた画像形式の場合は `BitmapPainter` を、Android XML ベクター drawable 形式の場合は `VectorPainter` を読み込みます。

    XML ベクター drawable は、Android リソースへの外部参照をサポートしていない点を除き、[Android のもの](https://developer.android.com/reference/android/graphics/drawable/VectorDrawable)と同じフォーマットです。

* drawable リソースに `ImageBitmap` ラスタライズ画像としてアクセスするには、`imageResource()` 関数を使用します：

  ```kotlin
  @Composable
  fun imageResource(resource: DrawableResource): ImageBitmap {...}
  ```

  例：

  ```kotlin
  Image(
      bitmap = imageResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```
  
* drawable リソースに `ImageVector` XML ベクターとしてアクセスするには、`vectorResource()` 関数を使用します：

  ```kotlin
  @Composable
  fun vectorResource(resource: DrawableResource): ImageVector {...}
  ```

  例：

  ```kotlin
  Image(
      imageVector = vectorResource(Res.drawable.ic_sample_icon),
      contentDescription = null
  )
  ```

#### キャンバスへの画像の描画 {id="drawing-images-on-a-canvas"}

リソース画像を `Image()` コンポーザブルで表示する代わりに自分で描画するには、`ImageBitmap` または `ImageVector` として読み込み、`DrawScope` で使用します：

* `ImageBitmap` を描画するには、`DrawScope.drawImage()` を使用します。
* `ImageVector` を描画するには、`rememberVectorPainter()` で `Painter` を作成し、`Painter.draw()` を使用します。

`DrawScope` でオフセットとサイズをピクセル単位で指定します：

```kotlin
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.rememberVectorPainter

val myImageRaster = imageResource(Res.drawable.my_image_raster)
val myImageVectorPainter = rememberVectorPainter(vectorResource(Res.drawable.my_image_vector))

Canvas(modifier = Modifier.fillMaxSize()) {
    // ラムダ内では、`this` は `DrawScope` のインスタンスであり、
    // `drawImage()` と `translate()` を提供します
    drawImage(image = myImageRaster, topLeft = Offset(20f, 20f))
    translate(left = 20f, top = myImageRaster.height + 40f) {
        // `Painter.draw()` 関数は、
        // `DrawScope` と `Painter` の両方をレシーバーとして使用します
        with(myImageVectorPainter) {
            draw(Size(200f, 200f))
        }
    }
}
```

### アイコン {id="icons"}

Material Symbols ライブラリのベクター Android XML アイコンを使用できます：

1. [Google Fonts Icons](https://fonts.google.com/icons) ギャラリーを開き、アイコンを選択して Android タブに移動し、**Download** をクリックします。

2. ダウンロードした XML アイコンファイルを、マルチプラットフォームリソースの `drawable` ディレクトリに追加します。

3. XML アイコンファイルを開き、`android:fillColor` を `#000000` に設定します。
   Compose Multiplatform は 16 進数のカラー値のみをサポートしています。`@android:color/white` などの Android リソースへの参照を使用すると、アプリは `java.lang.IllegalArgumentException: Invalid color value` エラーでクラッシュします。

   Compose Multiplatform は `android:tint` 属性も無視します。
   アイコンの色を調整するには、以下に示すように `Image.colorFilter` パラメータを使用します。

   <compare>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&#10;                android:tint=&quot;?attr/colorControlNormal&quot;&gt;&#10;                &lt;path&#10;                    android:fillColor=&quot;@android:color/white&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&gt;&#10;   &#10;                &lt;path&#10;                    android:fillColor=&quot;#000000&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
   </compare>
   
4. プロジェクトをビルドしてリソースアクセサを生成するか、[Kotlin Multiplatform IDE プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)に自動的に処理させます。

以下は、Compose Multiplatform コードでアイコンにアクセスし、`colorFilter` パラメータを使用して色を調整する方法の例です：

```kotlin
Image(
    painter = painterResource(Res.drawable.ic_sample_icon),
    contentDescription = "Sample icon",
    modifier = Modifier.size(24.dp),
    colorFilter = ColorFilter.tint(Color.Blue)
)
```

### 文字列 {id="strings"}

すべての文字列リソースは `composeResources/values` ディレクトリ内の XML ファイルに保存します。
各ファイルの各アイテムに対して静的アクセサが生成されます。

異なるロケール向けに文字列をローカライズする方法については、[文字列のローカライズに関するガイド](compose-localize-strings.md)を参照してください。

#### 単純な文字列 {id="simple-strings"}

単純な文字列を保存するには、XML に `<string>` 要素を追加します：

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
</resources>
```

文字列リソースを `String` として取得するには、次のコードを使用します：

<Tabs>
<TabItem title= "コンポーザブルコードから">

```kotlin
@Composable
fun stringResource(resource: StringResource): String {...}

@Composable
fun stringResource(resource: StringResource, vararg formatArgs: Any): String {...}
```

例：

```kotlin
Text(stringResource(Res.string.app_name))
```

</TabItem>
<TabItem title= "非コンポーザブルコードから">

```kotlin
suspend fun getString(resource: StringResource): String

suspend fun getString(resource: StringResource, vararg formatArgs: Any): String
```

例：

```kotlin
coroutineScope.launch {
    val appName = getString(Res.string.app_name)
}
```

</TabItem>
</Tabs>

文字列リソースでは特殊記号を使用できます：

* `\n` – 改行
* `\t` – タブ記号
* `\uXXXX` – 特定の Unicode 文字

[Android の文字列の場合](https://developer.android.com/guide/topics/resources/string-resource#escaping_quotes)のように、"@" や "?" などの特殊な XML 文字をエスケープする必要はありません。

> [Kotlin Multiplatform プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)がインストールされた IDE では、Emmet のような短縮構文を使用して、XML ファイル内で文字列リソース、文字列配列、複数形（plurals）を直接追加できます。
> 
> `strings.xml` で省略形を入力し、**Tab** を押して文字列タグに展開します：
> * `test` → `<string name="test"></string>`
> * `test{Example}` または `s.test{Example}` → `<string name="test">Example</string>`
>
{style="tip"}

#### 文字列テンプレート {id="string-templates"}

現在、文字列リソースの引数は基本的なサポートを提供しています。
テンプレートを作成する場合、文字列内に引数を配置するには `%<number>` 形式を使用し、単純なテキストではなく変数のプレースホルダーであることを示すために `$d` または `$s` 接尾辞を含めます。
例：

```XML
<resources>
    <string name="str_template">Hello, %2$s! You have %1$d new messages.</string>
</resources>
```

文字列テンプレートリソースを作成してインポートした後は、正しい順序でプレースホルダーの引数を渡しながら参照できます：

```kotlin
Text(stringResource(Res.string.str_template, 100, "User_name"))
```

`$s` と `$d` の接尾辞に違いはなく、他の接尾辞はサポートされていません。
リソース文字列に `%1$s` プレースホルダーを配置し、それを使用して小数を表示することもできます。例：

```XML
<resources>
    <string name="price">Price: %1$s</string>
</resources>
```

```kotlin
Text(stringResource(Res.string.price, 100.1f))
// "Price: 100.1"
```

> [Kotlin Multiplatform プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)がインストールされた IDE では、プレースホルダー用に `%1$s` や `%2$d` を手動で入力する代わりに、インライン数値ショートカットを使用できます。
> 例えば、文字列値の中に `1` または `1s` と入力すると、`%1$s` に展開されます。
> 同様に、`2d` と入力すると `%2$d` に展開されます。
> 
{style="tip"}

#### 文字列配列 {id="string-arrays"}

関連する文字列を配列にグループ化し、`List<String>` オブジェクトとして自動的にアクセスできます：

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <string-array name="str_arr">
        <item>item \u2605</item>
        <item>item \u2318</item>
        <item>item \u00BD</item>
    </string-array>
</resources>
```

対応するリストを取得するには、次のコードを使用します：

<Tabs>
<TabItem title= "コンポーザブルコードから">

```kotlin
@Composable
fun stringArrayResource(resource: StringArrayResource): List<String> {...}
```

例：

```kotlin
val arr = stringArrayResource(Res.array.str_arr)
if (arr.isNotEmpty()) Text(arr[0])
```

</TabItem>
<TabItem title= "非コンポーザブルコードから">

```kotlin
suspend fun getStringArray(resource: StringArrayResource): List<String>
```

例：

```kotlin
coroutineScope.launch {
    val items = getStringArray(Res.array.str_arr)
}
```

</TabItem>
</Tabs>

> [Kotlin Multiplatform プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)がインストールされた IDE では、Emmet のような構文を使用して文字列配列をすばやく定義できます。
> 空の配列テンプレートを生成するには、`string-array`、`sa`、または `>` 演算子を使用します。
> 事前定義されたアイテム数と初期テキストを持つ名前付き配列の場合は、`test>2{Hello}` と入力して **Tab** を押します：
> ```xml
> <string-array name="test">
>    <item>Hello</item>
>    <item>Hello</item>
> </string-array>
> ```
>
{style="tip"}

#### 複数形（Plurals） {id="plurals"}

UI で何かの数量を表示する場合、プログラム的に無関係な文字列を作成することなく、同じものの異なる数量（1冊の _book_、多数の _books_ など）に対する文法的な一致をサポートしたい場合があります。

Compose Multiplatform における概念と基本的な実装は、Android の数量文字列（quantity strings）と同じです。
プロジェクトで複数形を使用する際のベストプラクティスやニュアンスの詳細については、[Android のドキュメント](https://developer.android.com/guide/topics/resources/string-resource#Plurals)を参照してください。

* サポートされているバリアントは、`zero`、`one`、`two`、`few`、`many`、および `other` です。
  すべての言語ですべてのバリアントが考慮されるわけではないことに注意してください。例えば、英語では `zero` は 1 以外の他の複数形と同じであるため無視されます。
  その言語が実際にどのような区別を求めているかについては、言語の専門家を頼りにしてください。
* ユーザーエクスペリエンスを損なわないのであれば、「Books: 1」のような数量に依存しない表現を使用することで、多くの場合、数量文字列を回避できます。

複数形を定義するには、`composeResources/values` ディレクトリ内の任意の `.xml` ファイルに `<plurals>` 要素を追加します。
`plurals` コレクションは、name 属性（XML ファイル名ではない）を使用して参照される単純なリソースです。
そのため、1 つの `<resources>` 要素の下で、1 つの XML ファイル内で `plurals` リソースを他の単純なリソースと組み合わせることができます：

```xml
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <plurals name="new_message">
        <item quantity="one">%1$d new message</item>
        <item quantity="other">%1$d new messages</item>
    </plurals>
</resources>
```

複数形に `String` としてアクセスするには、次のコードを使用します：

<Tabs>
<TabItem title= "コンポーザブルコードから">

```kotlin
@Composable
// `quantity` で文法形式を選択します
fun pluralStringResource(resource: PluralStringResource, quantity: Int): String {...}

@Composable
// `formatArgs` で `%1$d` プレースホルダーを置き換える実際の値を設定します
fun pluralStringResource(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String {...}
```

例：

```kotlin
Text(pluralStringResource(Res.plurals.new_message, 1, 1))
```

</TabItem>
<TabItem title= "非コンポーザブルコードから">

```kotlin
// `quantity` で文法形式を選択します
suspend fun getPluralString(resource: PluralStringResource, quantity: Int): String

// `formatArgs` で `%1$d` プレースホルダーを置き換える実際の値を設定します
suspend fun getPluralString(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String
```

例：

```kotlin
coroutineScope.launch {
    val message = getPluralString(Res.plurals.new_message, 1, 1)
}
```

</TabItem>
</Tabs>

> [Kotlin Multiplatform プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)がインストールされた IDE では、Emmet のような構文を使用して複数形リソースを生成できます。
> 例えば、`plurals`、`p`、または `:` を使用して、デフォルトの空の文字列テンプレートを生成します。
> 
> `values-en/strings.xml` で作業している場合、IDE はロケール、必要な数量、および英語では `one` と `other` のみが必要であることを自動的に検出します。
> `p.test` または `plurals.test` と入力して **Tab** を押すと、省略形が `plurals` ブロックに展開されます：
> ```xml
> <plurals name="test">
>     <item quantity="one"></item>
>     <item quantity="other"></item>
> </plurals>
> ```
>
{style="tip"}

#### 非コンポーザブルコードにおける環境固有の文字列 {id="environment-specific-strings-in-non-composable-code"}

非コンポーザブルコードであっても、システム環境に応じて異なる文字列リソースを読み込むことができます。
`getString()`、`getStringArray()`、および `getPluralString()` 関数には、最初のパラメータとして `ResourceEnvironment` を受け取るオーバーロードがあります。

環境を取得するには、次のいずれかの関数を使用します：

* `getSystemResourceEnvironment()` は、現在のシステム設定に基づいた環境を返します：

  ```kotlin
  coroutineScope.launch {
      val appName = getString(getSystemResourceEnvironment(), Res.string.app_name)
  }
  ```

  `getString()`、`getStringArray()`、および `getPluralString()` は、デフォルトでこの関数を使用します。

* `rememberResourceEnvironment()` は、[アプリでオーバーライドされた](compose-resource-environment.md)設定を含む、現在のコンポジションの環境を返します。
  これはコンポーザブル関数であるため、コンポーザブルコード内で呼び出し、その結果をコルーチンなどの非コンポーザブルコードに渡します：

  ```kotlin
  val environment = rememberResourceEnvironment()

  LaunchedEffect(environment) {
      val appName = getString(environment, Res.string.app_name)
  }
  ```

### フォント {id="fonts"}

カスタムフォントは `composeResources/font` ディレクトリに保存します。
Compose Multiplatform は、すべてのプラットフォームで TTF、OTF、TTC、およびバリアブルフォント形式をサポートしています。

WOFF および WOFF2 は Web および iOS で利用可能です。
デスクトップでは、サポートはビルド対象のターゲットではなく、アプリを実行するオペレーティングシステムに依存します。macOS で動作する WOFF または WOFF2 フォントが、Windows や Linux では読み込めない場合があります。
フォント形式がサポートされていない場合、Compose Multiplatform はエラーを報告せず、代わりにデフォルトフォントを使用します。

フォントを `Font` 型として読み込むには、`Font()` コンポーザブル関数を使用します：

```kotlin
@Composable
fun Font(
    resource: FontResource,
    weight: FontWeight = FontWeight.Normal,
    style: FontStyle = FontStyle.Normal,
    variationSettings: FontVariation.Settings = FontVariation.Settings(weight, style)
): Font
```

例：

```kotlin
@Composable
private fun InterTypography(): Typography {
    val interFont = FontFamily(
        Font(Res.font.Inter_24pt_Regular, FontWeight.Normal),
        Font(Res.font.Inter_24pt_SemiBold, FontWeight.Bold),
    )

    return with(MaterialTheme.typography) {
        copy(
            titleLarge = titleLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Bold),
            bodyLarge = bodyLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Normal),
            // 他のテキストスタイルにも同様にフォントファミリーを適用
        )
    }
}
```

> `Font()` はコンポーザブル関数であるため、コンポジション内から呼び出す必要があります。
> `Font()` を使用する `FontFamily`、`TextStyle`、および `Typography` オブジェクトは、`@Composable` 関数の内部で作成してください。
>
{style="note"}

絵文字やアラビア文字などの特殊文字は、必要に応じて要求された Noto フォントをダウンロードする[自動フォントフォールバック](compose-web-resources.md#automatic-font-fallback)を通じて、Web ターゲットで自動的にサポートされます。

どのフォントを使用するかを完全に制御する必要がある場合は、特定のフォントをバンドルし、[preload API](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api) を使用して手動で登録してください。

### Raw ファイル {id="raw-files"}

任意の raw ファイルをバイト配列として読み込むには、`Res.readBytes(path)` 関数を使用します：

```kotlin
suspend fun readBytes(path: String): ByteArray
```

raw ファイルは `composeResources/files` ディレクトリに配置でき、その中に任意の階層を作成できます。

例えば、raw ファイルにアクセスするには、次のコードを使用します：

<Tabs>
<TabItem title= "コンポーザブルコードから">

```kotlin
var bytes by remember {
    mutableStateOf(ByteArray(0))
}
LaunchedEffect(Unit) {
    bytes = Res.readBytes("files/myDir/someFile.bin")
}
Text(bytes.decodeToString())
```

</TabItem>
<TabItem title= "非コンポーザブルコードから">

```kotlin
coroutineScope.launch {
    val bytes = Res.readBytes("files/myDir/someFile.bin")
}
```

</TabItem>
</Tabs>

#### バイト配列の画像への変換 {id="convert-byte-arrays-into-images"}

読み込んでいるファイルがビットマップ（JPEG、PNG、BMP、WEBP）または XML ベクター画像である場合、`decodeToImageBitmap()` または `decodeToImageVector()` 関数を使用して、それらを `Image()` コンポーザブルに適した画像オブジェクトに変換できます。

[Raw ファイル](#raw-files)セクションで示したように raw ファイルにアクセスし、その結果をコンポーザブルに渡します。
空のバイト配列をデコードすると例外がスローされるため、デコードする前にバイトが読み込まれていることを確認してください。

```kotlin
var bytesBitmap by remember { mutableStateOf(ByteArray(0)) }
var bytesVector by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesBitmap = Res.readBytes("files/example.png")
    bytesVector = Res.readBytes("files/example.xml")
}

if (bytesBitmap.isNotEmpty()) {
    Image(bytesBitmap.decodeToImageBitmap(), null)
}

if (bytesVector.isNotEmpty()) {
    Image(bytesVector.decodeToImageVector(LocalDensity.current), null)
}
```

Android を除くすべてのプラットフォームで、SVG ファイルを `Painter` オブジェクトに変換することもできます：

```kotlin
var bytesSvg by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesSvg = Res.readBytes("files/example.svg")
}
if (bytesSvg.isNotEmpty()) {
    Image(bytesSvg.decodeToSvgPainter(LocalDensity.current), null)
}
```

`decodeToSvgPainter()` 関数は Android に存在しないため、`commonMain` では利用できません。
Android 向けにコンパイルされないソースセットから呼び出すか、`expect`/`actual` メカニズムを使用してください。

### リソースと文字列 ID の生成されたマップ {id="generated-maps-for-resources-and-string-ids"}

アクセスを容易にするために、Compose Multiplatform はリソースファイル名を文字列 ID にもマッピングします：

```kotlin
val Res.allDrawableResources: Map<String, DrawableResource>
val Res.allStringResources: Map<String, StringResource>
val Res.allStringArrayResources: Map<String, StringArrayResource>
val Res.allPluralStringResources: Map<String, PluralStringResource>
val Res.allFontResources: Map<String, FontResource>
```

Compose Multiplatform は raw ファイル用のマップは生成しません。

マッピングされたリソースをコンポーザブルに渡す例：

```kotlin
import project.shared.generated.resources.allDrawableResources
// ...

// キーは拡張子なしのファイル名で、ハイフンはアンダースコアに置き換えられます:
// 例えば、`compose-multiplatform.xml` には `compose_multiplatform` キーでアクセスできます。
//
// 文字列、文字列配列、および複数形の場合、キーは `name` 属性の値になります。
Res.allDrawableResources["compose_multiplatform"]?.let { resource ->
    Image(painterResource(resource), null)
}
```

Compose Multiplatform は、マップを `Res` クラスと同じパッケージにある拡張プロパティとして生成します。
マップは明示的にインポートしてください。

マップは `Res` クラスと同じ可視性を持つため、[`publicResClass`](#customizing-accessor-class-generation) を `true` に設定しない限り internal です。

### Compose Multiplatform リソースを Android アセットとして使用する {id="compose-multiplatform-resources-as-android-assets"}

すべてのマルチプラットフォームリソースは Android アセットにパックされます。
これにより、Android Studio は Android ソースセット内の Compose Multiplatform コンポーザブルのプレビューを生成できるようになります。

> Android Studio のプレビューは、Android ソースセット内のコンポーザブルでのみ利用可能です。
> また、お使いの Compose Multiplatform バージョンと[互換性のある](compose-compatibility-and-versioning.md) Android Gradle プラグインのバージョンが必要です。
>
{style="warning"}

マルチプラットフォームリソースを Android アセットとして使用すると、例えば `Res.getUri("files/index.html")` のように単純なパスでリソースにアクセスできるため、Android 上の WebView やメディアプレーヤーコンポーネントからの直接アクセスも可能になります。

リソース画像へのリンクを含むリソース HTML ページを表示する Android コンポーザブルの例：

```kotlin
// androidMain/kotlin/com/example/webview/ResourceWebView.kt
@Composable
@Preview
fun ResourceWebView() {
    MaterialTheme {
        val uri = Res.getUri("files/webview/index.html")

        // フルスクリーンのレイアウトで AndroidView 内に WebView を追加します。
        AndroidView(factory = {
            WebView(it).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            }
        }, update = {
            it.loadUrl(uri)
        })
    }
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="AndroidView(factory = { WebView(it).apply"}

この例は、次の単純な HTML ファイルで動作します：

```html
<html>
<header>
    <title>
        Cat Resource
    </title>
</header>
<body>
    <img src="cat.jpg">
</body>
</html>
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="<title>Cat Resource</title>"}

この例の両方のリソースファイルは、`commonMain` ソースセットに配置されています：

![composeResources ディレクトリのファイル構造](compose-resources-android-webview.png){width="230"}

## 他のライブラリやリソースとの相互運用 {id="interaction-with-other-libraries-and-resources"}

### 外部ライブラリからのマルチプラットフォームリソースへのアクセス {id="accessing-multiplatform-resources-from-external-libraries"}

プロジェクトに含まれる他のライブラリを使用してマルチプラットフォームリソースを処理したい場合は、リソースファイルのプラットフォーム固有の URI をそれらの外部 API に渡すことができます。
プラットフォーム固有の URI を取得するには、リソースのプロジェクトパスを `Res.getUri()` 関数に渡します：

```kotlin
val uri = Res.getUri("files/myDir/someFile.bin")
```

URI の形式はプラットフォームによって異なります：

| プラットフォーム | URI の例                                                                                                                                                                                                             |
|----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Android  | `file:///android_asset/composeResources/<package of the Res class>/files/myDir/someFile.bin`                                                                                                                            |
| Desktop  | パッケージ化されたアプリケーションでは `jar:file:/<path to the application JAR>!/composeResources/<package of the Res class>/files/myDir/someFile.bin`、または </br> テストなど、リソースが JAR にパックされていない場合は `file:/<path to the resources directory>/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| iOS      | `file:///<path to the application bundle>/compose-resources/composeResources/<package of the Res class>/files/myDir/someFile.bin`                                                                                       |
| Web      | `<page origin><page path>./composeResources/<package of the Res class>/files/myDir/someFile.bin`、または[カスタムパスマッピング](compose-multiplatform-resources-setup.md#custom-web-resource-paths)によって生成された URL |

Web では、`Res.getUri()` は現在のページのパスをそのまま追加します。
ページの URL がファイル名で終わっている場合（例: `https://example.com/index.html`）、デフォルトのパスマッピングでの結果は有効なリソース URL になりません: `https://example.com/index.html./composeResources/...`。
この場合に有効な URL を取得するには、`/` または `http` で始まる[カスタムパスマッピング](compose-multiplatform-resources-setup.md#custom-web-resource-paths)を使用してください。

デスクトップでは、`jar:` URI はアプリケーション JAR 内のファイルを指します。
JAR 内のファイルは、例えば `java.io.File` を使用してファイルとして開くことはできませんが、`java.net.URI(uri).toURL().openStream()` を使用して URL として読み込むことができます。
ライブラリがファイルパスを必要とする場合は、まず `Res.readBytes()` でリソースを読み込み、ファイルに書き込んでください。

リソースが存在しない場合、`Res.getUri()` は Android およびデスクトップで `MissingResourceException` をスローします。
iOS および Web ではパスはチェックされず、リソースが存在しない場合でも関数は URI を返します。
iOS および Web でリソースが存在するかどうかを確認するには、同じパスで `Res.readBytes()` を呼び出します。リソースが見つからない場合は `MissingResourceException` がスローされます。

Android 固有の用途のために、マルチプラットフォームリソースは [Android アセットとしてもパック](#compose-multiplatform-resources-as-android-assets)されます。

### リモートファイル {id="remote-files"}

リソースライブラリのコンテキストでは、アプリケーションの一部であるファイルのみがリソースと見なされます。

以下のような特化されたライブラリを使用して、URL を使ってインターネットからリモートファイルを読み込むことができます：

* [Compose ImageLoader](https://github.com/qdsfdhvh/compose-imageloader)
* [Kamel](https://github.com/Kamel-Media/Kamel)
* [Ktor client](https://ktor.io/)

画像のバイトをご自身でダウンロードまたは読み込む場合は、リソースライブラリの[デコード関数](#convert-byte-arrays-into-images)を使用して画像に変換してください。
デスクトップアプリケーションでネットワークから画像を読み込む例については、[Compose Multiplatform for Desktop での画像の使用](compose-desktop-images.md#loading-images-from-the-file-system-or-the-network)のチュートリアルを参照してください。

### Java リソースの使用 {id="using-java-resources"}

Compose Multiplatform で Java リソースを使用することはできますが、フレームワークが提供する拡張機能（生成されたアクセサ、マルチモジュールサポート、ローカライズなど）の恩恵を受けることはできません。
その可能性を最大限に引き出すために、マルチプラットフォームリソースライブラリへの完全な移行を検討してください。

この実装では JVM 専用の API を使用するため、デスクトップ（JVM）ソースセットに配置してください：

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.platform.LocalDensity
import org.jetbrains.compose.resources.decodeToImageBitmap
import org.jetbrains.compose.resources.decodeToImageVector
import org.jetbrains.compose.resources.decodeToSvgPainter

@Composable
internal fun painterResource(
    resourcePath: String
): Painter = when (resourcePath.substringAfterLast(".")) {
    "svg" -> rememberSvgResource(resourcePath)
    "xml" -> rememberVectorXmlResource(resourcePath)
    else -> rememberBitmapResource(resourcePath)
}

@Composable
internal fun rememberBitmapResource(path: String): Painter {
    return remember(path) { BitmapPainter(readResourceBytes(path).decodeToImageBitmap()) }
}

@Composable
internal fun rememberVectorXmlResource(path: String): Painter {
    val density = LocalDensity.current
    val imageVector = remember(density, path) { readResourceBytes(path).decodeToImageVector(density) }
    return rememberVectorPainter(imageVector)
}

@Composable
internal fun rememberSvgResource(path: String): Painter {
    val density = LocalDensity.current
    return remember(density, path) { readResourceBytes(path).decodeToSvgPainter(density) }
}

private object ResourceLoader
private fun readResourceBytes(resourcePath: String): ByteArray =
    ResourceLoader.javaClass.classLoader.getResourceAsStream(resourcePath)
        ?.use { it.readAllBytes() }
        ?: error("Resource not found: $resourcePath")
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="internal fun painterResource(resourcePath: String): Painter"}

> `painterResource(String)` 関数は `org.jetbrains.compose.resources.painterResource()` と同じ名前です。
> 目的の関数が呼び出されていることを確認するために、ファイル内のインポートを確認してください。
>
{style="note"}

## 次のステップ {id="what-s-next"}

* iOS、Android、デスクトップをターゲットとする Compose Multiplatform プロジェクトでリソースを処理する方法を示す、公式の[デモプロジェクト](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)を確認してください。
* アプリ内のテーマや言語など、アプリケーションの[リソース環境](compose-resource-environment.md)を管理する方法を学びます。
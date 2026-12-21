[//]: # (title: Swingとの相互運用性)

ここでは、Compose Multiplatformアプリケーション内でのSwingコンポーネントの使用およびその逆、この相互運用性の制限と利点、そしてこのアプローチを使用すべきケースと避けるべきケースについて学びます。

Compose MultiplatformとSwingの相互運用性は、以下を目的としています：
* SwingアプリケーションからCompose Multiplatformへの移行プロセスをシンプルかつスムーズにする。
* Composeの同等機能が利用できない場合に、Swingコンポーネントを使用してCompose Multiplatformアプリケーションを強化する。

多くの場合、Compose Multiplatformアプリケーション内でSwingコンポーネントを使用するよりも、不足しているコンポーネントを直接Compose Multiplatformで実装（し、コミュニティに貢献）する方が効果的です。

> このガイドの例は実行可能なデスクトップアプリです。試すには：
> 1. [Kotlin Multiplatform IDEプラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)または[オンラインウィザード](https://kmp.jetbrains.com/?android=true&desktop=true&includeTests=false)を使用して、Compose Multiplatformプロジェクトを作成します。
> 2. デスクトップのエントリポイントファイルを開きます。例：`desktopApp/src/main/kotlin/com/example/my_desktop_app/main.kt`。
> 3. その内容を提供されたサンプルで置き換えます。
>
{style="note" id="desktop-snippets-intro"}

## Swing相互運用のユースケースと制限事項 {id="swing-interop-use-cases-and-limitations"}

### Swingアプリ内のCompose Multiplatformコンポーネント {id="compose-multiplatform-component-in-a-swing-app"}

最初のユースケースは、SwingアプリケーションにCompose Multiplatformコンポーネントを追加することです。
アプリケーションのCompose Multiplatform部分を描画するには、`ComposePanel` Swingコンポーネントを使用して実現できます。
Swingの観点からは、`ComposePanel`は単にもう一つのSwingコンポーネントであり、それに応じて処理されます。

ポップアップ、ツールチップ、コンテキストメニューを含むすべてのCompose Multiplatformコンポーネントは、Swingの`ComposePanel`内に描画され、その内部で配置およびサイズ調整されることに注意してください。
そのため、これらのコンポーネントをSwingベースの実装に置き換えるか、以下の2つの新しい実験的機能を試すことを検討してください：

[オフスクリーンレンダリング](#experimental-off-screen-rendering) 
: ComposeパネルをSwingコンポーネント上に直接描画できるようにします。

[ポップアップ、ダイアログ、ドロップダウン用の個別プラットフォームビュー](#experimental-separate-views-for-popups)
: ポップアップが、初期のcomposableキャンバスやアプリウィンドウによって制限されなくなります。

以下は、`ComposePanel`を使用するいくつかのシナリオです：
* アニメーションオブジェクトまたはアニメーションオブジェクトのパネル全体をアプリケーションに埋め込む（例：絵文字の選択画面や、イベントに対するアニメーションリアクション付きのツールバー）。
* Compose Multiplatformを使用することで、より簡単かつ便利に実現できるグラフィックスやインフォグラフィックスなどのインタラクティブな描画領域をアプリケーションに実装する。
* Compose Multiplatformを使用することで簡素化できる、複雑な描画領域（アニメーションを含む可能性のある領域）をアプリケーションに統合する。
* Swingベースのアプリケーションでユーザーインターフェースの複雑な部分を置き換える。Compose Multiplatformは便利なコンポーネントレイアウトシステムと、豊富な組み込みコンポーネントおよびカスタムコンポーネントを素早く作成するためのオプションを提供します。

### Compose Multiplatformアプリ内のSwingコンポーネント {id="swing-component-in-a-compose-multiplatform-app"}

もう一つのユースケースは、Swingには存在するもののCompose Multiplatformに対応するものがないコンポーネントを使用する必要がある場合です。
ゼロから新しい実装を作成するのに時間がかかりすぎる場合は、`SwingPanel`を試してみてください。`SwingPanel`関数は、Compose Multiplatformコンポーネントの上に配置されたSwingコンポーネントのサイズ、位置、および描画を管理するラッパーとして機能します。

`SwingPanel`内のSwingコンポーネントは常にCompose Multiplatformコンポーネントの上に重ねて配置されるため、`SwingPanel`の下に配置されたものはすべてSwingコンポーネントによってクリップ（切り取り）されることに注意してください。クリッピングや重なりの問題を回避するには、[実験的な相互運用ブレンディング](#experimental-interop-blending)を試してください。それでも正常に描画されないリスクがある場合は、それに応じてUIを再設計するか、`SwingPanel`の使用を避けて不足しているコンポーネントの実装を試み、技術の発展に貢献することができます。

以下は、`SwingPanel`を使用するシナリオです：
* アプリケーションがポップアップ、ツールチップ、またはコンテキストメニューを必要としない、あるいは少なくともそれらが`SwingPanel`の内部にない場合。
* `SwingPanel`が固定位置に留まる場合。この場合、Swingコンポーネントの位置が変わったときのグリッチやアーティファクトのリスクを低減できます。ただし、この条件は必須ではなく、個々のケースごとにテストする必要があります。
  
Compose MultiplatformとSwingは双方向に組み合わせることができ、柔軟なUI設計が可能です。`ComposePanel`内に`SwingPanel`を配置し、それをさらに別の`SwingPanel`の内部に配置することもできます。
ただし、このような入れ子の組み合わせを使用する前に、描画グリッチが発生する可能性を考慮してください。コードサンプルについては、[ネストされたSwingとCompose Multiplatformコンポーネントによるレイアウト](#layout-with-nested-swing-and-compose-multiplatform-components)を参照してください。

## SwingアプリケーションでCompose Multiplatformを使用する {id="use-compose-multiplatform-in-a-swing-application"}

`ComposePanel`を使用すると、Swingベースのアプリケーション内でCompose Multiplatformを使用したUIを作成できます。
Swingのレイアウトに`ComposePanel`のインスタンスを追加し、`setContent`内でコンポジションを定義します：

```kotlin
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.Button
import androidx.compose.material.Surface
import androidx.compose.material.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.awt.ComposePanel
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import java.awt.BorderLayout
import java.awt.Dimension
import javax.swing.JButton
import javax.swing.JFrame
import javax.swing.SwingUtilities
import javax.swing.WindowConstants

val northClicks = mutableStateOf(0)
val westClicks = mutableStateOf(0)
val eastClicks = mutableStateOf(0)

fun main() = SwingUtilities.invokeLater {
    val window = JFrame()

    // ComposePanelを作成
    val composePanel = ComposePanel()
    window.defaultCloseOperation = WindowConstants.EXIT_ON_CLOSE
    window.title = "SwingComposeWindow"

    window.contentPane.add(actionButton("NORTH", action = { northClicks.value++ }), BorderLayout.NORTH)
    window.contentPane.add(actionButton("WEST", action = { westClicks.value++ }), BorderLayout.WEST)
    window.contentPane.add(actionButton("EAST", action = { eastClicks.value++ }), BorderLayout.EAST)
    window.contentPane.add(
        actionButton(
            text = "SOUTH/REMOVE COMPOSE",
            action = {
                window.contentPane.remove(composePanel)
            }
        ),
        BorderLayout.SOUTH
    )

    // JFrameにComposePanelを追加
    window.contentPane.add(composePanel, BorderLayout.CENTER)

    // コンテンツを設定
    composePanel.setContent {
        ComposeContent()
    }

    window.setSize(800, 600)
    window.isVisible = true
}

fun actionButton(text: String, action: () -> Unit): JButton {
    val button = JButton(text)
    button.toolTipText = "Tooltip for $text button."
    button.preferredSize = Dimension(100, 100)
    button.addActionListener { action() }
    return button
}

@Composable
fun ComposeContent() {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Row {
            Counter("West", westClicks)
            Spacer(modifier = Modifier.width(25.dp))
            Counter("North", northClicks)
            Spacer(modifier = Modifier.width(25.dp))
            Counter("East", eastClicks)
        }
    }
}

@Composable
fun Counter(text: String, counter: MutableState<Int>) {
    Surface(
        modifier = Modifier.size(130.dp, 130.dp),
        color = Color(180, 180, 180),
        shape = RoundedCornerShape(4.dp)
    ) {
        Column {
            Box(
                modifier = Modifier.height(30.dp).fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Text(text = "${text}Clicks: ${counter.value}")
            }
            Spacer(modifier = Modifier.height(25.dp))
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Button(onClick = { counter.value++ }) {
                    Text(text = text, color = Color.White)
                }
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="composePanel.setContent { ComposeContent() }"}

<img src="compose-desktop-swing-composepanel.animated.gif" alt="IntegrationWithSwing" preview-src="compose-desktop-swing-composepanel.png" width="799"/>

### 実験的なオフスクリーンレンダリング {id="experimental-off-screen-rendering"}

実験的なモードにより、`ComposePanel`をSwingコンポーネント上に直接描画することが可能になります。
これにより、`ComposePanel`が表示、非表示、またはサイズ変更される際の一時的な描画問題を防ぐことができます。
また、SwingコンポーネントとComposeパネルを組み合わせる際に適切なレイヤリングが可能になり、Swingコンポーネントを`ComposePanel`の上または下に表示できるようになります。
ただし、デフォルトのSkiaレンダリングと比較して、パネルのサイズが大きくなるにつれてパフォーマンスの低下が生じる可能性があります。

このモードは`ComposePanel`コンポーネントにのみ影響します。
現時点では、`ComposeWindow`や`ComposeDialog`に対応する設定はありません。

> オフスクリーンレンダリングは[実験的](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)な機能であり、評価目的でのみ使用してください。
>
{style="warning"}

特定の`ComposePanel`でオフスクリーンレンダリングを有効にするには、作成時に`RenderSettings.SwingGraphics`の値を渡します：

```kotlin
val composePanel = ComposePanel(renderSettings = RenderSettings.SwingGraphics)
```

プロジェクト内のすべての`ComposePanel`でオフスクリーンレンダリングをデフォルトで有効にするには、`compose.swing.render.on.graphics`機能フラグを使用します：

* 起動時にコマンドラインのJVM引数としてフラグを指定する：

    ```shell
    -Dcompose.swing.render.on.graphics=true
    ```
* または、エントリポイントで`System.setProperty()`関数の引数としてフラグを渡す：

    ```kotlin
    fun main() {
        System.setProperty("compose.swing.render.on.graphics", "true")
        ...
    }
    ```

### ポップアップ用の実験的な個別ビュー {id="experimental-separate-views-for-popups"}

ツールチップやドロップダウンメニューなどのポップアップ要素が、初期のcomposableキャンバスやアプリウィンドウによって制限されないことが重要になる場合があります。例えば、composableビューが画面全体を占有していないにもかかわらず、アラートダイアログを表示する必要がある場合などです。

> ポップアップ用の個別ビューやウィンドウの作成は[実験的](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)な機能です。オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。
>
{style="warning"}

デスクトップでポップアップ用の個別ビューまたはウィンドウを作成するには、`compose.layers.type`システムプロパティを設定します。サポートされている値：
* `WINDOW`：`Popup`および`Dialog`コンポーネントを個別の装飾なし（undecorated）ウィンドウとして作成します。
* `COMPONENT`：同じウィンドウ内に`Popup`または`Dialog`を個別のSwingコンポーネントとして作成します。この設定にはオフスクリーンレンダリングが有効になっている必要があります（[実験的なオフスクリーンレンダリング](#experimental-off-screen-rendering)セクションを参照）。また、オフスクリーンレンダリングは`ComposePanel`コンポーネントでのみ機能し、フルウィンドウアプリケーションでは機能しないことに注意してください。

ポップアップやダイアログは、自身の境界の外側には何も描画できない（例えば、最上位コンテナの影など）ことに注意してください。

以下は、`COMPONENT`プロパティを使用するコードの例です：

```kotlin
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.Modifier
import androidx.compose.ui.awt.ComposePanel
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import javax.swing.JFrame
import javax.swing.JLayeredPane
import javax.swing.SwingUtilities
import javax.swing.WindowConstants

@OptIn(ExperimentalComposeUiApi::class)
fun main() = SwingUtilities.invokeLater {
    System.setProperty("compose.swing.render.on.graphics", "true")
    System.setProperty("compose.layers.type", "COMPONENT")

    val window = JFrame()
    window.defaultCloseOperation = WindowConstants.EXIT_ON_CLOSE

    val contentPane = JLayeredPane()
    contentPane.layout = null

    val composePanel = ComposePanel()
    composePanel.setBounds(200, 200, 200, 200)
    composePanel.setContent {
        ComposeContent()
    }
    
    // ダイアログ用にウィンドウ全体を使用
    composePanel.windowContainer = contentPane
    contentPane.add(composePanel)

    window.contentPane.add(contentPane)
    window.setSize(800, 600)
    window.isVisible = true
}

@Composable
fun ComposeContent() {
    Box(Modifier.fillMaxSize().background(Color.Green)) {
        Dialog(onDismissRequest = {}) {
            Box(Modifier.size(100.dp).background(Color.Yellow))
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="@OptIn(ExperimentalComposeUiApi::class) fun main()"}

## Compose MultiplatformアプリケーションでSwingを使用する {id="use-swing-in-a-compose-multiplatform-application"}

`SwingPanel`を使用すると、Compose Multiplatformアプリケーション内でSwingを使用したUIを作成できます。
Swingの`JPanel`を作成するには、`SwingPanel`の`factory`パラメータを使用します：

```kotlin
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.size
import androidx.compose.material.Button
import androidx.compose.material.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.awt.SwingPanel
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.singleWindowApplication
import java.awt.Component
import javax.swing.BoxLayout
import javax.swing.JButton
import javax.swing.JPanel

fun main() = singleWindowApplication(title = "SwingPanel") {
    val counter = remember { mutableStateOf(0) }

    val inc: () -> Unit = { counter.value++ }
    val dec: () -> Unit = { counter.value-- }

    Box(
        modifier = Modifier.fillMaxWidth().height(60.dp).padding(top = 20.dp),
        contentAlignment = Alignment.Center
    ) {
        Text("Counter: ${counter.value}")
    }

    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier.padding(top = 80.dp, bottom = 20.dp)
        ) {
            Button("1. Compose Button: increment", inc)
            Spacer(modifier = Modifier.height(20.dp))

            SwingPanel(
                background = Color.LightGray,
                modifier = Modifier.size(270.dp, 90.dp),
                factory = {
                    JPanel().apply {
                        layout = BoxLayout(this, BoxLayout.Y_AXIS)
                        add(actionButton("1. Swing Button: decrement", dec))
                        add(actionButton("2. Swing Button: decrement", dec))
                        add(actionButton("3. Swing Button: decrement", dec))
                    }
                }
            )

            Spacer(modifier = Modifier.height(20.dp))
            Button("2. Compose Button: increment", inc)
        }
    }
}

@Composable
fun Button(text: String = "", action: (() -> Unit)? = null) {
    Button(
        modifier = Modifier.size(270.dp, 30.dp),
        onClick = { action?.invoke() }
    ) {
        Text(text)
    }
}

fun actionButton(
    text: String,
    action: () -> Unit
): JButton {
    val button = JButton(text)
    button.alignmentX = Component.CENTER_ALIGNMENT
    button.addActionListener { action() }

    return button
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="factory = { JPanel().apply { layout = BoxLayout(this, BoxLayout.Y_AXIS)"}

<img src="compose-desktop-swingpanel.animated.gif" alt="SwingPanel" preview-src="compose-desktop-swingpanel.png" width="600"/>

### Composeの状態が変更されたときにSwingコンポーネントを更新する {id="update-swing-components-when-compose-state-changes"}

Swingコンポーネントを最新の状態に保つには、composableの状態が変更されたとき、またはレイアウトがインフレートされたときに呼び出される`update: (T) -> Unit`コールバックを提供します。
次のコードサンプルは、composableの状態が変化したときに`SwingPanel`内のSwingコンポーネントを更新する方法を示しています：

```kotlin
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.width
import androidx.compose.material.Button
import androidx.compose.material.Text
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.awt.SwingPanel
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.application
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.rememberWindowState
import java.awt.BorderLayout
import javax.swing.JPanel
import javax.swing.JLabel

val swingLabel = JLabel()

fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        state = rememberWindowState(width = 400.dp, height = 200.dp),
        title = "SwingLabel"
    ) {
        val clicks = remember { mutableStateOf(0) }
        Column(
            modifier = Modifier.fillMaxSize().padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            SwingPanel(
                modifier = Modifier.fillMaxWidth().height(40.dp),
                factory = {
                    JPanel().apply {
                        add(swingLabel, BorderLayout.CENTER)
                    }
                },
                update = {
                    swingLabel.text = "SwingLabel clicks: ${clicks.value}"
                }
            )
            Spacer(modifier = Modifier.height(40.dp))
            Row (
                modifier = Modifier.height(40.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Button(onClick = { clicks.value++ }) {
                    Text(text = "Increment")
                }
                Spacer(modifier = Modifier.width(20.dp))
                Button(onClick = { clicks.value-- }) {
                    Text(text = "Decrement")
                }
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="factory = { JPanel().apply { add(swingLabel, BorderLayout.CENTER)} }, update = {"}

<img src="compose-desktop-swinglabel.animated.gif" alt="SwingLabel" preview-src="compose-desktop-swinglabel.png" width="600"/>

### 実験的な相互運用ブレンディング {id="experimental-interop-blending"}

デフォルトでは、`SwingPanel`ラッパーを使用して実装された相互運用ビューは長方形であり、Compose Multiplatformコンポーネントの最前面に重なって表示されます。ポップアップ要素を使いやすくするために、実験的な相互運用ブレンディングのサポートを導入しました。

> 相互運用ブレンディングは[実験的](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)な機能であり、評価目的でのみ使用してください。
>
{style="warning"}

この実験的機能を有効にするには、`compose.interop.blending`システムプロパティを`true`に設定します。
このプロパティは、アプリケーションでComposeコードが実行される前に有効にする必要があるため、`-Dcompose.interop.blending=true`コマンドラインJVM引数で設定するか、エントリポイントで`System.setProperty()`を使用してください：

```kotlin
fun main() {
    System.setProperty("compose.interop.blending", "true")
    ...
}
```

相互運用ブレンディングを有効にすると、以下のユースケースでSwingを活用できます：

* **クリッピング（Clipping）**：長方形の形状に制限されなくなります。`clip`および`shadow`修飾子が`SwingPanel`で正常に機能します。
* **オーバーラッピング（Overlapping）**：`SwingPanel`の上に任意のCompose Multiplatformコンテンツを描画し、通常どおり操作することが可能です。

詳細と既知の制限事項については、[GitHub上の説明](https://github.com/JetBrains/compose-multiplatform-core/pull/915)を参照してください。

## ネストされたSwingとCompose Multiplatformコンポーネントによるレイアウト {id="layout-with-nested-swing-and-compose-multiplatform-components"}

相互運用性により、SwingとCompose Multiplatformを双方向に組み合わせることができます（Compose MultiplatformアプリケーションへのSwingコンポーネントの追加、およびSwingアプリケーションへのCompose Multiplatformコンポーネントの追加）。複数のコンポーネントをネストしてアプローチを自由に組み合わせたい場合も、このシナリオはサポートされています。

次のコードサンプルは、すでに別の`SwingPanel`の内部にある`ComposePanel`に`SwingPanel`を追加し、Swing - Compose Multiplatform - Swing という構造を作成する方法を示しています：

```kotlin
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.runtime.*
import androidx.compose.ui.awt.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.window.*
import androidx.compose.ui.unit.*
import java.awt.BorderLayout
import java.awt.Dimension
import java.awt.Insets
import javax.swing.*
import javax.swing.border.EmptyBorder

val Gray = java.awt.Color(64, 64, 64)
val DarkGray = java.awt.Color(32, 32, 32)
val LightGray = java.awt.Color(210, 210, 210)

data class Item(
    val text: String,
    val icon: ImageVector,
    val color: Color,
    val state: MutableState<Boolean> = mutableStateOf(false)
)
val panelItemsList = listOf(
    Item(text = "Person", icon = Icons.Filled.Person, color = Color(10, 232, 162)),
    Item(text = "Favorite", icon = Icons.Filled.Favorite, color = Color(150, 232, 150)),
    Item(text = "Search", icon = Icons.Filled.Search, color = Color(232, 10, 162)),
    Item(text = "Settings", icon = Icons.Filled.Settings, color = Color(232, 162, 10)),
    Item(text = "Close", icon = Icons.Filled.Close, color = Color(232, 100, 100))
)
val itemSize = 50.dp

fun java.awt.Color.toCompose(): Color {
    return Color(red, green, blue)
}

fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        state = rememberWindowState(width = 500.dp, height = 500.dp),
        title = "Layout"
    ) {
        Column(
            modifier = Modifier.fillMaxSize().background(color = Gray.toCompose()).padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(text = "Compose Area", color = LightGray.toCompose())
            Spacer(modifier = Modifier.height(40.dp))
            SwingPanel(
                background = DarkGray.toCompose(),
                modifier = Modifier.fillMaxSize(),
                factory = {
                    ComposePanel().apply {
                        setContent {
                            Box {
                                SwingPanel(
                                    modifier = Modifier.fillMaxSize(),
                                    factory = { SwingComponent() }
                                )
                                Box (
                                    modifier = Modifier.align(Alignment.TopStart)
                                        .padding(start = 20.dp, top = 80.dp)
                                        .background(color = DarkGray.toCompose())
                                ) {
                                    SwingPanel(
                                        modifier = Modifier.size(itemSize * panelItemsList.size, itemSize),
                                        factory = {
                                            ComposePanel().apply {
                                                setContent {
                                                    ComposeOverlay()
                                                }
                                            }
                                        }
                                    )
                                }
                            }
                        }
                    }
                }
            )
        }
    }
}

fun SwingComponent() : JPanel {
    return JPanel().apply {
        background = DarkGray
        border = EmptyBorder(20, 20, 20, 20)
        layout = BorderLayout()
        add(
            JLabel("TextArea Swing Component").apply {
                foreground = LightGray
                verticalAlignment = SwingConstants.NORTH
                horizontalAlignment = SwingConstants.CENTER
                preferredSize = Dimension(40, 160)
            },
            BorderLayout.NORTH
        )
        add(
            JTextArea().apply {
                background = LightGray
                lineWrap = true
                wrapStyleWord = true
                margin = Insets(10, 10, 10, 10)
                text = "The five boxing wizards jump quickly. " +
                "Crazy Fredrick bought many very exquisite opal jewels. " +
                "Pack my box with five dozen liquor jugs.\n" +
                "Cozy sphinx waves quart jug of bad milk. " +
                "The jay, pig, fox, zebra and my wolves quack!"
            },
            BorderLayout.CENTER
        )
    }
}

@Composable
fun ComposeOverlay() {
    Box(
        modifier = Modifier.fillMaxSize().
            background(color = DarkGray.toCompose()),
        contentAlignment = Alignment.Center
    ) {
        Row(
            modifier = Modifier.background(
                shape = RoundedCornerShape(4.dp),
                color = Color.DarkGray.copy(alpha = 0.5f)
            )
        ) {
            for (item in panelItemsList) {
                SelectableItem(
                    text = item.text,
                    icon = item.icon,
                    color = item.color,
                    selected = item.state
                )
            }
        }
    }
}

@Composable
fun SelectableItem(
    text: String,
    icon: ImageVector,
    color: Color,
    selected: MutableState<Boolean>
) {
    Box(
        modifier = Modifier.size(itemSize)
            .clickable { selected.value = !selected.value },
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier.alpha(if (selected.value) 1.0f else 0.5f),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(modifier = Modifier.size(32.dp), imageVector = icon, contentDescription = null, tint = color)
            Text(text = text, color = Color.White, fontSize = 10.sp)
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="fun SwingComponent() : JPanel { return JPanel().apply {"}

<img src="compose-desktop-swing-layout.animated.gif" alt="Swing layout" preview-src="compose-desktop-swing-layout.png" width="600"/>

## 次のステップ {id="what-s-next"}

[その他のデスクトップ固有のコンポーネント](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)に関するチュートリアルをご覧ください。
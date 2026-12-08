[//]: # (title: UIKit フレームワークとの統合)

<show-structure depth="3"/>

Compose Multiplatform は [UIKit](https://developer.apple.com/documentation/uikit) フレームワークと相互運用可能です。
UIKit アプリケーション内に Compose Multiplatform を埋め込むことも、Compose Multiplatform 内にネイティブの UIKit コンポーネントを埋め込むこともできます。このページでは、UIKit アプリケーション内で Compose Multiplatform を使用する例と、Compose Multiplatform UI 内に UIKit コンポーネントを埋め込む例の両方を提供します。

> SwiftUI との相互運用性については、[SwiftUI フレームワークとの統合](compose-swiftui-integration.md)の記事を参照してください。
>
{style="tip"}

## UIKit アプリケーション内で Compose Multiplatform を使用する {id="use-compose-multiplatform-inside-a-uikit-application"}

UIKit アプリケーション内で Compose Multiplatform を使用するには、任意の[コンテナビューコントローラ](https://developer.apple.com/documentation/uikit/view_controllers)に Compose Multiplatform のコードを追加します。
以下の例では、`UITabBarController` クラス内で Compose Multiplatform を使用しています。

```swift
let composeViewController = Main_iosKt.ComposeOnly()
composeViewController.title = "Compose Multiplatform inside UIKit"

let anotherViewController = UIKitViewController()
anotherViewController.title = "UIKit"

// UITabBarController をセットアップ
let tabBarController = UITabBarController()
tabBarController.viewControllers = [
    // タイトルを設定するために、作成した ViewController を UINavigationController でラップ
    UINavigationController(rootViewController: composeViewController),
    UINavigationController(rootViewController: anotherViewController)
]
tabBarController.tabBar.items?[0].title = "Compose"
tabBarController.tabBar.items?[1].title = "UIKit"
```

このコードにより、アプリケーションは以下のようになります。

![UIKit](uikit.png){width=300}

> Compose Multiplatform のレンダリングでは、高リフレッシュレートを明示的に有効にする必要があります。
> アプリの `Info.plist` ファイルに `CADisableMinimumFrameDurationOnPhone` キーを追加してください。
> これがない場合、アプリは実行時にクラッシュします。
>
{style="note"}

このコードは[サンプルプロジェクト](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/interop/ios-compose-in-uikit)で確認できます。

### コンテンツに合わせて Compose ビューのサイズを調整する {id="size-compose-views-to-fit-their-content"}
<primary-label ref="Experimental"/>

Compose ビューは、`sizeThatFits()` を通じて推奨サイズ（preferred size）をレポートできます。
サイズ調整を別途設定する必要はありません。

このサイズ調整の例では、`main.ios.kt` で定義された Kotlin 関数 `MainComposeView()` を使用します。

```kotlin
fun MainComposeView(): UIView = ComposeUIView {
    Text(
        "This Compose view wraps text to fit the available width",
        modifier = Modifier.fillMaxWidth().padding(16.dp)
    )
}
```

Swift コード側では、[Auto Layout](https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/AutolayoutPG/index.html) でビューの幅に制約を設定し、その幅を `sizeThatFits()` に渡します。
高さには `UIView.noIntrinsicMetric` を使用して Compose がコンテンツから高さを決定できるようにし、返された高さをビューの高さ制約に適用します。

利用可能なスペースやコンテンツが変更された場合は、再度レイアウトパスをスケジュールして再計測し、制約を更新します。
アプリが Compose コンテンツを変更する場合は、Compose が変更を処理した後に `view.setNeedsLayout()` を呼び出します。

```swift
import UIKit

class ComposeContentViewController: UIViewController {
    // Kotlin ファイル用に生成されたブリッジ名を使用
    // 例: main.ios.kt -> Main_iosKt
    private let composeView = Main_iosKt.MainComposeView()
    private var heightConstraint: NSLayoutConstraint!

    override func viewDidLoad() {
        super.viewDidLoad()

        composeView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(composeView)

        // Compose がコンテンツを計測するまでの暫定的な高さ
        heightConstraint = composeView.heightAnchor.constraint(equalToConstant: 1)

        NSLayoutConstraint.activate([
            composeView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            composeView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            composeView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            heightConstraint
        ])
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard composeView.bounds.width > 0 else { return }

        // 初回の結果はフォールバックの可能性があるため、後続のレイアウトパスで再計測する
        let preferredSize = composeView.sizeThatFits(
            CGSize(
                // 固定の高さにする場合は、ここおよびレイアウト制約で幅と高さを入れ替える
                width: composeView.bounds.width,
                height: UIView.noIntrinsicMetric
            )
        )

        if heightConstraint.constant != preferredSize.height {
            heightConstraint.constant = preferredSize.height
            view.setNeedsLayout()
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="override func viewDidLayoutSubviews()"}

> Kotlin 関数が `UIViewController` を返す場合は、コンテナビューコントローラに追加し、
> その `view` に対して `sizeThatFits()` を呼び出します。
>
{style="note"}

## Compose Multiplatform 内で UIKit を使用する {id="use-uikit-inside-compose-multiplatform"}

Compose Multiplatform 内で UIKit 要素を使用するには、使用したい UIKit 要素を Compose Multiplatform の
[UIKitView](https://github.com/JetBrains/compose-multiplatform-core/blob/47c012bfe2d4570fb08432253298b8e2b6e38ade/compose/ui/ui/src/uikitMain/kotlin/androidx/compose/ui/interop/UIKitView.uikit.kt)
に追加します。このコードは純粋に Kotlin のみで記述することも、Swift を併用することもできます。

### マップビュー {id="map-view"}

UIKit の [`MKMapView`](https://developer.apple.com/documentation/mapkit/mkmapview)
コンポーネントを使用して、Compose Multiplatform にマップビューを実装できます。コンポーネントのサイズは、Compose Multiplatform の `Modifier.size()` または `Modifier.fillMaxSize()` 関数を使用して設定します。

```kotlin
UIKitView(
    factory = { MKMapView() },
    modifier = Modifier.size(300.dp),
)
```

このコードにより、アプリケーションは以下のようになります。

![MapView](mapview.png){width=300}

次に、応用例を見てみましょう。このコードは UIKit の [`UITextField`](https://developer.apple.com/documentation/uikit/uitextfield/) を Compose Multiplatform でラップします。

```kotlin
@OptIn(ExperimentalForeignApi::class)
@Composable
fun UseUITextField(modifier: Modifier = Modifier) {
    // Compose 内のテキストの状態を保持
    var message by remember { mutableStateOf("Hello, World!") }

    UIKitView(
        factory = {
            // Compose の状態と連携した UITextField を作成
            val textField = object : UITextField(CGRectMake(0.0, 0.0, 0.0, 0.0)) {
                @ObjCAction
                fun editingChanged() {
                    // UITextField でテキストが変更されたときに Compose の状態を更新
                    message = text ?: ""
                }
            }
            // UITextField 内のテキスト変更リスナーを追加
            textField.addTarget(
                target = textField,
                action = NSSelectorFromString(textField::editingChanged.name),
                forControlEvents = UIControlEventEditingChanged
            )
            textField
        },
        modifier = modifier.fillMaxWidth().height(30.dp),
        update = { textField ->
            // Compose の状態から UITextField のテキストを更新
            textField.text = message
        }
    )
}
```

* `factory` パラメータには、`UITextField` への変更を検出するための `editingChanged()` 関数と `textField.addTarget()` リスナーが含まれています。
* `editingChanged()` 関数には、Objective-C コードと相互運用できるように `@ObjCAction` アノテーションが付与されています。
* `addTarget()` 関数の `action` パラメータは `editingChanged()` 関数の名前を渡し、`UIControlEventEditingChanged` イベントに応じてそれをトリガーします。
* `UIKitView()` の `update` パラメータは、監視可能な message 状態の値が変更されたときに呼び出されます。
* この関数は `UITextField` の `text` 属性を更新し、ユーザーに更新された値が表示されるようにします。

この例のコードは、こちらの[サンプルプロジェクト](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/interop/ios-uikit-in-compose)で確認できます。

### カメラビュー {id="camera-view"}

UIKit の [`AVCaptureSession`](https://developer.apple.com/documentation/avfoundation/avcapturesession)
および [`AVCaptureVideoPreviewLayer`](https://developer.apple.com/documentation/avfoundation/avcapturevideopreviewlayer) コンポーネントを使用して、Compose Multiplatform にカメラビューを実装できます。

これにより、アプリケーションがデバイスのカメラにアクセスし、ライブプレビューを表示できるようになります。

基本的なカメラビューの実装例を以下に示します。

```kotlin
UIKitView(
    factory = {
        val session = AVCaptureSession().apply {
            val device = AVCaptureDevice.defaultDeviceWithMediaType(AVMediaTypeVideo)!!
            val input = AVCaptureDeviceInput.deviceInputWithDevice(device, null)!!
            addInput(input)
        }
        val previewLayer = AVCaptureVideoPreviewLayer(session)
        session.startRunning()

        object : UIView() {
            override fun layoutSubviews() {
                super.layoutSubviews()
                previewLayer.frame = bounds
            }
        }.apply {
            layer.addSublayer(previewLayer)
        }
    },
    modifier = Modifier.size(300.dp)
)
```

次に、応用例を見てみましょう。このコードは写真を撮影し、GPS メタデータを付加して、ネイティブの `UIView` を使用してライブプレビューを表示します。

```kotlin
@OptIn(ExperimentalForeignApi::class)
@Composable
fun RealDeviceCamera(
    camera: AVCaptureDevice,
    onCapture: (picture: PictureData.Camera, image: PlatformStorableImage) -> Unit
) {
    // 写真撮影用の AVCapturePhotoOutput を初期化
    val capturePhotoOutput = remember { AVCapturePhotoOutput() }
    // ...
    // 撮影コールバックを処理するデリゲートを定義: 画像データを処理し、GPS を付加し、onCapture を呼び出す
    val photoCaptureDelegate = remember {
        object : NSObject(), AVCapturePhotoCaptureDelegateProtocol {
            override fun captureOutput(
                output: AVCapturePhotoOutput,
                didFinishProcessingPhoto: AVCapturePhoto,
                error: NSError?
            ) {
                val photoData = didFinishProcessingPhoto.fileDataRepresentation()
                if (photoData != null) {
                    val gps = locationManager.location?.toGps() ?: GpsPosition(0.0, 0.0)
                    val uiImage = UIImage(photoData)
                    onCapture(
                        createCameraPictureData(
                            name = nameAndDescription.name,
                            description = nameAndDescription.description,
                            gps = gps
                        ),
                        IosStorableImage(uiImage)
                    )
                }
                capturePhotoStarted = false
            }
        }
    }
    // ...
    // 写真撮影用の AVCaptureSession をセットアップ
    val captureSession: AVCaptureSession = remember {
        AVCaptureSession().also { captureSession ->
            captureSession.sessionPreset = AVCaptureSessionPresetPhoto
            val captureDeviceInput: AVCaptureDeviceInput =
                deviceInputWithDevice(device = camera, error = null)!!
            captureSession.addInput(captureDeviceInput)
            captureSession.addOutput(capturePhotoOutput)
        }
    }
    // ライブカメラプレビュー用の AVCaptureVideoPreviewLayer をセットアップ
    val cameraPreviewLayer = remember {
        AVCaptureVideoPreviewLayer(session = captureSession)
    }
    // ...
    // ネイティブのカメラプレビューレイヤーを持つネイティブ UIView を作成
    UIKitView(
        modifier = Modifier.fillMaxSize().background(Color.Black),
        factory = {
            val cameraContainer = object: UIView(frame = CGRectZero.readValue()) {
                override fun layoutSubviews() {
                    CATransaction.begin()
                    CATransaction.setValue(true, kCATransactionDisableActions)
                    layer.setFrame(frame)
                    cameraPreviewLayer.setFrame(frame)
                    CATransaction.commit()
                }
            }
            cameraContainer.layer.addSublayer(cameraPreviewLayer)
            cameraPreviewLayer.videoGravity = AVLayerVideoGravityResizeAspectFill
            captureSession.startRunning()
            cameraContainer
        },
    )
    // ...
    // 押されたときに capturePhotoWithSettings コールバックを実行する Compose ボタンを作成
    CircularButton(
        imageVector = IconPhotoCamera,
        modifier = Modifier.align(Alignment.BottomCenter).padding(36.dp),
        enabled = !capturePhotoStarted,
    ) {
        capturePhotoStarted = true
        val photoSettings = AVCapturePhotoSettings.photoSettingsWithFormat(
            format = mapOf(AVVideoCodecKey to AVVideoCodecTypeJPEG)
        )
        if (camera.position == AVCaptureDevicePositionFront) {
            capturePhotoOutput.connectionWithMediaType(AVMediaTypeVideo)
                ?.automaticallyAdjustsVideoMirroring = false
            capturePhotoOutput.connectionWithMediaType(AVMediaTypeVideo)
                ?.videoMirrored = true
        }
        capturePhotoOutput.capturePhotoWithSettings(
            settings = photoSettings,
            delegate = photoCaptureDelegate
        )
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="val capturePhotoOutput = remember { AVCapturePhotoOutput() }"}

`RealDeviceCamera` コンポーザブルは以下のタスクを実行します。

* `AVCaptureSession` と `AVCaptureVideoPreviewLayer` を使用してネイティブカメラプレビューをセットアップします。
* レイアウトの更新を管理し、プレビューレイヤーを埋め込むカスタム `UIView` サブクラスをホストする `UIKitView` を作成します。
* `AVCapturePhotoOutput` を初期化し、写真撮影を処理するデリゲートを設定します。
* 撮影時の GPS 座標を取得するために、（`locationManager` を介して）`CLLocationManager` を使用します。
* 撮影した画像を `UIImage` に変換し、`PlatformStorableImage` としてラップして、名前、説明、GPS 位置などのメタデータを `onCapture` を介して提供します。
* 撮影をトリガーするための円形のコンポーザブルボタンを表示します。
* 自然な自撮り動作に合わせるため、フロントカメラを使用している場合にミラーリング設定を適用します。
* アニメーションを回避するために `CATransaction` を使用して、`layoutSubviews()` 内でプレビューのレイアウトを動的に更新します。

> 実機でテストするには、アプリの `Info.plist` ファイルに `NSCameraUsageDescription` キーを追加する必要があります。
> これがない場合、アプリは実行時にクラッシュします。
>
{style="note"}

この例の完全なコードは、[ImageViewer サンプルプロジェクト](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)で確認できます。

### Web ビュー {id="web-view"}

UIKit の [`WKWebView`](https://developer.apple.com/documentation/webkit/wkwebview)
コンポーネントを使用して、Compose Multiplatform に Web ビューを実装できます。これにより、アプリケーションの UI 内で Web コンテンツを表示し、操作できるようになります。
コンポーネントのサイズは、Compose Multiplatform の `Modifier.size()` または `Modifier.fillMaxSize()` 関数を使用して設定します。

```kotlin
UIKitView(
    factory = {
        WKWebView().apply {
            loadRequest(NSURLRequest(URL = NSURL(string = "https://www.jetbrains.com")))
        }
    },
    modifier = Modifier.size(300.dp)
)
```
次に、応用例を見てみましょう。このコードは、ナビゲーションデリゲートを使用して Web ビューを設定し、Kotlin と JavaScript 間の通信を可能にします。

```kotlin
@Composable
fun WebViewWithDelegate(
    modifier: Modifier = Modifier,
    initialUrl: String = "https://www.jetbrains.com",
    onNavigationChange: (String) -> Unit = {}
) {
    // ナビゲーションイベントをリッスンするデリゲートを作成
    val delegate = remember {
        object : NSObject(), WKNavigationDelegateProtocol {
            override fun webView(
                webView: WKWebView,
                didFinishNavigation: WKNavigation?
            ) {
                // ナビゲーション完了後に現在の URL を更新
                onNavigationChange(webView.URL?.absoluteString ?: "")
            }
        }
    }
    UIKitView(
        modifier = modifier,
        factory = {
            // WKWebView をインスタンス化し、そのデリゲートを設定
            val webView = WKWebView().apply {
                navigationDelegate = delegate
                loadRequest(NSURLRequest(uRL = NSURL(string = initialUrl)))
            }
            webView
        },
        update = { webView ->
            // URL が変更された場合に Web ページを再読み込み
            if (webView.URL?.absoluteString != initialUrl) {
                webView.loadRequest(NSURLRequest(uRL = NSURL(string = initialUrl)))
            }
        }
    )
}
```

`WebViewWithDelegate` コンポーザブルは以下のタスクを実行します。

* `WKNavigationDelegateProtocol` インターフェースを実装する安定したデリゲートオブジェクトを作成します。
  このオブジェクトは Compose の `remember` を使用して再コンポジション間で保持されます。
* `WKWebView` をインスタンス化し、`UIKitView` を使用して埋め込み、保持されたデリゲートを割り当てて設定します。
* `initialUrl` パラメータで指定された初期 Web ページを読み込みます。
* デリゲート経由でナビゲーションの変更を監視し、`onNavigationChange` コールバックを通じて現在の URL を渡します。
* `update` パラメータを使用して要求された URL の変更を監視し、それに応じて Web ページを再読み込みします。

## 次のステップ {id="what-s-next"}

Compose Multiplatform を [SwiftUI フレームワークと統合する](compose-swiftui-integration.md)方法についても確認できます。
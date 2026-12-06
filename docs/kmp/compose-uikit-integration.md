[//]: # (title: 与 UIKit 框架集成)

<show-structure depth="3"/>

Compose Multiplatform 可与 [UIKit](https://developer.apple.com/documentation/uikit) 框架进行互操作。
你既可以将 Compose Multiplatform 嵌入到 UIKit 应用程序中，也可以将原生 UIKit 组件嵌入到 Compose Multiplatform 中。本页面提供了在 UIKit 应用程序中使用 Compose Multiplatform 以及在 Compose Multiplatform UI 中嵌入 UIKit 组件的示例。

> 要了解与 SwiftUI 的互操作性，请参阅[与 SwiftUI 框架集成](compose-swiftui-integration.md)一文。
>
{style="tip"}

## 在 UIKit 应用程序中使用 Compose Multiplatform {id="use-compose-multiplatform-inside-a-uikit-application"}

要在 UIKit 应用程序中使用 Compose Multiplatform，请将 Compose Multiplatform 代码添加到任意[容器视图控制器 (container view controller)](https://developer.apple.com/documentation/uikit/view_controllers) 中。
本示例在 `UITabBarController` 类中使用了 Compose Multiplatform：

```swift
let composeViewController = Main_iosKt.ComposeOnly()
composeViewController.title = "Compose Multiplatform inside UIKit"

let anotherViewController = UIKitViewController()
anotherViewController.title = "UIKit"

// Set up the UITabBarController
let tabBarController = UITabBarController()
tabBarController.viewControllers = [
    // Wrap the created ViewControllers in a UINavigationController to set titles
    UINavigationController(rootViewController: composeViewController),
    UINavigationController(rootViewController: anotherViewController)
]
tabBarController.tabBar.items?[0].title = "Compose"
tabBarController.tabBar.items?[1].title = "UIKit"
```

使用此代码后，你的应用程序外观应如下所示：

![UIKit](uikit.png){width=300}

> Compose Multiplatform 渲染需要显式启用高刷新率：
> 请在应用的 `Info.plist` 文件中添加 `CADisableMinimumFrameDurationOnPhone` 键。
> 如果未添加，应用将在运行时发生崩溃。
>
{style="note"}

在[示例项目](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/interop/ios-compose-in-uikit)中探索此代码。

### 调整 Compose 视图大小以适应其内容 {id="size-compose-views-to-fit-their-content"}
<primary-label ref="Experimental"/>

Compose 视图可以通过 `sizeThatFits()` 报告其首选大小。
你无需单独配置大小调整。

此调整大小示例使用了定义在 `main.ios.kt` 中的 Kotlin 函数 `MainComposeView()`：

```kotlin
fun MainComposeView(): UIView = ComposeUIView {
    Text(
        "This Compose view wraps text to fit the available width",
        modifier = Modifier.fillMaxWidth().padding(16.dp)
    )
}
```

在 Swift 代码中，使用 [Auto Layout](https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/AutolayoutPG/index.html) 约束视图的宽度，并将该宽度传递给 `sizeThatFits()`。
对于高度，请使用 `UIView.noIntrinsicMetric` 让 Compose 根据内容自行确定，然后通过视图的高度约束应用返回的高度。

当可用空间或内容发生变化时，安排另一次布局流程进行再次测量并更新约束。
如果你的应用更改了 Compose 内容，请在 Compose 处理完该更改后调用 `view.setNeedsLayout()`。

```swift
import UIKit

class ComposeContentViewController: UIViewController {
    // Uses the bridge name generated for your Kotlin file
    // for example, main.ios.kt -> Main_iosKt
    private let composeView = Main_iosKt.MainComposeView()
    private var heightConstraint: NSLayoutConstraint!

    override func viewDidLoad() {
        super.viewDidLoad()

        composeView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(composeView)

        // Provisional height until Compose has measured its content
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

        // The initial result may be a fallback; measure again on subsequent layout passes
        let preferredSize = composeView.sizeThatFits(
            CGSize(
                // For a fixed height, swap width and height here and in the layout constraints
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

> 如果你的 Kotlin 函数返回的是 `UIViewController`，请将其添加到容器视图控制器中，并对其 `view` 调用 `sizeThatFits()`。
>
{style="note"}

## 在 Compose Multiplatform 中使用 UIKit {id="use-uikit-inside-compose-multiplatform"}

要在 Compose Multiplatform 中使用 UIKit 元素，请将要使用的 UIKit 元素添加到 Compose Multiplatform 的 [UIKitView](https://github.com/JetBrains/compose-multiplatform-core/blob/47c012bfe2d4570fb08432253298b8e2b6e38ade/compose/ui/ui/src/uikitMain/kotlin/androidx/compose/ui/interop/UIKitView.uikit.kt) 中。你可以纯粹用 Kotlin 编写此代码，也可以同时使用 Swift。

### 地图视图 {id="map-view"}

你可以使用 UIKit 的 [`MKMapView`](https://developer.apple.com/documentation/mapkit/mkmapview) 组件在 Compose Multiplatform 中实现地图视图。使用 Compose Multiplatform 的 `Modifier.size()` 或 `Modifier.fillMaxSize()` 函数设置组件大小：

```kotlin
UIKitView(
    factory = { MKMapView() },
    modifier = Modifier.size(300.dp),
)
```

使用此代码后，你的应用程序外观应如下所示：

![MapView](mapview.png){width=300}

现在，让我们看一个高级示例。以下代码在 Compose Multiplatform 中封装了 UIKit 的 [`UITextField`](https://developer.apple.com/documentation/uikit/uitextfield/)：

```kotlin
@OptIn(ExperimentalForeignApi::class)
@Composable
fun UseUITextField(modifier: Modifier = Modifier) {
    // Holds the state of the text in Compose
    var message by remember { mutableStateOf("Hello, World!") }

    UIKitView(
        factory = {
            // Creates a UITextField integrated with Compose state
            val textField = object : UITextField(CGRectMake(0.0, 0.0, 0.0, 0.0)) {
                @ObjCAction
                fun editingChanged() {
                    // Updates the Compose state when text changes in UITextField
                    message = text ?: ""
                }
            }
            // Adds a listener for text changes within the UITextField
            textField.addTarget(
                target = textField,
                action = NSSelectorFromString(textField::editingChanged.name),
                forControlEvents = UIControlEventEditingChanged
            )
            textField
        },
        modifier = modifier.fillMaxWidth().height(30.dp),
        update = { textField ->
            // Updates UITextField text from Compose state
            textField.text = message
        }
    )
}
```

* `factory` 参数包含 `editingChanged()` 函数和 `textField.addTarget()` 监听器，用于检测对 `UITextField` 的任何更改。
* `editingChanged()` 函数带有 `@ObjCAction` 注解，以便能够与 Objective-C 代码进行互操作。
* `addTarget()` 函数的 `action` 参数传递了 `editingChanged()` 函数的名称，在响应 `UIControlEventEditingChanged` 事件时触发该函数。
* 当可观察的 `message` 状态的值发生改变时，会调用 `UIKitView()` 的 `update` 参数。
* 该函数更新 `UITextField` 的 `text` 属性，以便用户看到更新后的值。

在我们的[示例项目](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/interop/ios-uikit-in-compose)中探索此示例的代码。

### 相机视图 {id="camera-view"}

你可以使用 UIKit 的 [`AVCaptureSession`](https://developer.apple.com/documentation/avfoundation/avcapturesession) 和 [`AVCaptureVideoPreviewLayer`](https://developer.apple.com/documentation/avfoundation/avcapturevideopreviewlayer) 组件在 Compose Multiplatform 中实现相机视图。

这允许你的应用程序访问设备的相机并显示实时预览。

以下是如何实现基本相机视图的示例：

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

现在，让我们看一个高级示例。以下代码拍摄照片、附加 GPS 元数据，并使用原生 `UIView` 显示实时预览：

```kotlin
@OptIn(ExperimentalForeignApi::class)
@Composable
fun RealDeviceCamera(
    camera: AVCaptureDevice,
    onCapture: (picture: PictureData.Camera, image: PlatformStorableImage) -> Unit
) {
    // Initializes AVCapturePhotoOutput for photo capturing
    val capturePhotoOutput = remember { AVCapturePhotoOutput() }
    // ...
    // Defines a delegate to capture callback: process image data, attach GPS, setup onCapture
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
    // Sets up AVCaptureSession for photo capture
    val captureSession: AVCaptureSession = remember {
        AVCaptureSession().also { captureSession ->
            captureSession.sessionPreset = AVCaptureSessionPresetPhoto
            val captureDeviceInput: AVCaptureDeviceInput =
                deviceInputWithDevice(device = camera, error = null)!!
            captureSession.addInput(captureDeviceInput)
            captureSession.addOutput(capturePhotoOutput)
        }
    }
    // Sets up AVCaptureVideoPreviewLayer for the live camera preview
    val cameraPreviewLayer = remember {
        AVCaptureVideoPreviewLayer(session = captureSession)
    }
    // ...
    // Creates a native UIView with the native camera preview layer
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
    // Creates a Compose button that executes the capturePhotoWithSettings callback when pressed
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

`RealDeviceCamera` 可组合项执行以下任务：

* 使用 `AVCaptureSession` 和 `AVCaptureVideoPreviewLayer` 设置原生相机预览。
* 创建一个托管自定义 `UIView` 子类的 `UIKitView`，该子类用于管理布局更新并嵌入预览图层。
* 初始化 `AVCapturePhotoOutput` 并配置代理以处理照片拍摄。
* 使用 `CLLocationManager`（通过 `locationManager`）获取拍摄瞬间的 GPS 坐标。
* 将拍摄的图像转换为 `UIImage`，将其包装为 `PlatformStorableImage`，并通过 `onCapture` 提供名称、描述和 GPS 位置等元数据。
* 显示一个用于触发拍摄的圆形可组合按钮。
* 在使用前置摄像头时应用镜像设置，以匹配自然的自拍效果。
* 在 `layoutSubviews()` 中使用 `CATransaction` 动态更新预览布局以避免产生动画。

> 要在真机上进行测试，你需要在应用的 `Info.plist` 文件中添加 `NSCameraUsageDescription` 键。
> 如果未添加，应用将在运行时发生崩溃。
>
{style="note"}

在 [ImageViewer 示例项目](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)中探索此示例的完整代码。

### Web 视图 {id="web-view"}

你可以使用 UIKit 的 [`WKWebView`](https://developer.apple.com/documentation/webkit/wkwebview) 组件在 Compose Multiplatform 中实现 Web 视图。这允许你的应用程序在 UI 中显示 Web 内容并与之交互。
使用 Compose Multiplatform 的 `Modifier.size()` 或 `Modifier.fillMaxSize()` 函数设置组件大小：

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
现在，让我们看一个高级示例。以下代码配置了带有导航代理的 Web 视图，并允许 Kotlin 与 JavaScript 之间进行通信：

```kotlin
@Composable
fun WebViewWithDelegate(
    modifier: Modifier = Modifier,
    initialUrl: String = "https://www.jetbrains.com",
    onNavigationChange: (String) -> Unit = {}
) {
    // Creates a delegate to listen for navigation events
    val delegate = remember {
        object : NSObject(), WKNavigationDelegateProtocol {
            override fun webView(
                webView: WKWebView,
                didFinishNavigation: WKNavigation?
            ) {
                // Updates the current URL after navigation is complete
                onNavigationChange(webView.URL?.absoluteString ?: "")
            }
        }
    }
    UIKitView(
        modifier = modifier,
        factory = {
            // Instantiates a WKWebView and sets its delegate
            val webView = WKWebView().apply {
                navigationDelegate = delegate
                loadRequest(NSURLRequest(uRL = NSURL(string = initialUrl)))
            }
            webView
        },
        update = { webView ->
            // Reloads the web page if the URL changes
            if (webView.URL?.absoluteString != initialUrl) {
                webView.loadRequest(NSURLRequest(uRL = NSURL(string = initialUrl)))
            }
        }
    )
}
```

`WebViewWithDelegate` 可组合项执行以下任务：

* 创建一个实现了 `WKNavigationDelegateProtocol` 接口的稳定代理对象。使用 Compose 的 `remember` 在重组过程中保持该对象。
* 实例化一个 `WKWebView`，使用 `UIKitView` 将其嵌入，并通过分配已记录的代理来进行配置。
* 加载由 `initialUrl` 参数提供的初始网页。
* 通过代理观察导航变化，并通过 `onNavigationChange` 回调传递当前 URL。
* 使用 `update` 参数观察所请求 URL 的更改，并相应地重新加载网页。

## 后续步骤 {id="what-s-next"}

你还可以了解 Compose Multiplatform [与 SwiftUI 框架集成](compose-swiftui-integration.md)的方式。
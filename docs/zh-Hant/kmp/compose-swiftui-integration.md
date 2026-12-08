[//]: # (title: 與 SwiftUI 架構整合)

<show-structure depth="3"/>

Compose Multiplatform 可與 [SwiftUI](https://developer.apple.com/swiftui/) 架構互通。
你可以將 Compose Multiplatform 嵌入到 SwiftUI 應用程式中，也可以將原生 SwiftUI 元件嵌入到 Compose Multiplatform UI 中。本頁提供了在 SwiftUI 內使用 Compose Multiplatform 以及在 Compose Multiplatform 應用程式內嵌入 SwiftUI 的範例。

> 若要了解與 UIKit 的互通性，請參閱[與 UIKit 架構整合](compose-uikit-integration.md)文章。
>
{style="tip"}

## 在 SwiftUI 應用程式中使用 Compose Multiplatform {id="use-compose-multiplatform-inside-a-swiftui-application"}

若要在 SwiftUI 應用程式中使用 Compose Multiplatform，請建立一個傳回 UIKit 的 [`UIViewController`](https://developer.apple.com/documentation/uikit/uiviewcontroller/) 並包含 Compose Multiplatform 程式碼的 Kotlin 函式 `MainViewController()`：

```kotlin
fun MainViewController(): UIViewController =
    ComposeUIViewController {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("This is Compose code", fontSize = 20.sp)
        }
    }
```

[`ComposeUIViewController()`](https://github.com/JetBrains/compose-multiplatform-core/blob/5b487914cc20df24187f9ddf54534dfec30f6752/compose/ui/ui/src/uikitMain/kotlin/androidx/compose/ui/window/ComposeWindow.uikit.kt) 是一個 Compose Multiplatform 程式庫函式，它接受一個可組合函式作為 `content` 引數。
透過這種方式傳入的函式可以呼叫其他可組合函式，例如 `Text()`。

> Compose Multiplatform 轉譯需要明確啟用高更新率：
> 請將 `CADisableMinimumFrameDurationOnPhone` 金鑰新增至應用程式的 `Info.plist` 檔案中。
> 如果沒有它，應用程式將在執行階段當機。
>
{style="note"}

接下來，你需要一個在 SwiftUI 中表示 Compose Multiplatform 的結構。
建立以下結構，將 `UIViewController` 執行個體轉換為 SwiftUI 檢視：

```swift
struct ComposeViewController: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        return Main_iosKt.MainViewController()
    }

    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {
    }
}
```

現在你可以在其他 SwiftUI 程式碼中使用 `ComposeViewController` 結構。

`Main_iosKt.MainViewController` 是一個產生的名稱。你可以在[與 Swift/Objective-C 互通](https://kotlinlang.org/docs/native-objc-interop.html#top-level-functions-and-properties)頁面深入了解如何從 Swift 存取 Kotlin 程式碼。

最後，你的應用程式外觀應如下所示：

![ComposeView](compose-view.png){width=300}

如需範例，請參閱我們的[範例專案](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/interop/ios-compose-in-swiftui)。

### 調整 Compose 檢視大小以符合其內容 {id="size-compose-views-to-fit-their-content"}
<primary-label ref="Experimental"/>

Compose 檢視可以使用來自 SwiftUI 的尺寸建議（sizing proposal）來測量其內容，並回報其偏好的尺寸。如果該尺寸發生變化，裝載的 `UIView` 會使自身的固有內容大小（intrinsic content size）失效，讓 SwiftUI 能夠重新執行版面配置並套用更新後的尺寸。

針對 `UIViewRepresentable` 範例，在 `main.ios.kt` 中定義一個 Kotlin 函式 `MainComposeView()`：

```kotlin
fun MainComposeView(): UIView = ComposeUIView {
    Text(
        "This Compose view wraps text to fit the available width",
        modifier = Modifier.fillMaxWidth().padding(16.dp)
    )
}
```

#### 在 iOS 16 及更新版本中 {id="on-ios-16-and-later"}

在你的 Swift 程式碼中，將 SwiftUI 的尺寸建議傳遞給 Compose 檢視的 `sizeThatFits()` 方法。
對於 SwiftUI 未指定的尺寸維度，請使用 `UIView.noIntrinsicMetric`。

請使用會包裹所要適應維度的 Compose 內容，例如本節中的 `Text`。
如果你要調整[在 SwiftUI 應用程式中使用 Compose Multiplatform](#use-compose-multiplatform-inside-a-swiftui-application)中的範例，請將其 `Box(Modifier.fillMaxSize())` 替換為此內容。

這個 `UIViewRepresentable` 範例使用了固定寬度以及基於內容的高度。
若要使用固定高度，請使用 `.frame(height: 100)` 並移除 `Modifier.fillMaxWidth()`。

```swift
struct ComposeView: UIViewRepresentable {
    let makeComposeUIView: () -> UIView

    func makeUIView(context: Context) -> UIView {
        makeComposeUIView()
    }

    func updateUIView(_ uiView: UIView, context: Context) {}

    @available(iOS 16.0, *)
    func sizeThatFits(
        _ proposal: ProposedViewSize,
        uiView: UIView,
        context: Context
    ) -> CGSize? {
        uiView.sizeThatFits(
            CGSize(
                // noIntrinsicMetric marks a dimension as unspecified by SwiftUI
                width: proposal.width ?? UIView.noIntrinsicMetric,
                height: proposal.height ?? UIView.noIntrinsicMetric
            )
        )
    }
}

struct ContentView: View {
    var body: some View {
        // Uses the bridge name generated for your Kotlin file
        // for example, main.ios.kt -> Main_iosKt
        ComposeView(makeComposeUIView: { Main_iosKt.MainComposeView() })
            .frame(width: 240)
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="func sizeThatFits(_ proposal: ProposedViewSize, uiView: UIView, context: Context)"}

##### 調整裝載於檢視控制器中內容的大小 {id="size-content-hosted-in-a-view-controller"}

來自[在 SwiftUI 應用程式中使用 Compose Multiplatform](#use-compose-multiplatform-inside-a-swiftui-application)的 `MainViewController()` Kotlin 函式回傳的是 `UIViewController` 而不是 `UIView`。
若要在 iOS 16 及更新版本中調整其內容大小，首先請更新 `main.ios.kt` 中的 `MainViewController()`，使其使用能包裹自身高度的內容：

```kotlin
fun MainViewController(): UIViewController = ComposeUIViewController {
    Text(
        "This Compose view wraps text to fit the available width",
        modifier = Modifier.fillMaxWidth().padding(16.dp)
    )
}
```

在你的 Swift 程式碼中，更新使用 `UIViewControllerRepresentable` 將控制器嵌入到 SwiftUI 的範例中的 `ComposeViewController` 包裝函式。
將 `sizeThatFits(_:uiViewController:context:)` 新增至此包裝器，並將 SwiftUI 的尺寸建議轉發給該控制器的 Compose 檢視：

```swift
struct ComposeViewController: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        // Uses the bridge name generated for your Kotlin file
        // for example, main.ios.kt -> Main_iosKt
        Main_iosKt.MainViewController()
    }

    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}

    @available(iOS 16.0, *)
    func sizeThatFits(
        _ proposal: ProposedViewSize,
        uiViewController: UIViewController,
        context: Context
    ) -> CGSize? {
        uiViewController.view.sizeThatFits(
            CGSize(
                // noIntrinsicMetric marks a dimension as unspecified by SwiftUI
                width: proposal.width ?? UIView.noIntrinsicMetric,
                height: proposal.height ?? UIView.noIntrinsicMetric
            )
        )
    }
}

struct ContentView: View {
    var body: some View {
        ComposeViewController()
            .frame(width: 240)
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="func sizeThatFits(_ proposal: ProposedViewSize, uiViewController: UIViewController,"}

固定寬度會限制文字，SwiftUI 則會使用回報的高度來容納內容。

#### iOS 16 之前版本 {collapsible="true" id="before-ios-16"}

如果你的 SwiftUI 應用程式必須在早於 16 的 iOS 版本上執行，請在 `main.ios.kt` 中回報 `MainComposeView()` 的固有內容大小：

```kotlin
fun MainComposeView(): UIView = ComposeUIView(
    configure = {
        preferredSizeReportingStrategy = PreferredSizeReportingStrategy.IntrinsicContentSize
    }
) {
    Text(
        "This Compose view wraps text to fit the available width",
        modifier = Modifier.fillMaxWidth().padding(16.dp)
    )
}
```

這個範例使用固定寬度，並讓 Compose 內容決定高度。
在你的 Swift 程式碼中，於 `updateUIView()` 內將寬度傳遞給 `sizeThatFits()`，並為 SwiftUI 框架使用相同的寬度。
SwiftUI 會透過 `intrinsicContentSize` 讀取產生的尺寸：

```swift
struct IntrinsicComposeView: UIViewRepresentable {
    let makeComposeUIView: () -> UIView
    let width: CGFloat

    func makeUIView(context: Context) -> UIView {
        makeComposeUIView()
    }

    func updateUIView(_ uiView: UIView, context: Context) {
        _ = uiView.sizeThatFits(
            // noIntrinsicMetric marks a dimension as unspecified by SwiftUI
            CGSize(width: width, height: UIView.noIntrinsicMetric)
        )
    }
}

struct ContentView: View {
    private let width: CGFloat = 240

    var body: some View {
        // Uses the bridge name generated for your Kotlin file
        // for example, main.ios.kt -> Main_iosKt
        IntrinsicComposeView(
            makeComposeUIView: { Main_iosKt.MainComposeView() },
            width: width
        )
        .frame(width: width)
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="uiView.sizeThatFits(CGSize(width: width, height: UIView.noIntrinsicMetric)"}

若要使用固定高度，請在尺寸建議與 SwiftUI 框架中對調寬度與高度。

## 在 Compose Multiplatform 中使用 SwiftUI {id="use-swiftui-inside-compose-multiplatform"}

若要在 Compose Multiplatform 內使用 SwiftUI，請將你的 Swift 程式碼新增至中介的 [`UIViewController`](https://developer.apple.com/documentation/uikit/uiviewcontroller/)。
目前無法直接在 Kotlin 中編寫 SwiftUI 結構。相反地，你必須在 Swift 中編寫它們，並傳遞給 Kotlin 函式。

首先，為你的入口點函式新增一個引數，以建立 `ComposeUIViewController` 組建：

```kotlin
@OptIn(ExperimentalForeignApi::class)
fun ComposeEntryPointWithUIViewController(
    createUIViewController: () -> UIViewController
): UIViewController =
    ComposeUIViewController {
        Column(
            Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.systemBars),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("How to use SwiftUI inside Compose Multiplatform")
            UIKitViewController(
                factory = createUIViewController,
                modifier = Modifier.size(300.dp).border(2.dp, Color.Blue),
            )
        }
    }
```

在你的 Swift 程式碼中，將 `createUIViewController` 傳遞給你的入口點函式。
你可以使用 `UIHostingController` 執行個體來包裝 SwiftUI 檢視：

```swift
Main_iosKt.ComposeEntryPointWithUIViewController(createUIViewController: { () -> UIViewController in
    let swiftUIView = VStack {
        Text("SwiftUI in Compose Multiplatform")
    }
    return UIHostingController(rootView: swiftUIView)
})
```

最後，你的應用程式外觀應如下所示：

![UIView](uiview.png){width=300}

可以在[範例專案](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/interop/ios-swiftui-in-compose)中探索此範例的程式碼。

### 地圖檢視 {id="map-view"}

你可以使用 SwiftUI 的 [`Map`](https://developer.apple.com/documentation/mapkit/map) 元件在 Compose Multiplatform 中實作地圖檢視。這讓你的應用程式能夠顯示具備完整互動性的 SwiftUI 地圖。

對於相同的 [Kotlin 入口點函式](#use-swiftui-inside-compose-multiplatform)，在 Swift 中傳入使用 `UIHostingController` 包裝 `Map` 檢視的 `UIViewController`：

```swift
import SwiftUI
import MapKit

Main_iosKt.ComposeEntryPointWithUIViewController(createUIViewController: {
    let region = Binding.constant(
        MKCoordinateRegion(
            center: CLLocationCoordinate2D(latitude: 37.7749, longitude: -122.4194),
            span: MKCoordinateSpan(latitudeDelta: 0.05, longitudeDelta: 0.05)
        )
    )

    let mapView = Map(coordinateRegion: region)
    return UIHostingController(rootView: mapView)
})
```

現在，讓我們來看一個進階範例。此程式碼為 SwiftUI 地圖新增自訂標記，並允許你從 Swift 更新檢視狀態：

```swift
import SwiftUI
import MapKit

struct AnnotatedMapView: View {
    // Manages map region state
    @State private var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: 51.5074, longitude: -0.1278),
        span: MKCoordinateSpan(latitudeDelta: 0.1, longitudeDelta: 0.1)
    )
    // Displays a map with a custom annotation
    var body: some View {
        Map(coordinateRegion: $region, annotationItems: [Landmark.example]) { landmark in
            MapMarker(coordinate: landmark.coordinate, tint: .blue)
        }
    }
}

struct Landmark: Identifiable {
    let id = UUID()
    let name: String
    let coordinate: CLLocationCoordinate2D

    static let example = Landmark(
        name: "Big Ben",
        coordinate: CLLocationCoordinate2D(latitude: 51.5007, longitude: -0.1246)
    )
}
```

接著你可以將這個帶有標記的地圖包裝在 `UIHostingController` 中，並傳遞給你的 Compose Multiplatform 程式碼：

```swift
Main_iosKt.ComposeEntryPointWithUIViewController(createUIViewController: {
    return UIHostingController(rootView: AnnotatedMapView())
})
```

`AnnotatedMapView` 執行以下任務：

* 定義一個 SwiftUI `Map` 檢視，並將其嵌入名為 `AnnotatedMapView` 的自訂檢視中。
* 使用 `@State` 和 `MKCoordinateRegion` 管理地圖定位的內部狀態，使 Compose Multiplatform 能夠顯示具互動性且感知狀態的地圖。
* 使用符合 `Identifiable` 的靜態 `Landmark` 模型在地圖上顯示 `MapMarker`，這是 SwiftUI 標記所必需的。
* 使用 `annotationItems` 以宣告式方式在地圖上放置自訂標記。
* 將 SwiftUI 元件包裝在 `UIHostingController` 中，然後作為 `UIViewController` 傳遞給 Compose Multiplatform。

### 相機檢視 {id="camera-view"}

你可以使用 SwiftUI 以及包裝在相容於 SwiftUI 元件中的 UIKit [`UIImagePickerController`](https://developer.apple.com/documentation/uikit/uiimagepickercontroller)，在 Compose Multiplatform 中實作相機檢視。這讓你的應用程式能夠啟動系統相機並拍攝相片。

對於相同的 [Kotlin 入口點函式](#use-swiftui-inside-compose-multiplatform)，在 Swift 中使用 `UIImagePickerController` 定義一個基本的 `CameraView`，並使用 `UIHostingController` 嵌入它：

```swift
Main_iosKt.ComposeEntryPointWithUIViewController(createUIViewController: {
    return UIHostingController(rootView: CameraView { image in
        // Handle captured image here
    })
})
```

為了達成此目的，請將 `CameraView` 定義如下：

```swift
import SwiftUI
import UIKit

struct CameraView: UIViewControllerRepresentable {
    let imageHandler: (UIImage) -> Void
    @Environment(\.presentationMode) private var presentationMode

    init(imageHandler: @escaping (UIImage) -> Void) {
        self.imageHandler = imageHandler
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
        picker.sourceType = .camera
        picker.delegate = context.coordinator
        return picker
    }

    func updateUIViewController(_ uiViewController: UIImagePickerController, context: Context) {}

    class Coordinator: NSObject, UINavigationControllerDelegate, UIImagePickerControllerDelegate {
        let parent: CameraView

        init(_ parent: CameraView) {
            self.parent = parent
        }

        func imagePickerController(_ picker: UIImagePickerController,
                                   didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey : Any]) {
            if let image = info[.originalImage] as? UIImage {
                parent.imageHandler(image)
            }
            parent.presentationMode.wrappedValue.dismiss()
        }

        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
            parent.presentationMode.wrappedValue.dismiss()
        }
    }
}
```

現在，讓我們來看一個進階範例。這段程式碼呈現一個相機檢視，並在相同的 SwiftUI 檢視中顯示拍攝影像的縮圖：

```swift
import SwiftUI
import UIKit

struct CameraPreview: View {
    // Controls the camera sheet visibility
    @State private var showCamera = false
    // Stores the captured image
    @State private var capturedImage: UIImage?

    var body: some View {
        VStack {
            if let image = capturedImage {
                // Displays the captured image
                Image(uiImage: image)
                    .resizable()
                    .scaledToFit()
                    .frame(height: 200)
            } else {
                // Shows placeholder text when no image is captured
                Text("No image captured")
            }

            // Adds a button to open the camera
            Button("Open Camera") {
                showCamera = true
            }
            // Presents CameraView as a modal sheet
            .sheet(isPresented: $showCamera) {
                CameraView { image in
                    capturedImage = image
                }
            }
        }
    }
}
```

`CameraPreview` 檢視執行以下任務：

* 當使用者點擊按鈕時，在強制回應 `.sheet` 中呈現 `CameraView`。
* 使用 `@State` 屬性包裝器來儲存並顯示拍攝的影像。
* 嵌入 SwiftUI 的原生 `Image` 檢視以預覽相片。
* 重複使用與之前相同的基於 `UIViewControllerRepresentable` 的 `CameraView`，但更深入地整合到 SwiftUI 狀態系統中。

> 若要在實體裝置上測試，你需要在應用程式的 `Info.plist` 檔案中新增 `NSCameraUsageDescription` 金鑰。
> 如果沒有它，應用程式將在執行階段當機。
>
{style="note"}

### Web 檢視 {id="web-view"}

你可以使用 SwiftUI 透過 `UIViewRepresentable` 包裝 UIKit 的 [`WKWebView`](https://developer.apple.com/documentation/webkit/wkwebview) 元件，在 Compose Multiplatform 中實作 Web 檢視。這讓你可以顯示具有完整原生轉譯效果的嵌入式 Web 內容。

對於相同的 [Kotlin 入口點函式](#use-swiftui-inside-compose-multiplatform)，在 Swift 中定義一個使用 `UIHostingController` 嵌入的基本 `WebView`：

```swift
Main_iosKt.ComposeEntryPointWithUIViewController(createUIViewController: {
    let url = URL(string: "https://www.jetbrains.com")!
    return UIHostingController(rootView: WebView(url: url))
})
```

現在，讓我們來看一個進階範例。此程式碼為 Web 檢視新增導覽追蹤和載入狀態顯示：

```swift
import SwiftUI
import UIKit
import WebKit

struct AdvancedWebView: UIViewRepresentable {
    let url: URL
    @Binding var isLoading: Bool
    @Binding var currentURL: String

    // Creates WKWebView with navigation delegate
    func makeUIView(context: Context) -> WKWebView {
        let webView = WKWebView()
        webView.navigationDelegate = context.coordinator
        webView.load(URLRequest(url: url))
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    // Creates coordinator to handle web navigation events 
    func makeCoordinator() -> Coordinator {
        Coordinator(isLoading: $isLoading, currentURL: $currentURL)
    }

    class Coordinator: NSObject, WKNavigationDelegate {
        @Binding var isLoading: Bool
        @Binding var currentURL: String

        init(isLoading: Binding<Bool>, currentURL: Binding<String>) {
            _isLoading = isLoading
            _currentURL = currentURL
        }

        func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation?) {
            isLoading = true
        }

        // Updates URL and indicates loading has completed
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation?) {
            isLoading = false
            currentURL = webView.url?.absoluteString ?? ""
        }
    }
}
```

在 SwiftUI 檢視中使用方式如下：

```swift
struct WebViewContainer: View {
    // Tracks loading state of web view
    @State private var isLoading = false
    // Tracks current URL displayed
    @State private var currentURL = ""

    var body: some View {
        VStack {
            // Displays loading indicator while loading
            if isLoading {
                ProgressView()
            }
            // Shows current URL
            Text("URL: \(currentURL)")
                .font(.caption)
                .lineLimit(1)
                .truncationMode(.middle)

            // Embeds the advanced web view
            AdvancedWebView(
                url: URL(string: "https://www.jetbrains.com")!,
                isLoading: $isLoading,
                currentURL: $currentURL
            )
        }
    }
}
```

`AdvancedWebView` 和 `WebViewContainer` 執行以下任務：

* 建立帶有自訂導覽代理的 `WKWebView`，以追蹤載入進度和 URL 變更。
* 使用 SwiftUI 的 `@State` 繫結，動態更新 UI 以回應導覽事件。
* 在頁面載入時顯示 `ProgressView` 旋轉指示器。
* 使用 `Text` 元件在檢視頂部顯示目前的 URL。
* 使用 `UIHostingController` 將此元件整合至你的 Compose UI 中。

## 下一步 {id="what-s-next"}

* 了解如何在使用 Compose 轉譯螢幕內容的同時，[利用原生 SwiftUI 導覽實現系統轉譯的 Liquid Glass 效果](ios-liquid-glass.md)。
* 探索 Compose Multiplatform [與 UIKit 架構整合](compose-uikit-integration.md)的方式。
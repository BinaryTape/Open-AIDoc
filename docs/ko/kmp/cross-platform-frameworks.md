<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="cross-platform-frameworks" title="가장 인기 있는 크로스 플랫폼 앱 개발 프레임워크 7선">
<tldr>
    <p>
        이 페이지에서는 7가지 크로스 플랫폼 앱 개발 프레임워크를 비교합니다. Kotlin Multiplatform(Kotlin 기반, Compose Multiplatform을 통한 선택적 UI 공유 지원), Flutter(Dart 기반, 커스텀 UI 렌더링), React Native(JavaScript 기반, 네이티브 UI 컴포넌트 사용), Ionic(웹 기술 기반, 네이티브 컨테이너 내 렌더링), .NET MAUI(C# 및 XAML), Uno Platform(C# 및 XAML, WinUI 호환 API 제공), NativeScript(JavaScript 또는 TypeScript 기반, 네이티브 UI 컴포넌트 사용)를 살펴봅니다.
    </p>
</tldr>
<p>지난 수년간 크로스 플랫폼 앱 개발은 모바일 애플리케이션을 구축하는 가장 인기 있는 방식 중 하나로 자리 잡았습니다.
    크로스 플랫폼(또는 멀티플랫폼) 접근 방식을 사용하면 여러 모바일 플랫폼에서 유사하게 동작하는 앱을 개발할 수 있습니다.</p>
<p>아래 Google 트렌드 차트에서 볼 수 있듯이, 2010년부터 현재까지 이에 대한 관심은 꾸준히 증가해 왔습니다.</p>
<img src="google-trends-cross-platform-new.png"
     alt="크로스 플랫폼 앱 개발에 대한 관심을 보여주는 Google 트렌드 차트" width="700"/>
<p>빠르게 발전하는 <a href="cross-platform-mobile-development.topic">크로스 플랫폼 모바일 개발</a> 기술의 인기가 높아짐에 따라 시장에 다양한 새로운 도구들이 등장했습니다.
    선택할 수 있는 옵션이 많아진 만큼, 자신의 요구사항에 가장 적합한 도구를 선택하는 것이 어려울 수 있습니다.
    적절한 도구를 찾는 데 도움을 드리고자, 최고의 크로스 플랫폼 앱 개발 프레임워크들과 각 프레임워크의 뛰어난 기능들을 정리했습니다.
    이 글의 마지막 부분에서는 비즈니스를 위한 멀티플랫폼 개발 프레임워크를 선택할 때 주목해야 할 몇 가지 핵심 사항도 확인할 수 있습니다.</p>
<chapter title="크로스 플랫폼 앱 개발 프레임워크란 무엇인가요?"
         id="what-is-a-cross-platform-app-development-framework">
    <p>모바일 엔지니어는 크로스 플랫폼 모바일 개발 프레임워크를 사용하여 단일 코드베이스로 Android 및 iOS와 같은 여러 플랫폼에서 네이티브처럼 보이는 애플리케이션을 구축합니다.
        공유 가능한 코드는 네이티브 앱 개발과 비교했을 때 이 방식이 가지는 가장 큰 장점 중 하나입니다.
        단일 코드베이스를 유지하면 각 운영체제별로 코드를 작성할 필요가 없어 시간이 절약되고 개발 프로세스가 가속화됩니다.</p>
</chapter>
<chapter title="인기 있는 크로스 플랫폼 앱 개발 프레임워크"
         id="popular-cross-platform-app-development-frameworks">
    <p>이 목록이 전부는 아니며, 오늘날 시장에는 더 많은 선택지가 존재합니다.
        중요한 점은 모든 사람에게 완벽한 단 하나의 만능 도구는 없다는 사실을 이해하는 것입니다.
        프레임워크의 선택은 특정 프로젝트와 목표, 그리고 글의 마지막 부분에서 다룰 다양한 세부 사항에 따라 크게 달라집니다.</p>
    <p>그럼에도 불구하고 결정을 내리는 데 출발점이 될 수 있도록 크로스 플랫폼 모바일 개발을 위한 최고의 프레임워크 몇 가지를 엄선했습니다.</p>
    <chapter title="Kotlin Multiplatform" id="kotlin-multiplatform">
        <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform(KMP)</a>은 JetBrains가 개발한 오픈 소스 기술로, 네이티브 프로그래밍의 이점을 유지하면서 여러 플랫폼 간에 코드를 공유할 수 있도록 지원합니다. 개발자는 원하는 만큼 코드를 재사용하고, 필요한 경우 네이티브 코드를 작성할 수 있으며, 공유된 Kotlin 코드를 모든 프로젝트에 원활하게 통합할 수 있습니다. 최신 선언형 크로스 플랫폼 UI 프레임워크인 <a
                    href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>과 함께 Kotlin을 사용하면 UI를 포함하여 앱 코드의 최대 100%까지 공유할 수 있습니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            Kotlin.
        </p>
        <p>
            <control>모바일 앱 적용 사례:</control>
            Duolingo, McDonald's, Netflix, Forbes, 9GAG, Cash App, Philips. <a
                href="https://kotlinlang.org/case-studies/?type=multiplatform">Kotlin Multiplatform 도입 사례 더 보기</a>.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>필요에 따라 네이티브 코드를 유지하면서 Android, iOS, 웹, 데스크톱 및 서버 측 전반에서 코드를 재사용할 수 있습니다.</p></li>
            <li><p>Kotlin Multiplatform은 어떤 프로젝트에든 원활하게 통합될 수 있습니다. 개발자는 플랫폼별 API를 활용하면서 네이티브 개발과 크로스 플랫폼 개발의 장점을 모두 극대화할 수 있습니다.</p></li>
            <li><p><a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> 덕분에 개발자는 코드 공유의 완전한 유연성을 확보하고 비즈니스 로직과 UI를 모두 공유할 수 있습니다.
            </p></li>
            <li><p>Android 개발에 이미 Kotlin을 사용하고 있다면 코드베이스에 새로운 언어를 도입할 필요가 없습니다. 기존 Kotlin 코드와 전문 지식을 재사용할 수 있으므로 다른 기술에 비해 Kotlin Multiplatform으로의 마이그레이션 위험이 적습니다.</p></li>
        </list>
        <p>이 크로스 플랫폼 모바일 개발 프레임워크는 목록에서 가장 최신 기술 중 하나이지만 이미 성숙한 커뮤니티를 보유하고 있습니다. 2023년 11월 JetBrains는 이를 안정화(Stable) 버전으로 전환했습니다. Google I/O 2024에서 Google은 <a
                    href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">Android와 iOS 간 비즈니스 로직 공유를 위해 Kotlin Multiplatform을 공식 지원</a>한다고 발표했습니다. 정기적으로 업데이트되는 <a href="get-started.topic">문서</a>와 활발한 커뮤니티 지원 덕분에 궁금한 점에 대한 답을 언제든지 찾을 수 있습니다. 또한, 많은 <a
                    href="https://kotlinlang.org/case-studies/?type=multiplatform">글로벌 기업과 스타트업이 이미 Kotlin Multiplatform을 사용</a>하여 네이티브 수준의 사용자 경험을 제공하는 멀티플랫폼 앱을 개발하고 있습니다.</p>
        <p><a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html"><img
                src="kmp-journey-start.svg" alt="Kotlin Multiplatform 여정 시작하기" width="700"/></a></p>
    </chapter>
    <chapter title="Flutter" id="flutter">
        <p>Google은 2017년 5월 Google I/O에서 Flutter를 프리뷰로 선보였으며, 2018년 12월 안정화 버전 1.0을 출시했습니다(<a href="https://developers.googleblog.com/2018/12/flutter-10-googles-portable-ui-toolkit.html">Flutter 1.0: Google의 포터블 UI 툴킷</a>).
            Flutter를 사용하면 단일 코드베이스로 모바일, 웹 및 데스크톱 앱을 구축할 수 있습니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            Dart.
        </p>
        <p>
            <control>모바일 앱 적용 사례:</control>
            eBay Motors, Alibaba, Google Pay, ByteDance 앱.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>Flutter의 핫 리로드(Hot reload) 기능을 사용하면 코드를 다시 컴파일하지 않고도 코드를 수정하는 즉시 애플리케이션의 변경 사항을 확인할 수 있습니다.</p></li>
            <li><p>Flutter는 개발자가 디지털 경험을 구축할 수 있도록 돕는 디자인 시스템인 Google의 Material Design을 지원합니다. 앱을 빌드할 때 시각적 및 동작 관련 다양한 위젯을 활용할 수 있습니다.</p></li>
            <li><p>Flutter는 웹 브라우저 기술에 의존하지 않으며, 자체 렌더링 엔진을 통해 위젯을 직접 그립니다.</p></li>
        </list>
        <p>Flutter는 전 세계적으로 비교적 활발한 사용자 커뮤니티를 보유하고 있으며 많은 개발자가 널리 사용하고 있습니다.
            <a href="https://insights.stackoverflow.com/trends?tags=flutter%2Creact-native">Stack Overflow Trends</a>에 따르면, 관련 태그의 사용량이 증가하면서 Flutter의 사용 빈도는 꾸준히 상승세를 보이고 있습니다.</p>
        <note>
            <p><a href="kotlin-multiplatform-flutter.md">Kotlin Multiplatform과 Flutter 심층 비교</a>를 통해 두 기술의 장점을 이해하고 크로스 플랫폼 개발에 가장 적합한 방식을 선택해 보세요.</p>
        </note>
    </chapter>
    <chapter title="React Native" id="react-native">
        <p>Facebook(현 Meta)은 2015년 3월에 iOS용 React Native를 오픈 소스로 공개했고(<a href="https://engineering.fb.com/2015/03/26/android/react-native-bringing-modern-web-techniques-to-mobile/">React Native: Bringing modern web techniques to mobile</a>),
            이어서 2015년 9월에 Android 지원을 추가했습니다(<a href="https://engineering.fb.com/2015/09/14/developer-tools/react-native-for-android-how-we-built-the-first-cross-platform-react-native-app/">React Native for Android</a>).
            Facebook의 JavaScript 라이브러리인 React를 기반으로 하며, 개발자가 네이티브로 렌더링되는 크로스 플랫폼 모바일 앱을 구축할 수 있게 해줍니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            JavaScript.
        </p>
        <p>
            <control>모바일 앱 적용 사례:</control>
            React Native는 Microsoft의 Office, Skype, Xbox Game Pass 및 Meta의 Facebook, 데스크톱 Messenger, Oculus 등에 사용되고 있습니다. 자세한 내용은 <a href="https://reactnative.dev/showcase">React Native 쇼케이스</a>에서 확인할 수 있습니다.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>Fast Refresh 기능 덕분에 React 컴포넌트의 변경 사항을 즉시 확인할 수 있습니다.</p></li>
            <li><p>React Native의 장점 중 하나는 UI에 집중한다는 점입니다. React의 기본 요소(primitives)가 네이티브 플랫폼 UI 컴포넌트로 렌더링되므로 맞춤형 반응형 사용자 인터페이스를 구축할 수 있습니다.</p></li>
            <li><p>버전 0.62 이상부터는 모바일 앱 디버거인 Flipper와의 통합이 기본적으로 활성화되어 있습니다. Flipper는 Android, iOS 및 React Native 앱을 디버깅하는 데 사용되며 로그 뷰어, 대화형 레이아웃 인스펙터, 네트워크 인스펙터 등의 도구를 제공합니다.</p></li>
        </list>
        <p>가장 인기 있는 크로스 플랫폼 앱 개발 프레임워크 중 하나인 React Native는 기술 지식을 공유하는 방대하고 탄탄한 개발자 커뮤니티를 갖추고 있습니다. 이 커뮤니티를 통해 프레임워크로 모바일 앱을 구축할 때 필요한 지원을 얻을 수 있습니다.</p>
    </chapter>
    <chapter title="Ionic" id="ionic">
        <p>Ionic은 2013년 말에 첫 알파 버전을 출시하고(<a href="https://ionicframework.com/docs/v1/overview/">Ionic Framework v1 개요</a>), 2015년 5월에 안정화 v1.0을 선보인 오픈 소스 모바일 UI 툴킷입니다. HTML, CSS, JavaScript와 같은 웹 기술을 사용하고 Angular, React, Vue 프레임워크와의 통합을 지원하여 단일 코드베이스로 크로스 플랫폼 모바일 애플리케이션을 구축할 수 있도록 돕습니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            JavaScript.
        </p>
        <p>
            <control>모바일 앱 적용 사례:</control>
            T-Mobile, BBC(Children's 및 Education 앱), EA Games.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>Ionic은 모바일 OS 전용으로 설계된 SaaS UI 프레임워크를 기반으로 하며, 애플리케이션 구축을 위한 다양한 UI 컴포넌트를 제공합니다.</p></li>
            <li><p>Ionic 프레임워크는 Cordova 및 Capacitor 플러그인을 사용하여 카메라, 손전등, GPS, 오디오 레코더 등 기기의 내장 기능에 액세스할 수 있도록 지원합니다.</p></li>
            <li><p>Ionic은 Ionic 애플리케이션 빌드를 위한 필수 도구 역할을 하는 자체 명령줄 인터페이스(Ionic CLI)를 갖추고 있습니다.</p></li>
        </list>
        <p>Ionic Framework 포럼에서는 커뮤니티 회원들이 지식을 교환하고 개발 과정에서 발생하는 어려움을 해결할 수 있도록 서로 돕는 활동이 끊임없이 이루어지고 있습니다.</p>
    </chapter>
    <chapter title=".NET MAUI" id="net-maui">
        <p>.NET Multi-platform App UI(.NET MAUI)는 2022년 5월 23일에 정식 출시(GA)되었으며(<a href="https://devblogs.microsoft.com/dotnet/introducing-dotnet-maui-one-codebase-many-platforms/">.NET MAUI 소개 – 하나의 코드베이스, 다양한 플랫폼</a>), Microsoft가 소유하고 있습니다. 개발자가 C#과 XAML을 사용하여 네이티브 모바일 및 데스크톱 앱을 제작할 수 있도록 지원합니다. .NET MAUI는 Xamarin에서 지원하는 플랫폼용 네이티브 컨트롤을 제공하던 기능 중 하나인 Xamarin.Forms의 발전된 형태입니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            C#, XAML.
        </p>
        <p>
            <control>모바일 앱 적용 사례:</control>
            NBC Sports Next, Escola Agil, Irth Solutions.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>.NET MAUI는 GPS, 가속도계, 배터리 및 네트워크 상태와 같은 네이티브 기기 기능에 액세스할 수 있는 크로스 플랫폼 API를 제공합니다.</p></li>
            <li><p>멀티 타게팅(multi-targeting)을 통해 Android, iOS, macOS 및 Windows를 대상으로 하는 단일 프로젝트 시스템을 지원합니다.</p></li>
            <li><p>.NET 핫 리로드를 지원하므로 앱이 실행되는 동안 관리형 소스 코드를 수정할 수 있습니다.</p></li>
        </list>
        <p>.NET MAUI는 비교적 새로운 프레임워크임에도 불구하고 이미 개발자들 사이에서 주목받고 있으며 Stack Overflow 및 Microsoft Q&amp;A에서 활발한 커뮤니티를 형성하고 있습니다.</p>
    </chapter>
    <chapter title="Uno Platform" id="uno-platform">
        <p>Uno Platform은 C#과 XAML을 사용하는 단일 .NET 코드베이스로부터 모바일, 데스크톱, 임베디드 및 WebAssembly 앱을 구축하기 위한 오픈 소스 기술 스택입니다. WinUI 및 UWP 프로그래밍 모델을 Windows 이외의 플랫폼으로 확장하여 개발자가 기존 기술과 코드를 재사용할 수 있도록 합니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            C#, XAML.
        </p>
        <p>
            <control>앱 적용 사례:</control>
            Toyota 및 Kahua의 마이그레이션된 앱, TradeZero, SkiaSharp 기반 엔터프라이즈 애플리케이션.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>Uno Platform을 사용하면 Android, iOS, WebAssembly(WASM), macOS, Linux, Windows 등 여러 플랫폼에서 단일 UI 및 비즈니스 로직 레이어를 공유하면서 네이티브 플랫폼 기능에 액세스할 수 있습니다. 단일 코드베이스 및 프로젝트 구조를 지원하며, 멀티 타게팅을 활용하여 WinUI 호환 API를 통해 여러 플랫폼에서 동일한 애플리케이션을 실행할 수 있습니다.</p></li>
            <li><p>Uno Platform Studio는 Hot Design이라는 비주얼 디자이너, C# 및 XAML용 Hot Reload, 그리고 AI 코딩 에이전트를 위한 MCP 툴을 제공합니다.</p></li>
        </list>
        <p>Uno Platform은 탄탄한 오픈 소스 커뮤니티를 갖추고 있으며, 특히 이미 .NET 생태계에 투자한 팀을 중심으로 엔터프라이즈 및 업무용(line-of-business) 애플리케이션에 널리 채택되고 있습니다.</p>
    </chapter>
    <chapter title="NativeScript" id="nativescript">
        <p>NativeScript는 2014년 6월 Telerik에서 발표했으며(<a href="https://www.telerik.com/blogs/announcing-nativescript---cross-platform-framework-for-building-native-mobile-applications">NativeScript 발표</a>), 2015년 5월 4일에 첫 번째 안정화 1.0 버전을 출시했습니다(<a href="https://blog.nativescript.org/nativescript-first-public-release/">NativeScript 첫 번째 공개 베타 릴리스</a>). NativeScript를 사용하면 JavaScript 또는 TypeScript처럼 JavaScript로 트랜스파일되는 언어와 Angular, Vue.js 같은 프레임워크를 사용하여 Android 및 iOS 모바일 앱을 구축할 수 있습니다.</p>
        <p>
            <control>프로그래밍 언어:</control>
            JavaScript, TypeScript.
        </p>
        <p>
            <control>모바일 앱 적용 사례:</control>
            Daily Nanny, Strudel, Breethe.
        </p>
        <p>
            <control>주요 기능:</control>
        </p>
        <list>
            <li><p>개발자가 네이티브 Android 및 iOS API에 손쉽게 액세스할 수 있습니다.</p></li>
            <li><p>플랫폼 네이티브 UI를 렌더링합니다. NativeScript로 구축된 앱은 Android 앱 내부에서 웹 콘텐츠를 표시할 수 있게 해주는 Android OS 시스템 컴포넌트인 WebView에 의존하지 않고 네이티브 기기에서 직접 실행됩니다.</p></li>
            <li><p>NativeScript는 다양한 플러그인과 사전 구축된 앱 템플릿을 제공하므로 서드파티 솔루션에 의존할 필요성을 줄여줍니다.</p></li>
        </list>
        <p>NativeScript는 JavaScript 및 Angular와 같이 널리 알려진 웹 기술을 기반으로 하므로 많은 개발자가 이 프레임워크를 선택합니다. 다만 주로 소규모 기업과 스타트업에서 주로 사용되는 편입니다.</p>
    </chapter>
</chapter>
<chapter title="프로젝트에 적합한 크로스 플랫폼 앱 개발 프레임워크를 선택하는 방법은 무엇인가요?"
         id="how-do-you-choose-the-right-cross-platform-app-development-framework-for-your-project">
    <p>앞서 언급한 프레임워크 외에도 다양한 크로스 플랫폼 프레임워크가 존재하며, 시장에는 앞으로도 새로운 도구들이 계속해서 등장할 것입니다. 이처럼 광범위한 선택지 속에서 다음 프로젝트에 적합한 도구를 어떻게 찾을 수 있을까요?
        첫 번째 단계는 프로젝트의 요구사항과 목표를 명확히 이해하고, 개발하려는 미래의 앱이 어떤 모습이어야 하는지 구체적인 청사진을 그리는 것입니다. 그다음 비즈니스에 가장 적합한 프레임워크를 결정할 수 있도록 다음과 같은 중요 요소들을 고려해야 합니다.</p>
    <chapter title="1. 팀의 기술 역량" id="1-the-expertise-of-your-team">
        <p>크로스 플랫폼 모바일 개발 프레임워크마다 기반으로 하는 프로그래밍 언어가 다릅니다.
            프레임워크를 도입하기 전에 해당 프레임워크에 필요한 기술이 무엇인지 확인하고, 모바일 엔지니어링 팀이 이를 다룰 수 있는 충분한 지식과 경험을 갖추고 있는지 점검하세요.</p>
        <p>예를 들어 팀에 숙련된 JavaScript 개발자가 많고 새로운 기술을 도입할 리소스가 부족하다면 React Native와 같이 이 언어를 사용하는 프레임워크를 선택하는 것이 좋습니다.</p>
    </chapter>
    <chapter title="2. 벤더의 신뢰성 및 지원" id="2-vendor-reliability-and-support">
        <p>프레임워크의 유지 관리 주체가 장기적으로 이를 지속해서 지원할 것인지 확신을 갖는 것이 중요합니다. 고려 중인 프레임워크를 개발하고 지원하는 기업에 대해 자세히 알아보고, 해당 프레임워크로 구축된 모바일 앱들을 살펴보세요.</p>
    </chapter>
    <chapter title="3. UI 커스터마이징" id="3-ui-customization">
        <p>향후 출시될 앱에서 사용자 인터페이스가 얼마나 중요한지에 따라 특정 프레임워크를 사용해 UI를 얼마나 쉽게 커스터마이징할 수 있는지 파악해야 할 수 있습니다. 예를 들어, Kotlin Multiplatform은 JetBrains의 최신 선언형 크로스 플랫폼 UI 프레임워크인 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>을 통해 완전한 코드 공유 유연성을 제공합니다. Kotlin과 Jetpack Compose를 기반으로 하며, 개발자가 Android, iOS, 웹 및 데스크톱(JVM 경유) 전반에서 UI를 공유할 수 있도록 지원합니다.</p>
        <p><a href="https://www.jetbrains.com/compose-multiplatform/"><img src="explore-compose.svg"
                                                                           alt="Compose Multiplatform 둘러보기"
                                                                           width="700"/></a></p>
    </chapter>
    <chapter title="4. 프레임워크 성숙도" id="4-framework-maturity">
        <p>도입을 고려 중인 프레임워크의 공개 API와 툴링이 얼마나 자주 변경되는지 확인하세요. 예를 들어, 네이티브 운영체제 컴포넌트의 일부 변경 사항은 내부 크로스 플랫폼 동작을 깨뜨릴 수 있습니다. 모바일 앱 개발 프레임워크로 작업할 때 직면할 수 있는 잠재적 문제를 미리 파악해 두는 것이 좋습니다. GitHub을 둘러보며 프레임워크에 얼마나 많은 버그가 보고되어 있고 이러한 버그가 어떻게 처리되고 있는지 확인하는 것도 좋은 방법입니다.</p>
    </chapter>
    <chapter title="5. 프레임워크 기능" id="5-framework-capabilities">
        <p>각 프레임워크는 고유한 기능과 한계를 가지고 있습니다. 프레임워크가 어떤 기능과 도구를 제공하는지 아는 것은 최적의 솔루션을 식별하는 데 매우 중요합니다. 코드 분석기와 단위 테스트 프레임워크를 지원하는지, 그리고 앱을 얼마나 빠르고 쉽게 빌드, 디버그 및 테스트할 수 있는지 확인해 보세요.</p>
    </chapter>
    <chapter title="6. 보안" id="6-security">
        <p>결제 시스템이 포함된 뱅킹 및 전자상거래 앱과 같이 비즈니스에 핵심적인 모바일 앱을 구축할 때는 보안과 개인정보 보호가 특히 중요합니다. <a
                    href="https://owasp.org/www-project-mobile-top-10/">OWASP Mobile Top 10</a>에 따르면, 모바일 애플리케이션의 가장 치명적인 보안 위험에는 안전하지 않은 데이터 저장소와 인증/인가 문제가 포함됩니다.</p>
        <p>선택한 멀티플랫폼 모바일 개발 프레임워크가 요구되는 수준의 보안을 제공하는지 확인해야 합니다. 이를 확인하는 한 가지 방법은 프레임워크의 공개 이슈 트래커가 있는 경우 보안 관련 티켓들을 살펴보는 것입니다.</p>
    </chapter>
    <chapter title="7. 학습 자료" id="7-educational-materials">
        <p>프레임워크와 관련된 사용 가능한 학습 리소스의 양과 질을 파악하는 것 또한 이를 사용해 작업할 때의 경험이 얼마나 수월할지 이해하는 데 도움이 됩니다. 충실한 공식 <a href="get-started.topic">문서</a>, 온·오프라인 컨퍼런스, 교육 과정이 잘 갖추어져 있다는 것은 필요할 때 제품에 대한 핵심 정보를 충분히 찾을 수 있음을 보여주는 좋은 신호입니다.</p>
        <p>예를 들어 JetBrains에서는 <a href="kmp-learning-resources.md">Kotlin Multiplatform 학습 자료 종합 목록</a>을 정리하여 제공하고 있습니다.</p>
    </chapter>
</chapter>
<chapter title="핵심 요약" id="key-takeaways">
    <p>이러한 요소들을 고려하지 않고서는 자신의 구체적인 요구사항을 가장 잘 충족하는 크로스 플랫폼 모바일 개발 프레임워크를 선택하기 어렵습니다. 향후 애플리케이션의 요구사항을 자세히 살펴보고 다양한 프레임워크의 기능과 비교 분석해 보세요. 이렇게 하면 고품질 앱을 제공하는 데 도움이 되는 최적의 크로스 플랫폼 솔루션을 찾을 수 있을 것입니다.</p>
</chapter>
<chapter title="자주 묻는 질문" id="frequently-asked-questions">
    <p>
        <control>Q: 크로스 플랫폼 앱 개발 프레임워크란 무엇인가요?</control>
    </p>
    <p>A: 크로스 플랫폼 앱 개발 프레임워크는 코드를 공유하여 여러 플랫폼용 앱을 구축하기 위한 도구와 라이브러리 모음입니다. Android, iOS, 데스크톱, 웹과 같은 플랫폼을 지원하는 동시에 필요할 때 플랫폼별 코드를 작성할 수 있도록 지원합니다.</p>
    <p>
        <control>Q: 여러 크로스 플랫폼 앱 개발 프레임워크가 존재하는 이유는 무엇인가요?</control>
    </p>
    <p>A: 프로젝트마다 요구사항이 서로 다르기 때문에 여러 크로스 플랫폼 앱 개발 프레임워크가 존재합니다. 이러한 프레임워크들은 툴링, 지원 플랫폼, 생태계 성숙도 등의 영역에서 차이를 보입니다.</p>
    <p>
        <control>Q: 크로스 플랫폼 앱 개발 프레임워크가 인기를 얻는 요인은 무엇인가요?</control>
    </p>
    <p>A: 강력한 툴링, 명확한 문서, 안정적인 플랫폼 지원, 활발한 커뮤니티를 제공할 때 크로스 플랫폼 앱 개발 프레임워크가 인기를 얻게 됩니다. 또한, 널리 사용되고 정기적으로 유지보수될 때 인기를 지속해서 유지할 가능성이 높습니다.</p>
    <p>
        <control>Q: 크로스 플랫폼 앱 개발 프레임워크는 모바일 앱에만 사용되나요?</control>
    </p>
    <p>A: 아닙니다. 많은 크로스 플랫폼 앱 개발 프레임워크가 주로 모바일 앱에 사용되지만, 아키텍처와 지원 대상에 따라 웹이나 데스크톱과 같은 추가 플랫폼을 지원할 수도 있습니다.</p>
    <p>
        <control>Q: 크로스 플랫폼 앱 개발 프레임워크는 네이티브 플랫폼 기능을 지원하나요?</control>
    </p>
    <p>A: 네. 대부분의 크로스 플랫폼 앱 개발 프레임워크는 플랫폼 API, 플러그인 또는 브리징 메커니즘을 통해 네이티브 플랫폼 기능에 대한 액세스를 제공합니다. 이를 통해 애플리케이션 프레임워크는 공통 코드를 공유하면서도 플랫폼별 기능을 지원할 수 있습니다.</p>
    <p>
        <control>Q: 개발자는 다양한 크로스 플랫폼 앱 개발 프레임워크를 어떻게 평가해야 하나요?</control>
    </p>
    <p>A: 개발자는 플랫폼 지원 범위, 툴링 품질, 생태계 성숙도, 성능 요구사항, 장기적인 유지보수성을 기준으로 크로스 플랫폼 앱 개발 프레임워크를 평가해야 합니다. 또한 각 애플리케이션 프레임워크가 네이티브 API와 얼마나 잘 통합되는지, 팀의 기술 역량 및 워크플로에 얼마나 부합하는지 고려하는 것도 유용합니다.</p>
</chapter>
</topic>
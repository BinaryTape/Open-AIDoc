[//]: # (title: Kotlin/Native 二进制选项)

本页面列出了可用于配置 Kotlin/Native [最终二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)的实用 Kotlin/Native 二进制选项，以及在项目中设置二进制选项的方法。

## 如何启用 {id="how-to-enable"}

你可以在 `gradle.properties` 文件、构建文件中启用二进制选项，或者将其作为编译器实参传入。

### 在 Gradle 属性中 {id="in-gradle-properties"}

你可以在项目的 `gradle.properties` 文件中使用 `kotlin.native.binary` 属性来设置二进制选项。例如：

```none
kotlin.native.binary.latin1Strings=true
```

### 在构建文件中 {id="in-your-build-file"}

你可以在项目的 `build.gradle.kts` 文件中设置二进制选项：

* 使用 `binaryOption` 属性针对特定二进制文件进行设置。例如：

  ```kotlin
  kotlin {
      iosArm64 {
          binaries {
              framework {
                  binaryOption("smallBinary", "true")
              }
          }
      }
  }
  ```

* 在 `freeCompilerArgs` 属性中作为 `-Xbinary=$option=$value` 编译器选项进行设置。例如：

  ```kotlin
  kotlin {
      iosArm64 {
          compilations.configureEach {
              compilerOptions.configure {
                  freeCompilerArgs.add("-Xbinary=smallBinary=true")
              }
          }
      }
  }
  ```

### 在命令行编译器中 {id="in-the-command-line-compiler"}

在执行 [Kotlin/Native 编译器](native-get-started.md#using-the-command-line-compiler)时，你可以直接在命令行中以 `-Xbinary=$option=$value` 的形式传递二进制选项。例如：

```bash
kotlinc-native main.kt -Xbinary=enableSafepointSignposts=true
```

## 二进制选项 {id="binary-options"}

> 本表格并非所有现有选项的详尽列表，仅列出了最值得注意的选项。
>
{style="note"}

<table sticky-header="true">
    <tr>
        <td width="100">选项</td>
        <td width="50">取值</td>
        <td width="150">描述</td>
        <td width="80">状态</td>
    </tr>
    <tr>
        <td><a href="native-improving-compilation-time.md#enable-caches-for-release-binaries"><code>enableReleaseBinaryCache</code></a></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>允许编译器在 release 模式下使用缓存，以牺牲部分编译器优化为代价加快构建速度。</td>
        <td>自 2.4.20 起为实验性功能</td>
    </tr>
    <tr>
        <td><a href="native-objc-interop.md#explicit-parameter-names-in-objective-c-block-types"><code>objcExportBlockExplicitParameterNames</code></a></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>为导出的 Objective-C 头文件中的函数类型添加显式形参名称。</td>
        <td>自 2.2.20 起为实验性功能</td>
    </tr>
    <tr>
        <td><a href="whatsnew2220.md#smaller-binary-size-for-release-binaries"><code>smallBinary</code></a></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>缩减 release 二进制文件的大小。</td>
        <td>自 2.2.20 起为实验性功能</td>
    </tr>
    <tr>
        <td><a href="whatsnew2220.md#support-for-stack-canaries-in-binaries"><code>stackProtector</code></a></td>
        <td>
            <list>
                <li><code>yes</code></li>
                <li><code>strong</code></li>
                <li><code>all</code></li>
                <li><code>no</code>（默认）</li>
            </list>
        </td>
        <td>启用栈金丝雀（stack canaries）：对易受攻击的函数使用 <code>yes</code>，对所有函数使用 <code>all</code>，使用 <code>strong</code> 则采用更强的启发式规则。</td>
        <td>自 2.2.20 起可用</td>
    </tr>
    <tr>
        <td><a href="native-memory-manager.md#disable-allocator-paging"><code>pagedAllocator</code></a></td>
        <td>
            <list>
                <li><code>true</code>（默认）</li>
                <li><code>false</code></li>
            </list>
        </td>
        <td>控制内存分配的分页（缓冲）。当为 <code>false</code> 时，内存分配器按对象分别预留内存。</td>
        <td>自 2.2.0 起为实验性功能</td>
    </tr>
    <tr>
        <td><a href="native-memory-manager.md#enable-support-for-latin-1-strings"><code>latin1Strings</code></a></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>控制对 Latin-1 编码字符串的支持，以减小应用程序二进制文件大小并调节内存消耗。</td>
        <td>自 2.2.0 起为实验性功能</td>
    </tr>
    <tr>
        <td><a href="native-memory-manager.md#track-memory-consumption-on-apple-platforms"><code>mmapTag</code></a></td>
        <td><code>UInt</code></td>
        <td>控制内存标记（memory tagging），这是在 Apple 平台上跟踪内存消耗所必需的。可用取值为 <code>240</code>-<code>255</code>（默认为 <code>246</code>）；<code>0</code> 则禁用标记。</td>
        <td>自 2.2.0 起可用</td>
    </tr>
    <tr>
        <td><code>disableMmap</code></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>控制默认分配器。当为 <code>true</code> 时，使用 <code>malloc</code> 内存分配器而非 <code>mmap</code>。</td>
        <td>自 2.2.0 起可用</td>
    </tr>
    <tr>
        <td><a href="native-memory-manager.md#garbage-collector"><code>gc</code></a></td>
        <td>
            <list>
                <li><code>cms</code>（默认）</li>
                <li><code>pmcs</code></li>
                <li><code>stwms</code></li>
                <li><a href="native-memory-manager.md#disable-garbage-collection"><code>noop</code></a></li>
            </list>
        </td>
        <td>控制垃圾回收行为：
            <list>
                <li><code>cms</code> 使用并发标记与清除（concurrent mark and sweep）</li>
                <li><code>pmcs</code> 使用并行标记并发清除（parallel mark concurrent sweep）</li>
                <li><code>stwms</code> 使用简单的全局暂停标记与清除（simple stop-the-world mark and sweep）</li>
                <li><code>noop</code> 禁用垃圾回收</li>
            </list>
        </td>
        <td>自 2.4.0 起默认使用 <code>cms</code></td>
    </tr>
    <tr>
        <td><a href="native-memory-manager.md#garbage-collector"><code>gcMarkSingleThreaded</code></a></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>禁用垃圾回收标记阶段的并行化。可能会增加大堆上的 GC 暂停时间。</td>
        <td>自 1.7.20 起可用</td>
    </tr>
    <tr>
        <td><a href="native-memory-manager.md#monitor-gc-performance"><code>enableSafepointSignposts</code></a></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code>（默认）</li>
            </list>
        </td>
        <td>启用对项目中 GC 相关暂停的跟踪，以便在 Xcode Instruments 中进行调试。</td>
        <td>自 2.0.20 起可用</td>
    </tr>
    <tr>
        <td><code>preCodegenInlineThreshold</code></td>
        <td><code>UInt</code></td>
        <td>
            <p>配置 Kotlin IR 编译器中的内联优化遍（pass），该过程位于实际代码生成阶段之前（默认禁用）。</p> 
            <p>建议的词元（token，即编译器解析的代码单元）数量为 40。</p>
        </td>
        <td>自 2.1.20 起为实验性功能</td>
    </tr>
    <tr>
        <td><a href="native-arc-integration.md#deinitializers"><code>objcDisposeOnMain</code></a></td>
        <td>
            <list>
                <li><code>true</code>（默认）</li>
                <li><code>false</code></li>
            </list>
        </td>
        <td>控制 Swift/Objective-C 对象的析构。当为 <code>false</code> 时，析构会在专门的 GC 线程而不是主线程上进行。</td>
        <td>自 1.9.0 起可用</td>
    </tr>
    <tr>
        <td><a href="native-arc-integration.md#support-for-background-state-and-app-extensions"><code>appStateTracking</code></a></td>
        <td>
            <list>
                <li><code>enabled</code></li>
                <li><code>disabled</code>（默认）</li>
            </list>
        </td>
        <td>
            <p>控制当应用程序在后台运行时是否基于定时器调用垃圾回收器。</p>
            <p>当为 <code>enabled</code> 时，仅在内存消耗过高时才会调用 GC。</p>
       </td>
        <td>自 1.7.20 起为实验性功能</td>
    </tr>
    <tr>
        <td><code>bundleId</code></td>
        <td>
            <list>
                <li><code>String</code></li>
            </list>
        </td>
        <td>在 <code>Info.plst</code> 文件中设置 bundle ID（<code>CFBundleIdentifier</code>）。</td>
        <td>自 1.7.20 起可用</td>
    </tr>
    <tr>
        <td><code>bundleShortVersionString</code></td>
        <td>
            <list>
                <li><code>String</code></li>
            </list>
        </td>
        <td>在 <code>Info.plst</code> 文件中设置 bundle 短版本号（<code>CFBundleShortVersionString</code>）。</td>
        <td>自 1.7.20 起可用</td>
    </tr>
    <tr>
        <td><code>bundleVersion</code></td>
        <td>
            <list>
                <li><code>String</code></li>
            </list>
        </td>
        <td>在 <code>Info.plst</code> 文件中设置 bundle 版本号（<code>CFBundleVersion</code>）。</td>
        <td>自 1.7.20 起可用</td>
    </tr>
    <tr>
        <td><code>sourceInfoType</code></td>
        <td>
            <list>
                <li><code>libbacktrace</code></li>
                <li><code>coresymbolication</code>（Apple 目标平台）</li>
                <li><code>noop</code>（默认）</li>
            </list>
        </td>
        <td>
            <p>在异常堆栈跟踪中添加文件位置和行号。</p>
            <p><code>coresymbolication</code> 仅适用于 Apple 目标平台，且在调试模式下对 macOS 和 Apple 模拟器默认启用。</p>
        </td>
        <td>自 1.6.20 起为实验性功能</td>
    </tr>
    <!-- <tr>
        <td><code>objcExportReportNameCollisions</code></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code> (default)</li>
            </list>
        </td>
        <td>When <code>enabled</code>, reports warnings in case name collisions occur during Objective-C export.</td>
        <td></td>
    </tr>
    <tr>
        <td><code>objcExportErrorOnNameCollisions</code></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code> (default)</li>
            </list>
        </td>
        <td>When <code>true</code>, issues errors in case name collisions occur during Objective-C export.</td>
        <td></td>
    </tr>
    <tr>
        <td><code>debugCompilationDir</code></td>
        <td><code>String</code></td>
        <td>Specifies the directory path to use for debug information in the compiled binary.</td>
        <td></td>
    </tr>
    <tr>
        <td><code>fixedBlockPageSize</code></td>
        <td><code>UInt</code></td>
        <td>Controls the page size for fixed memory blocks in the memory allocator. Affects memory allocation performance and fragmentation.</td>
        <td></td>
    </tr>
    <tr>
        <td><code>gcMutatorsCooperate</code></td>
        <td>
            <list>
                <li><code>true</code></li>
                <li><code>false</code> (default)</li>
            </list>
        </td>
        <td>Controls cooperation between mutator threads and the garbage collector.</td>
        <td></td>
    </tr>
    <tr>
        <td><code>auxGCThreads</code></td>
        <td><code>UInt</code></td>
        <td>Specifies the number of auxiliary threads to use for garbage collection.</td>
        <td></td>
    </tr>
    <tr>
        <td><code>sanitizer</code></td>
        <td>
            <list>
                <li><code>address</code></li>
                <li><code>thread</code></li>
            </list>
        </td>
        <td>Enables runtime sanitizers for detecting various issues like memory errors, data races, and undefined behavior.</td>
        <td>Experimental</td>
    </tr> -->
</table>

> 有关稳定性级别的详细信息，请参阅[文档](components-stability.md#stability-levels-explained)。
> 
{style="tip"}

## 后续步骤 {id="what-s-next"}

详细了解如何[构建最终原生二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。
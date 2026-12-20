[//]: # (title: 部署)

<show-structure for="chapter" depth="2"/>

<tldr>
<var name="example_name" value="deployment-ktor-plugin"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

在本主题中，我们将概述如何部署 Ktor 应用程序。

> 为简化服务端 Ktor 应用程序的部署流程，可以使用适用于 Gradle 的 [Ktor](https://github.com/ktorio/ktor-build-plugins) 插件，该插件提供以下功能：
> - 构建 fat JAR。
> - 将应用程序 Docker 化。

## Ktor 部署特性 {id="ktor-specifics"}
服务端 Ktor 应用程序的部署流程取决于以下具体情况：
* 是将应用程序作为独立自包含软件包部署，还是在 servlet 容器内部署。
* 使用哪种方式创建和配置服务器。

### 独立自包含应用 vs Servlet 容器 {id="self-contained-vs-servlet"}

Ktor 允许你直接在应用程序中创建并启动带有选定网络[引擎](server-engines.md)（例如 Netty、Jetty 或 Tomcat）的服务器。在这种情况下，引擎是应用程序的一部分。你的应用程序可以控制引擎设置、连接和 SSL 选项。要部署应用程序，可以将其[打包](#packaging)为 fat JAR 或可执行 JVM 应用程序。

与上述方式不同，servlet 容器需要控制应用程序生命周期和连接设置。Ktor 提供了一个专用的 `ServletApplicationEngine` 引擎，用于将应用程序的控制权委托给 servlet 容器。要在 servlet 容器内进行部署，需要生成 [WAR 归档](server-war.md)。

### 配置：代码 vs 配置文件 {id="code-vs-config"}

为部署配置独立自包含的 Ktor 应用程序可能取决于[创建和配置服务器](server-create-and-configure.topic)时所采用的方式：在代码中配置，还是使用[配置文件](server-configuration-file.topic)。例如，[托管服务提供商](#publishing)可能会要求指定用于侦听传入请求的端口。在这种情况下，你需要通过代码或在 `application.conf`/`application.yaml` 中[配置](server-configuration-file.topic)端口。

## 打包 {id="packaging"}

在部署应用程序之前，需要通过以下方式之一对其进行打包：

* **Fat JAR**

  fat JAR 是一种包含所有代码依赖项的可执行 JAR。你可以将其部署到任何支持 fat JAR 的[云服务](#publishing)。如果需要为 GraalVM 生成原生二进制文件，也需要使用 fat JAR。要创建 fat JAR，可以使用适用于 Gradle 的 [Ktor](server-fatjar.md) 插件或适用于 Maven 的 [Assembly](maven-assembly-plugin.md) 插件。

* **可执行 JVM 应用程序**

   可执行 JVM 应用程序是包含代码依赖项和生成的启动脚本的打包应用程序。对于 Gradle，可以使用 [Application](server-packaging.md) 插件来生成应用程序。 

* **WAR**

   [WAR 归档](server-war.md)允许你将应用程序部署在 servlet 容器内，例如 Tomcat 或 Jetty。

* **GraalVM**

   Ktor 服务端应用程序可以使用 [GraalVM](graalvm.md)，以便针对不同平台生成原生映像。

## 容器化 {id="containerizing"}

在打包应用程序（例如打包为可执行 JVM 应用程序或 fat JAR）之后，可以为该应用程序准备 [Docker 镜像](docker.md)。随后可以使用此镜像在 Kubernetes、Swarm 或所需的云服务容器实例上运行应用程序。

## 发布 {id="publishing"}

以下教程展示了如何将 Ktor 应用程序部署到特定的云服务提供商：
* [Google App Engine](google-app-engine.md)
* [Heroku](heroku.md)
* [Dokku](dokku.md)
* [AWS Elastic Beanstalk](elastic-beanstalk.md)

## SSL {id="ssl"}

如果你的 Ktor 服务器位于反向代理（例如 Nginx 或 Apache）之后，或运行在 servlet 容器（Tomcat 或 Jetty）内部，则 SSL 设置由反向代理或 servlet 容器进行管理。如果需要，也可以配置 Ktor 使用 Java KeyStore [直接提供 SSL 服务](server-ssl.md)。

> 请注意，当 Ktor 应用程序部署在 servlet 容器内时，SSL 设置不会生效。
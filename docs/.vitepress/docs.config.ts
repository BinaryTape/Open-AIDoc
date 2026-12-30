import { coilRewriteHref } from "./link-rewrites/coil.link-rewrite";
import { koinRewriteHref } from "./link-rewrites/koin.link-rewrite";
import { kotlinRewriteHref } from "./link-rewrites/kotlin.link-rewrite";
import { koogRewriteHref } from "./link-rewrites/koog.link-rewrite";
import { ktorRewriteHref } from "./link-rewrites/ktor.link-rewrite";
import { kmpRewriteHref } from "./link-rewrites/kmp.link-rewrite";
import { officialSpringAiUrl, springAiRewriteHref } from "./link-rewrites/spring-ai.link-rewrite";
import { DOC_FRAMEWORKS, type DocFramework } from "./doc-frameworks";

export type DocsItemConfig = {
    type: "koin" | "kotlin" | "sqldelight" | "ktor" | "kmp" | "koog" |  "coil" | "spring-ai";
    title: string;
    path: string;
    framework: DocFramework;
    /** Build-time LinkRewrite: map upstream/in-doc hrefs to local routes. */
    rewriteHref?: (env: any, href: string) => string;
    /** A page's address on the official site: where the sidebar links while a language lacks it. */
    officialUrl?: (page: string, suffix?: string) => string;
}
export const DocsTypeConfig: { [key: string]: DocsItemConfig } = {
    koin: {
        type: "koin",
        title: "Koin",
        path: "/koin/",
        framework: DOC_FRAMEWORKS.koin,
        rewriteHref: koinRewriteHref
    },
    kotlin: {
        type: "kotlin",
        title: "Kotlin",
        path: "/kotlin/",
        framework: DOC_FRAMEWORKS.kotlin,
        rewriteHref: kotlinRewriteHref
    },
    ktor: {
        type: "ktor",
        title: "Ktor",
        path: "/ktor/",
        framework: DOC_FRAMEWORKS.ktor,
        rewriteHref: ktorRewriteHref
    },
    sqldelight: {
        type: "sqldelight",
        title: "SQLDelight",
        path: "/sqldelight/",
        framework: DOC_FRAMEWORKS.sqldelight
    },
    kmp: {
        type: "kmp",
        title: "KMP",
        path: "/kmp/",
        framework: DOC_FRAMEWORKS.kmp,
        rewriteHref: kmpRewriteHref
    },
    koog: {
        type: "koog",
        title: "Koog",
        path: "/koog/",
        framework: DOC_FRAMEWORKS.koog,
        rewriteHref: koogRewriteHref
    },
    coil: {
        type: "coil",
        title: "Coil",
        path: "/coil/",
        framework: DOC_FRAMEWORKS.coil,
        rewriteHref: coilRewriteHref
    },
    "spring-ai": {
        type: "spring-ai",
        title: "Spring AI",
        path: "/spring-ai/",
        framework: DOC_FRAMEWORKS["spring-ai"],
        rewriteHref: springAiRewriteHref,
        officialUrl: officialSpringAiUrl
    }
}

export const DOCS_TYPES = Object.keys(DocsTypeConfig)

# ベクトルストア (Vector Stores)

利用可能な `VectorStore` インターフェースの実装は以下のとおりです。

- [Azure AI Search](./azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) のベクトルストア。
- [Apache Cassandra](./apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) のベクトルストア。
- [Amazon Bedrock Knowledge Base](./bedrock-knowledge-base.md) - [Amazon Bedrock Knowledge Bases](https://aws.amazon.com/bedrock/knowledge-bases/) のベクトルストア（類似度検索のみ）。
- [Chroma Vector Store](./chroma.md) - [Chroma](https://www.trychroma.com/) のベクトルストア。
- [Oracle Coherence Vector Store](./coherence.md) - [Oracle Coherence](https://coherence.community/) のベクトルストア。
- [Couchbase Vector Store](./couchbase.md) - [Couchbase](https://www.couchbase.com/) のベクトルストア。
- [Elasticsearch Vector Store](./elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) のベクトルストア。
- [GemFire Vector Store](./gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) のベクトルストア。
- [MariaDB Vector Store](./mariadb.md) - [MariaDB](https://mariadb.com/) のベクトルストア。
- [Milvus Vector Store](./milvus.md) - [Milvus](https://milvus.io/) のベクトルストア。
- [MongoDB Atlas Vector Store](./mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) のベクトルストア。
- [Neo4j Vector Store](./neo4j.md) - [Neo4j](https://neo4j.com/) のベクトルストア。
- [OpenSearch Vector Store](./opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) のベクトルストア。
- [Oracle Vector Store](./oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) のベクトルストア。
- [PgVector Store](./pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) のベクトルストア。
- [Pinecone Vector Store](./pinecone.md) - [Pinecone](https://www.pinecone.io/) のベクトルストア。
- [Qdrant Vector Store](./qdrant.md) - [Qdrant](https://www.qdrant.tech/) のベクトルストア。
- [Redis Vector Store](./redis.md) - [Redis](https://redis.io/) のベクトルストア。
- [Typesense Vector Store](./typesense.md) - [Typesense](https://typesense.org/docs/27.1/api/vector-search.html) のベクトルストア。
- [Weaviate Vector Store](./weaviate.md) - [Weaviate](https://weaviate.io/) のベクトルストア。
- [S3 Vector Store](./s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) のベクトルストア。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - ベクトルストレージのシンプルな実装で、テスト目的のみに適しています。

::: info
Azure Cosmos DB ベクトルストアのサポートは、Azure Cosmos DB チームによってメンテナンスされている外部モジュールとして利用可能です。
詳細については、[azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html) を参照してください。
:::

::: warning
`SimpleVectorStore` 実装は本番環境向けには設計されておらず、テストまたはデモンストレーション目的でのみ使用してください。
:::

今後のリリースで、さらに多くの実装がサポートされる可能性があります。

Spring AI でサポートが必要なベクトルデータベースがある場合は、GitHub で Issue を作成するか、可能であれば実装を含めた Pull Request を送信してください。

各 `VectorStore` 実装の詳細については、本章の各サブセクションを参照してください。
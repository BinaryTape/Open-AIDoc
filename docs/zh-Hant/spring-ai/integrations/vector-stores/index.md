# 向量存放庫 (Vector Stores)

以下是 `VectorStore` 介面的可用實作：

- [Azure AI Search](./azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) 向量存放庫。
- [Apache Cassandra](./apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) 向量存放庫。
- [Amazon Bedrock Knowledge Base](./bedrock-knowledge-base.md) - [Amazon Bedrock Knowledge Bases](https://aws.amazon.com/bedrock/knowledge-bases/) 向量存放庫（僅支援相似度搜尋）。
- [Chroma Vector Store](./chroma.md) - [Chroma](https://www.trychroma.com/) 向量存放庫。
- [Oracle Coherence Vector Store](./coherence.md) - [Oracle Coherence](https://coherence.community/) 向量存放庫。
- [Couchbase Vector Store](./couchbase.md) - [Couchbase](https://www.couchbase.com/) 向量存放庫。
- [Elasticsearch Vector Store](./elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) 向量存放庫。
- [GemFire Vector Store](./gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) 向量存放庫。
- [MariaDB Vector Store](./mariadb.md) - [MariaDB](https://mariadb.com/) 向量存放庫。
- [Milvus Vector Store](./milvus.md) - [Milvus](https://milvus.io/) 向量存放庫。
- [MongoDB Atlas Vector Store](./mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) 向量存放庫。
- [Neo4j Vector Store](./neo4j.md) - [Neo4j](https://neo4j.com/) 向量存放庫。
- [OpenSearch Vector Store](./opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) 向量存放庫。
- [Oracle Vector Store](./oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 向量存放庫。
- [PgVector Store](./pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) 向量存放庫。
- [Pinecone Vector Store](./pinecone.md) - [Pinecone](https://www.pinecone.io/) 向量存放庫。
- [Qdrant Vector Store](./qdrant.md) - [Qdrant](https://www.qdrant.tech/) 向量存放庫。
- [Redis Vector Store](./redis.md) - [Redis](https://redis.io/) 向量存放庫。
- [Typesense Vector Store](./typesense.md) - [Typesense](https://typesense.org/docs/27.1/api/vector-search.html) 向量存放庫。
- [Weaviate Vector Store](./weaviate.md) - [Weaviate](https://weaviate.io/) 向量存放庫。
- [S3 Vector Store](./s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) 向量存放庫。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - 向量儲存的簡易實作，僅適用於測試目的。

::: info
Azure Cosmos DB 向量存放庫支援是以由 Azure Cosmos DB 團隊維護的外部模組形式提供。
詳情請參閱 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。
:::

::: warning
`SimpleVectorStore` 實作並非專為生產環境設計，僅應用於測試或示範目的。
:::

未來的版本可能會支援更多實作。

如果您有希望 Spring AI 支援的向量資料庫，歡迎在 GitHub 上建立 issue 回報，或者更棒的是，提交包含實作的提取要求 (Pull Request)。

關於各個 `VectorStore` 實作的詳細資訊，可以在本章的子章節中找到。
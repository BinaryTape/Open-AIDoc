# 벡터 스토어 (Vector Stores)

다음은 사용할 수 있는 `VectorStore` 인터페이스의 구현체 목록입니다.

- [Azure AI Search](./azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) 벡터 스토어.
- [Apache Cassandra](./apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) 벡터 스토어.
- [Amazon Bedrock Knowledge Base](./bedrock-knowledge-base.md) - [Amazon Bedrock Knowledge Bases](https://aws.amazon.com/bedrock/knowledge-bases/) 벡터 스토어 (유사도 검색만 지원).
- [Chroma Vector Store](./chroma.md) - [Chroma](https://www.trychroma.com/) 벡터 스토어.
- [Oracle Coherence Vector Store](./coherence.md) - [Oracle Coherence](https://coherence.community/) 벡터 스토어.
- [Couchbase Vector Store](./couchbase.md) - [Couchbase](https://www.couchbase.com/) 벡터 스토어.
- [Elasticsearch Vector Store](./elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) 벡터 스토어.
- [GemFire Vector Store](./gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) 벡터 스토어.
- [MariaDB Vector Store](./mariadb.md) - [MariaDB](https://mariadb.com/) 벡터 스토어.
- [Milvus Vector Store](./milvus.md) - [Milvus](https://milvus.io/) 벡터 스토어.
- [MongoDB Atlas Vector Store](./mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) 벡터 스토어.
- [Neo4j Vector Store](./neo4j.md) - [Neo4j](https://neo4j.com/) 벡터 스토어.
- [OpenSearch Vector Store](./opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) 벡터 스토어.
- [Oracle Vector Store](./oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 벡터 스토어.
- [PgVector Store](./pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) 벡터 스토어.
- [Pinecone Vector Store](./pinecone.md) - [Pinecone](https://www.pinecone.io/) 벡터 스토어.
- [Qdrant Vector Store](./qdrant.md) - [Qdrant](https://www.qdrant.tech/) 벡터 스토어.
- [Redis Vector Store](./redis.md) - [Redis](https://redis.io/) 벡터 스토어.
- [Typesense Vector Store](./typesense.md) - [Typesense](https://typesense.org/docs/27.1/api/vector-search.html) 벡터 스토어.
- [Weaviate Vector Store](./weaviate.md) - [Weaviate](https://weaviate.io/) 벡터 스토어.
- [S3 Vector Store](./s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) 벡터 스토어.
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - 테스트 목적으로만 적합한 간단한 벡터 저장소 구현체입니다.

::: info
Azure Cosmos DB 벡터 스토어 지원은 Azure Cosmos DB 팀에서 관리하는 외부 모듈로 제공됩니다.
자세한 내용은 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)을 참조하세요.
:::

::: warning
`SimpleVectorStore` 구현체는 프로덕션 환경에서 사용하도록 설계되지 않았으며, 테스트나 데모 목적으로만 사용해야 합니다.
:::

향후 릴리스에서 더 많은 구현체가 지원될 수 있습니다.

Spring AI에서 지원이 필요한 벡터 데이터베이스가 있다면 GitHub에 이슈를 등록하거나, 직접 구현하여 풀 리퀘스트(Pull Request)를 제출해 주시면 더욱 좋습니다.

각 `VectorStore` 구현체에 대한 자세한 정보는 이 챕터의 하위 섹션에서 확인할 수 있습니다.
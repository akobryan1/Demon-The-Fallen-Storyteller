"use strict";

const { prepareSemanticIndex, getRetrievalStatus } = require("../knowledge-retrieval");

(async () => {
  console.log("Preparing the local semantic index. The ONNX model is downloaded to the per-user cache on first use.");
  const index = await prepareSemanticIndex();
  if (!index) {
    const status = getRetrievalStatus();
    throw new Error(status.error || `Semantic index is unavailable (${status.semantic}).`);
  }
  console.log(`Semantic index ready: ${index.vectors.length} chunks, ${index.dimension} dimensions.`);
  console.log("Knowledge text and query embeddings remained on this machine.");
})().catch((error) => {
  console.error(`Could not prepare semantic index: ${error.message}`);
  process.exitCode = 1;
});

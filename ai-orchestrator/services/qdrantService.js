const axios = require('axios');

const QDRANT_URL = (process.env.QDRANT_URL || 'http://qdrant:6333').trim();
const DEFAULT_COLLECTION = 'nexus_knowledge_base';

/**
 * Ensures that the required vector collection exists in Qdrant
 */
async function ensureCollection(collectionName = DEFAULT_COLLECTION, vectorSize = 768) {
  try {
    const listRes = await axios.get(`${QDRANT_URL}/collections`, { timeout: 3000 });
    const exists = listRes.data.result?.collections?.some(c => c.name === collectionName);

    if (!exists) {
      await axios.put(`${QDRANT_URL}/collections/${collectionName}`, {
        vectors: {
          size: vectorSize,
          distance: 'Cosine'
        }
      });
      console.log(`[Qdrant Service] Created vector collection '${collectionName}'`);
    }
    return true;
  } catch (error) {
    console.warn('[Qdrant Service Warning] Could not connect to Qdrant (will continue gracefully):', error.message);
    return false;
  }
}

/**
 * Upserts a document embedding into Qdrant
 */
async function upsertDocument(id, vector, payload, collectionName = DEFAULT_COLLECTION) {
  try {
    await axios.put(`${QDRANT_URL}/collections/${collectionName}/points`, {
      points: [
        {
          id,
          vector,
          payload
        }
      ]
    }, { timeout: 3000 });
    return true;
  } catch (err) {
    console.warn('[Qdrant Upsert Error]:', err.message);
    return false;
  }
}

/**
 * Searches similar vectors in Qdrant
 */
async function searchSimilar(vector, limit = 3, collectionName = DEFAULT_COLLECTION) {
  try {
    const res = await axios.post(`${QDRANT_URL}/collections/${collectionName}/points/search`, {
      vector,
      limit,
      with_payload: true
    }, { timeout: 3000 });
    return res.data.result || [];
  } catch (err) {
    console.warn('[Qdrant Search Error]:', err.message);
    return [];
  }
}

module.exports = {
  ensureCollection,
  upsertDocument,
  searchSimilar,
  QDRANT_URL
};

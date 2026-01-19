/**
 * MinHash Similarity Algorithm
 * Fast approximate similarity detection using hashing
 *
 * SIMPLE EXPLANATION:
 * Instead of comparing 1000s of words, we create "signatures" (small fingerprints)
 * Then we compare signatures = much faster and still accurate
 */

export class MinHash {
  private numHashes: number;
  private seeds: number[];

  constructor(numHashes: number = 128) {
    this.numHashes = numHashes;
    this.seeds = this.generateSeeds(numHashes);
  }

  /**
   * Generate random seeds for hash functions
   */
  private generateSeeds(count: number): number[] {
    const seeds: number[] = [];
    for (let i = 0; i < count; i++) {
      seeds.push(Math.floor(Math.random() * 1000000));
    }
    return seeds;
  }

  /**
   * Get shingle (word sequence) from text
   * A shingle is a small window of text (e.g., 2-3 words)
   */
  private getShingles(text: string, shingleSize: number = 2): Set<string> {
    const words = text
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 0);
    const shingles = new Set<string>();

    for (let i = 0; i <= words.length - shingleSize; i++) {
      const shingle = words.slice(i, i + shingleSize).join(' ');
      shingles.add(shingle);
    }

    return shingles;
  }

  /**
   * Hash function using seed
   * Simple but effective hash combining seed with value
   */
  private hash(value: string, seed: number): number {
    let hash = seed;
    for (let i = 0; i < value.length; i++) {
      hash = (hash * 31 + value.charCodeAt(i)) % 2147483647;
    }
    return Math.abs(hash);
  }

  /**
   * Get MinHash signature for text
   * Returns array of hash values that represent the document
   */
  getSignature(text: string): number[] {
    const shingles = this.getShingles(text);

    if (shingles.size === 0) {
      // If no shingles, return zeros
      return new Array(this.numHashes).fill(0);
    }

    const signature: number[] = new Array(this.numHashes).fill(Infinity);

    // For each hash function
    for (let i = 0; i < this.numHashes; i++) {
      // For each shingle, compute hash and keep minimum
      shingles.forEach((shingle) => {
        const hashValue = this.hash(shingle, this.seeds[i]);
        signature[i] = Math.min(signature[i], hashValue);
      });
    }

    return signature;
  }

  /**
   * Calculate Jaccard similarity between two signatures
   * Returns value between 0 (completely different) and 1 (identical)
   */
  similarity(sig1: number[], sig2: number[]): number {
    if (sig1.length === 0 || sig2.length === 0) return 0;
    if (sig1.length !== sig2.length) {
      throw new Error('Signatures must have same length');
    }

    let matches = 0;
    for (let i = 0; i < sig1.length; i++) {
      if (sig1[i] === sig2[i]) {
        matches++;
      }
    }

    return matches / sig1.length;
  }
}

/**
 * Vector Database Similarity (Alternative to MinHash)
 * Uses simple cosine similarity on word frequency vectors
 *
 * SIMPLE EXPLANATION:
 * Convert text to numbers (how often each word appears)
 * Compare numbers = similarity score
 */
export class VectorSimilarity {
  /**
   * Extract word frequencies from text
   */
  private getWordFrequencies(text: string): Map<string, number> {
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !this.isStopword(w));

    const frequencies = new Map<string, number>();
    words.forEach((word) => {
      frequencies.set(word, (frequencies.get(word) || 0) + 1);
    });

    return frequencies;
  }

  /**
   * Common words to ignore (stop words)
   */
  private isStopword(word: string): boolean {
    const stopwords = new Set([
      'the',
      'a',
      'an',
      'and',
      'or',
      'but',
      'in',
      'on',
      'at',
      'to',
      'for',
      'of',
      'with',
      'is',
      'are',
      'was',
      'were'
    ]);
    return stopwords.has(word);
  }

  /**
   * Calculate cosine similarity between two texts
   */
  similarity(text1: string, text2: string): number {
    const freq1 = this.getWordFrequencies(text1);
    const freq2 = this.getWordFrequencies(text2);

    // Get all unique words
    const allWords = new Set([...freq1.keys(), ...freq2.keys()]);

    if (allWords.size === 0) return 0;

    // Calculate dot product and magnitudes
    let dotProduct = 0;
    let mag1 = 0;
    let mag2 = 0;

    allWords.forEach((word) => {
      const f1 = freq1.get(word) || 0;
      const f2 = freq2.get(word) || 0;

      dotProduct += f1 * f2;
      mag1 += f1 * f1;
      mag2 += f2 * f2;
    });

    mag1 = Math.sqrt(mag1);
    mag2 = Math.sqrt(mag2);

    if (mag1 === 0 || mag2 === 0) return 0;

    return dotProduct / (mag1 * mag2);
  }
}

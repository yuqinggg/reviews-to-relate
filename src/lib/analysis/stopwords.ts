// Hand-rolled stopword list: common English function words plus a few domain-generic
// terms ("review", "product", "argos", ...) that would otherwise dominate every stage's
// top pain points and drown out actually-useful phrases.
export const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any",
  "are", "aren't", "as", "at", "be", "because", "been", "before", "being", "below",
  "between", "both", "but", "by", "can", "cant", "cannot", "could", "couldn't", "did",
  "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during", "each", "few",
  "for", "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having",
  "he", "her", "here", "hers", "herself", "him", "himself", "his", "how", "i", "i'd",
  "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself",
  "just", "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of", "off",
  "on", "once", "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own",
  "s", "same", "she", "should", "shouldn't", "so", "some", "such", "t", "than", "that",
  "that's", "the", "their", "theirs", "them", "themselves", "then", "there", "these",
  "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to",
  "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're",
  "we've", "were", "weren't", "what", "when", "where", "which", "while", "who", "whom",
  "why", "will", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're",
  "you've", "your", "yours", "yourself", "yourselves",
  // domain-generic terms that would otherwise crowd out specific pain points
  "review", "reviews", "product", "products", "argos", "company", "item", "items",
  "really", "get", "got", "one", "also", "still", "even", "much", "many", "back",
]);

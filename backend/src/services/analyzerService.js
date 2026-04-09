/**
 * Content Category Analyzer
 *
 * Classifies Instagram posts into categories based on hashtags and caption text.
 * Returns distribution data for comparison with global Instagram averages.
 */

const CATEGORIES = {
  fashion_beauty: {
    label: '패션/뷰티',
    labelEn: 'Fashion & Beauty',
    color: '#FF6B9D',
    keywords: [
      'fashion', 'style', 'ootd', 'outfit', 'beauty', 'makeup', 'skincare',
      '패션', '뷰티', '코디', '스타일', '메이크업', '스킨케어', '옷', '룩',
      'luxury', 'designer', 'streetwear', 'aesthetic',
    ],
  },
  food: {
    label: '음식/맛집',
    labelEn: 'Food & Restaurants',
    color: '#FF9F43',
    keywords: [
      'food', 'foodie', 'restaurant', 'cooking', 'recipe', 'cafe', 'coffee',
      '음식', '맛집', '카페', '요리', '먹스타그램', '푸드', '레시피', '디저트',
      'dessert', 'baking', 'foodphotography', 'yummy', 'delicious',
    ],
  },
  travel: {
    label: '여행/풍경',
    labelEn: 'Travel & Scenery',
    color: '#48DBFB',
    keywords: [
      'travel', 'trip', 'vacation', 'wanderlust', 'explore', 'adventure',
      '여행', '여행스타그램', '풍경', '관광', '해외여행', '국내여행', '여행사진',
      'landscape', 'nature', 'sunset', 'beach', 'mountain', 'city',
    ],
  },
  fitness: {
    label: '피트니스/헬스',
    labelEn: 'Fitness & Health',
    color: '#1DD1A1',
    keywords: [
      'fitness', 'gym', 'workout', 'health', 'exercise', 'yoga', 'running',
      '헬스', '운동', '다이어트', '피트니스', '헬스타그램', '요가', '바디프로필',
      'bodybuilding', 'crossfit', 'pilates', 'wellness',
    ],
  },
  lifestyle: {
    label: '라이프스타일',
    labelEn: 'Lifestyle',
    color: '#C8A8E9',
    keywords: [
      'lifestyle', 'life', 'daily', 'everyday', 'home', 'interior', 'vibe',
      '일상', '라이프', '데일리', '인테리어', '홈', '취미', '힐링', '일상스타그램',
      'minimalism', 'productivity', 'selfcare', 'morning',
    ],
  },
  entertainment: {
    label: '엔터테인먼트',
    labelEn: 'Entertainment',
    color: '#FD7272',
    keywords: [
      'music', 'concert', 'movie', 'drama', 'kpop', 'idol', 'celebrity',
      '음악', '콘서트', '영화', '드라마', '아이돌', '케이팝', '연예인',
      'festival', 'show', 'performance', 'gaming', 'esports',
    ],
  },
  art_design: {
    label: '아트/디자인',
    labelEn: 'Art & Design',
    color: '#F8B739',
    keywords: [
      'art', 'design', 'illustration', 'photography', 'creative', 'drawing',
      '아트', '디자인', '그림', '사진', '일러스트', '미술', '작품', '포토그래피',
      'painting', 'graphic', 'digitalart', 'architecture',
    ],
  },
  education: {
    label: '교육/정보',
    labelEn: 'Education & Info',
    color: '#54A0FF',
    keywords: [
      'education', 'study', 'learn', 'knowledge', 'tips', 'howto', 'diy',
      '공부', '교육', '정보', '꿀팁', '독서', '책', '학습', '강의',
      'tutorial', 'guide', 'science', 'tech', 'programming', 'coding',
    ],
  },
  pets: {
    label: '반려동물',
    labelEn: 'Pets',
    color: '#A29BFE',
    keywords: [
      'dog', 'cat', 'pet', 'puppy', 'kitten', 'animal',
      '강아지', '고양이', '반려동물', '펫', '댕댕이', '냥이', '멍스타그램', '냥스타그램',
      'dogsofinstagram', 'catsofinstagram', 'petlover',
    ],
  },
  sports: {
    label: '스포츠',
    labelEn: 'Sports',
    color: '#00D2D3',
    keywords: [
      'sports', 'soccer', 'football', 'basketball', 'baseball', 'tennis',
      '스포츠', '축구', '농구', '야구', '테니스', '골프', '배드민턴',
      'athlete', 'game', 'match', 'champion', 'league',
    ],
  },
};

// Global Instagram content distribution (based on industry research data)
const GLOBAL_DISTRIBUTION = {
  fashion_beauty: 21.5,
  food: 18.2,
  travel: 14.8,
  lifestyle: 11.3,
  entertainment: 9.7,
  fitness: 8.1,
  art_design: 6.4,
  education: 4.2,
  pets: 3.1,
  sports: 2.7,
};

/**
 * Score a single post against all categories.
 */
function scorePost(caption = '', hashtags = []) {
  const text = `${caption} ${hashtags.join(' ')}`.toLowerCase();
  const scores = {};

  for (const [key, category] of Object.entries(CATEGORIES)) {
    scores[key] = 0;
    for (const keyword of category.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        scores[key] += 1;
      }
    }
  }

  return scores;
}

/**
 * Determine the dominant category of a post.
 */
function classifyPost(caption, hashtags) {
  const scores = scorePost(caption, hashtags);
  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a);
  const [topKey, topScore] = sorted[0];
  return topScore > 0 ? topKey : 'lifestyle'; // default fallback
}

/**
 * Analyze an array of Instagram media items.
 * Each item: { caption, hashtags: [] }
 */
function analyzeMedia(mediaItems) {
  const counts = Object.fromEntries(Object.keys(CATEGORIES).map(k => [k, 0]));

  for (const item of mediaItems) {
    const hashtags = extractHashtags(item.caption || '');
    const category = classifyPost(item.caption || '', hashtags);
    counts[category]++;
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

  const userDistribution = {};
  for (const [key, count] of Object.entries(counts)) {
    userDistribution[key] = Math.round((count / total) * 1000) / 10;
  }

  return buildResult(userDistribution);
}

function extractHashtags(text) {
  return (text.match(/#[\w가-힣]+/g) || []).map(h => h.slice(1));
}

function buildResult(userDistribution) {
  const categories = Object.keys(CATEGORIES).map(key => ({
    key,
    label: CATEGORIES[key].label,
    labelEn: CATEGORIES[key].labelEn,
    color: CATEGORIES[key].color,
    userPct: userDistribution[key] || 0,
    globalPct: GLOBAL_DISTRIBUTION[key] || 0,
    // Positive = over-represented in user feed vs global
    diff: Math.round(((userDistribution[key] || 0) - (GLOBAL_DISTRIBUTION[key] || 0)) * 10) / 10,
  }));

  // Sort by user percentage descending
  categories.sort((a, b) => b.userPct - a.userPct);

  // Top 3 dominant categories
  const topCategories = categories.slice(0, 3);

  // Algorithm fingerprint: categories significantly over-represented
  const overRepresented = categories.filter(c => c.diff >= 3).sort((a, b) => b.diff - a.diff);
  const underRepresented = categories.filter(c => c.diff <= -3).sort((a, b) => a.diff - b.diff);

  return {
    categories,
    topCategories,
    overRepresented,
    underRepresented,
    summary: generateSummary(topCategories, overRepresented),
  };
}

function generateSummary(topCategories, overRepresented) {
  if (topCategories.length === 0) return '분석할 게시물이 충분하지 않습니다.';
  const top = topCategories[0].label;
  const over = overRepresented[0]?.label;
  if (over && over !== top) {
    return `당신의 알고리즘은 주로 <strong>${top}</strong> 콘텐츠를 보여주며, 전체 인스타그램 대비 <strong>${over}</strong> 콘텐츠가 특히 많이 노출되고 있습니다.`;
  }
  return `당신의 알고리즘은 주로 <strong>${top}</strong> 콘텐츠를 중심으로 구성되어 있습니다.`;
}

/**
 * Generate realistic demo data for a given username.
 * Seeds randomness based on the username so the same user always gets the same result.
 */
function generateDemoData(username) {
  // Simple deterministic seed from username
  let seed = username.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return Math.abs(seed) / 0xffffffff;
  };

  const keys = Object.keys(CATEGORIES);
  const rawWeights = keys.map(() => rand() * rand()); // skew toward lower values
  const total = rawWeights.reduce((a, b) => a + b, 0);

  const userDistribution = {};
  keys.forEach((key, i) => {
    userDistribution[key] = Math.round((rawWeights[i] / total) * 1000) / 10;
  });

  // Normalize to exactly 100
  const sum = Object.values(userDistribution).reduce((a, b) => a + b, 0);
  const diff = 100 - sum;
  userDistribution[keys[0]] = Math.round((userDistribution[keys[0]] + diff) * 10) / 10;

  return buildResult(userDistribution);
}

module.exports = { analyzeMedia, generateDemoData, CATEGORIES, GLOBAL_DISTRIBUTION };

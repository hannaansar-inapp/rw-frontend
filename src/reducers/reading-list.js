import {
  READING_LIST_ADDED,
  READING_LIST_REMOVED,
  ARTICLE_PAGE_UNLOADED,
  HOME_PAGE_UNLOADED,
  SET_PAGE
} from '../constants/actionTypes';

const defaultState = {
  articles: [],
  articlesCount: 0,
  currentPage: 0,
  announcement: ''
};

export default (state = defaultState, action) => {
  switch (action.type) {
    case READING_LIST_ADDED:
      // On error, leave state unchanged and surface error
      if (action.error) {
        return {
          ...state,
          announcement: ''
        };
      }
      // On success, add article to list (avoid duplicates)
      const article = action.payload && action.payload.article;
      if (!article) return state;
      const alreadyInList = state.articles.find(a => a.slug === article.slug);
      return {
        ...state,
        articles: alreadyInList
          ? state.articles
          : [article, ...state.articles],
        articlesCount: alreadyInList
          ? state.articlesCount
          : state.articlesCount + 1,
        announcement: 'Saved'
      };
    case READING_LIST_REMOVED:
      // On error, leave state unchanged and surface error
      if (action.error) {
        return {
          ...state,
          announcement: ''
        };
      }
      // On success, remove article from list (only if it exists)
      const slug = action.payload && action.payload.slug;
      if (!slug) return state;
      const found = state.articles.find(a => a.slug === slug);
      if (!found) return state;
      return {
        ...state,
        articles: state.articles.filter(a => a.slug !== slug),
        articlesCount: state.articlesCount - 1,
        announcement: 'Save for later'
      };
    case SET_PAGE:
      return {
        ...state,
        articles: action.payload.articles,
        articlesCount: action.payload.articlesCount,
        currentPage: action.page
      };
    case ARTICLE_PAGE_UNLOADED:
    case HOME_PAGE_UNLOADED:
      return defaultState;
    default:
      return state;
  }
};
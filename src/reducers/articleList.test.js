import articleList from './articleList';
import {
  READING_LIST_ADDED,
  READING_LIST_REMOVED,
  ARTICLE_FAVORITED,
  ARTICLE_UNFAVORITED,
  SET_PAGE,
  HOME_PAGE_LOADED,
  HOME_PAGE_UNLOADED
} from '../constants/actionTypes';

describe('articleList reducer', () => {
  const sampleArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test',
    inReadingList: false,
    favorited: false,
    favoritesCount: 0
  };

  const sampleArticleInList = {
    ...sampleArticle,
    inReadingList: true
  };

  const initialState = {
    articles: [sampleArticle],
    articlesCount: 1,
    currentPage: 0
  };

  it('returns empty state when no action type matches', () => {
    expect(articleList(undefined, { type: '' })).toEqual({});
  });

  it('returns empty state on HOME_PAGE_UNLOADED', () => {
    expect(articleList(initialState, { type: HOME_PAGE_UNLOADED })).toEqual({});
  });

  it('marks article inReadingList=true on READING_LIST_ADDED', () => {
    const action = {
      type: READING_LIST_ADDED,
      payload: { article: sampleArticleInList }
    };
    const result = articleList(initialState, action);
    expect(result.articles[0].inReadingList).toBe(true);
  });

  it('marks article inReadingList=false on READING_LIST_REMOVED', () => {
    const state = {
      ...initialState,
      articles: [sampleArticleInList]
    };
    const action = {
      type: READING_LIST_REMOVED,
      payload: { slug: 'test-article' }
    };
    const result = articleList(state, action);
    expect(result.articles[0].inReadingList).toBe(false);
  });

  it('leaves state unchanged on READING_LIST_ADDED error', () => {
    const state = {
      ...initialState,
      articles: [sampleArticle]
    };
    const action = {
      type: READING_LIST_ADDED,
      error: true,
      payload: { errors: { message: 'Failed to save' } }
    };
    const result = articleList(state, action);
    expect(result).toEqual(state);
    expect(result.articles[0].inReadingList).toBe(false);
  });

  it('leaves state unchanged on READING_LIST_REMOVED error', () => {
    const state = {
      ...initialState,
      articles: [sampleArticleInList]
    };
    const action = {
      type: READING_LIST_REMOVED,
      error: true,
      payload: { errors: { message: 'Failed to remove' } }
    };
    const result = articleList(state, action);
    expect(result).toEqual(state);
    expect(result.articles[0].inReadingList).toBe(true);
  });

  it('updates favorited state on ARTICLE_FAVORITED', () => {
    const action = {
      type: ARTICLE_FAVORITED,
      payload: {
        article: {
          ...sampleArticle,
          favorited: true,
          favoritesCount: 1
        }
      }
    };
    const result = articleList(initialState, action);
    expect(result.articles[0].favorited).toBe(true);
    expect(result.articles[0].favoritesCount).toBe(1);
  });

  it('sets articles and page on SET_PAGE', () => {
    const action = {
      type: SET_PAGE,
      payload: { articles: [sampleArticle], articlesCount: 1 },
      page: 1
    };
    const result = articleList({}, action);
    expect(result.articles).toHaveLength(1);
    expect(result.articlesCount).toBe(1);
    expect(result.currentPage).toBe(1);
  });
});

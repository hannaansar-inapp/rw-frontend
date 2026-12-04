import readingList from './reading-list';
import {
  READING_LIST_ADDED,
  READING_LIST_REMOVED,
  SET_PAGE,
  ARTICLE_PAGE_UNLOADED,
  HOME_PAGE_UNLOADED
} from '../constants/actionTypes';

describe('reading-list reducer', () => {
  const defaultState = {
    articles: [],
    articlesCount: 0,
    currentPage: 0,
    announcement: ''
  };

  const sampleArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test',
    inReadingList: true
  };

  it('returns default state when no action type matches', () => {
    expect(readingList(undefined, { type: '' })).toEqual(defaultState);
  });

  it('returns default state on ARTICLE_PAGE_UNLOADED', () => {
    const state = {
      articles: [sampleArticle],
      articlesCount: 1,
      currentPage: 3,
      announcement: 'Saved'
    };
    expect(readingList(state, { type: ARTICLE_PAGE_UNLOADED })).toEqual(defaultState);
  });

  it('returns default state on HOME_PAGE_UNLOADED', () => {
    const state = {
      articles: [sampleArticle],
      articlesCount: 1,
      currentPage: 3,
      announcement: 'Saved'
    };
    expect(readingList(state, { type: HOME_PAGE_UNLOADED })).toEqual(defaultState);
  });

  it('adds an article on READING_LIST_ADDED', () => {
    const state = { ...defaultState };
    const action = {
      type: READING_LIST_ADDED,
      payload: { article: sampleArticle }
    };
    const result = readingList(state, action);
    expect(result.articles).toHaveLength(1);
    expect(result.articles[0].slug).toBe('test-article');
    expect(result.articlesCount).toBe(1);
    expect(result.announcement).toBe('Saved');
  });

  it('does not duplicate on READING_LIST_ADDED when article already in list', () => {
    const state = {
      articles: [sampleArticle],
      articlesCount: 1,
      currentPage: 0,
      announcement: ''
    };
    const action = {
      type: READING_LIST_ADDED,
      payload: { article: sampleArticle }
    };
    const result = readingList(state, action);
    expect(result.articles).toHaveLength(1);
    expect(result.articlesCount).toBe(1);
    expect(result.announcement).toBe('Saved');
  });

  it('clears pending and announcement on READING_LIST_ADDED error', () => {
    const state = {
      articles: [],
      articlesCount: 0,
      currentPage: 0,
      announcement: 'Saving...'
    };
    const action = {
      type: READING_LIST_ADDED,
      error: true,
      payload: null
    };
    const result = readingList(state, action);
    expect(result.articles).toEqual(state.articles);
    expect(result.announcement).toBe('');
  });

  it('removes an article on READING_LIST_REMOVED', () => {
    const state = {
      articles: [sampleArticle],
      articlesCount: 1,
      currentPage: 0,
      announcement: ''
    };
    const action = {
      type: READING_LIST_REMOVED,
      payload: { slug: 'test-article' }
    };
    const result = readingList(state, action);
    expect(result.articles).toHaveLength(0);
    expect(result.articlesCount).toBe(0);
    expect(result.announcement).toBe('Save for later');
  });

  it('clears announcement on READING_LIST_REMOVED error', () => {
    const state = {
      articles: [sampleArticle],
      articlesCount: 1,
      currentPage: 0,
      announcement: 'Removing...'
    };
    const action = {
      type: READING_LIST_REMOVED,
      error: true,
      payload: null
    };
    const result = readingList(state, action);
    expect(result.articles).toEqual(state.articles);
    expect(result.announcement).toBe('');
  });

  it('leaves articles unchanged on READING_LIST_REMOVED when slug not found', () => {
    const state = {
      articles: [sampleArticle],
      articlesCount: 1,
      currentPage: 0,
      announcement: ''
    };
    const action = {
      type: READING_LIST_REMOVED,
      payload: { slug: 'other-article' }
    };
    const result = readingList(state, action);
    expect(result.articles).toHaveLength(1);
    expect(result.articles[0].slug).toBe('test-article');
    expect(result.articlesCount).toBe(1);
  });

  it('sets articles and page on SET_PAGE', () => {
    const state = { ...defaultState };
    const action = {
      type: SET_PAGE,
      payload: { articles: [sampleArticle], articlesCount: 1 },
      page: 1
    };
    const result = readingList(state, action);
    expect(result.articles).toHaveLength(1);
    expect(result.articlesCount).toBe(1);
    expect(result.currentPage).toBe(1);
  });
});

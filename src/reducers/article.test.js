import article from './article';
import {
  READING_LIST_ADDED,
  READING_LIST_REMOVED,
  ARTICLE_PAGE_LOADED,
  ARTICLE_PAGE_UNLOADED,
  ADD_COMMENT,
  DELETE_COMMENT
} from '../constants/actionTypes';

describe('article reducer', () => {
  const sampleArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test',
    inReadingList: false,
    author: { username: 'author', bio: '', image: '', following: false },
    tagList: [],
    favorited: false,
    favoritesCount: 0,
    createdAt: '2026-12-01T00:00:00Z'
  };

  const sampleArticleInList = {
    ...sampleArticle,
    inReadingList: true
  };

  const initialState = {
    article: sampleArticle,
    comments: []
  };

  it('returns empty state when no action type matches', () => {
    expect(article(undefined, { type: '' })).toEqual({});
  });

  it('returns empty state on ARTICLE_PAGE_UNLOADED', () => {
    expect(article(initialState, { type: ARTICLE_PAGE_UNLOADED })).toEqual({});
  });

  it('loads article and comments on ARTICLE_PAGE_LOADED', () => {
    const action = {
      type: ARTICLE_PAGE_LOADED,
      payload: [
        { article: sampleArticle },
        { comments: [] }
      ]
    };
    const result = article({}, action);
    expect(result.article.slug).toBe('test-article');
    expect(result.comments).toEqual([]);
  });

  it('marks article inReadingList=true on READING_LIST_ADDED when slug matches', () => {
    const action = {
      type: READING_LIST_ADDED,
      payload: { article: sampleArticleInList }
    };
    const result = article(initialState, action);
    expect(result.article.inReadingList).toBe(true);
  });

  it('marks article inReadingList=false on READING_LIST_REMOVED when slug matches', () => {
    const state = {
      article: sampleArticleInList,
      comments: []
    };
    const action = {
      type: READING_LIST_REMOVED,
      payload: { slug: 'test-article' }
    };
    const result = article(state, action);
    expect(result.article.inReadingList).toBe(false);
  });

  it('leaves article unchanged on READING_LIST_ADDED when slug does not match', () => {
    const action = {
      type: READING_LIST_ADDED,
      payload: { article: { slug: 'other-article', inReadingList: true } }
    };
    const result = article(initialState, action);
    expect(result.article.inReadingList).toBe(false);
  });

  it('leaves article unchanged on READING_LIST_REMOVED when slug does not match', () => {
    const state = {
      article: sampleArticleInList,
      comments: []
    };
    const action = {
      type: READING_LIST_REMOVED,
      payload: { slug: 'other-article' }
    };
    const result = article(state, action);
    expect(result.article.inReadingList).toBe(true);
  });

  it('leaves state unchanged on READING_LIST_ADDED error', () => {
    const state = {
      article: sampleArticle,
      comments: []
    };
    const action = {
      type: READING_LIST_ADDED,
      error: true,
      payload: { errors: { message: 'Failed to save' } }
    };
    const result = article(state, action);
    expect(result.article.inReadingList).toBe(false);
    expect(result.article.slug).toBe('test-article');
    expect(result.comments).toEqual([]);
  });

  it('leaves state unchanged on READING_LIST_REMOVED error', () => {
    const state = {
      article: sampleArticleInList,
      comments: []
    };
    const action = {
      type: READING_LIST_REMOVED,
      error: true,
      payload: { errors: { message: 'Failed to remove' } }
    };
    const result = article(state, action);
    expect(result.article.inReadingList).toBe(true);
    expect(result.article.slug).toBe('test-article');
    expect(result.comments).toEqual([]);
  });

  it('adds a comment on ADD_COMMENT', () => {
    const comment = { id: 1, body: 'Great article!' };
    const action = {
      type: ADD_COMMENT,
      payload: { comment }
    };
    const result = article(initialState, action);
    expect(result.comments).toHaveLength(1);
    expect(result.comments[0].body).toBe('Great article!');
  });

  it('clears comments on ADD_COMMENT error', () => {
    const action = {
      type: ADD_COMMENT,
      error: true,
      payload: { errors: { message: 'Validation failed' } }
    };
    const result = article(initialState, action);
    expect(result.commentErrors).toEqual({ message: 'Validation failed' });
    expect(result.comments).toBeNull();
  });

  it('removes a comment on DELETE_COMMENT', () => {
    const state = {
      article: sampleArticle,
      comments: [{ id: 1, body: 'Comment 1' }, { id: 2, body: 'Comment 2' }]
    };
    const action = {
      type: DELETE_COMMENT,
      commentId: 1
    };
    const result = article(state, action);
    expect(result.comments).toHaveLength(1);
    expect(result.comments[0].id).toBe(2);
  });
});

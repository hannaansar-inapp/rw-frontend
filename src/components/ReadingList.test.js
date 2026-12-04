import { ReadingList } from './ReadingList';
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import articleListReducer from '../reducers/articleList';
import readingListReducer from '../reducers/reading-list';
import commonReducer from '../reducers/common';

function createMockStore(preloadedState) {
  let state = preloadedState;
  let listeners = [];

  return {
    getState: () => state,
    dispatch: (action) => {
      const newArticleList = articleListReducer(state.articleList, action);
      const newReadingList = readingListReducer(state.readingList, action);
      const newCommon = commonReducer(state.common, action);
      state = { ...state, articleList: newArticleList, readingList: newReadingList, common: newCommon };
      listeners.forEach(fn => fn());
    },
    subscribe: (fn) => {
      listeners.push(fn);
      return () => {
        listeners = listeners.filter(l => l !== fn);
      };
    },
    replaceReducer: () => {}
  };
}

describe('ReadingList component', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
    container = null;
  });

  const mockProps = {
    articles: [],
    articlesCount: 0,
    currentPage: 0,
    loading: false,
    errors: null,
    currentUser: { username: 'testuser', email: 'test@example.com' },
    onLoad: jest.fn(),
    onUnload: jest.fn(),
    onSetPage: jest.fn(),
    onRedirect: jest.fn()
  };

  const mockArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test article',
    inReadingList: true,
    author: { username: 'author', bio: '', image: '', following: false },
    tagList: [],
    favorited: false,
    favoritesCount: 0,
    createdAt: '2026-12-01T00:00:00Z'
  };

  it('shows empty message for signed-in user with empty list', () => {
    const props = { ...mockProps, articlesCount: 0, loading: false };

    ReactDOM.render(
      <MemoryRouter>
        <ReadingList {...props} />
      </MemoryRouter>,
      container
    );

    expect(container.textContent).toContain('Your reading list is empty.');
  });

  it('shows loading state when loading is true', () => {
    const props = { ...mockProps, loading: true, articlesCount: 0 };

    ReactDOM.render(
      <MemoryRouter>
        <ReadingList {...props} />
      </MemoryRouter>,
      container
    );

    expect(container.textContent).toContain('Loading...');
  });

  it('shows error message when errors exist', () => {
    const props = { ...mockProps, errors: { message: 'Failed to load reading list' }, loading: false, articlesCount: 0 };

    ReactDOM.render(
      <MemoryRouter>
        <ReadingList {...props} />
      </MemoryRouter>,
      container
    );

    expect(container.textContent).toContain('Failed to load reading list');
  });

  it('shows count line for multiple articles', () => {
    const store = createMockStore({
      articleList: { articles: [], articlesCount: 0, currentPage: 0, tagList: [] },
      readingList: { articles: [], articlesCount: 0, currentPage: 0, announcement: '', loading: false, errors: null },
      common: { currentUser: { username: 'testuser', email: 'test@example.com', token: 'test-token' } }
    });

    const props = {
      ...mockProps,
      articles: [
        { ...mockArticle, slug: 'article-1', title: 'Article 1' },
        { ...mockArticle, slug: 'article-2', title: 'Article 2' }
      ],
      articlesCount: 2,
      loading: false
    };

    ReactDOM.render(
      <Provider store={store}>
        <MemoryRouter>
          <ReadingList {...props} />
        </MemoryRouter>
      </Provider>,
      container
    );

    expect(container.textContent).toContain('2 saved articles');
  });

  it('shows singular count for one article', () => {
    const store = createMockStore({
      articleList: { articles: [], articlesCount: 0, currentPage: 0, tagList: [] },
      readingList: { articles: [], articlesCount: 0, currentPage: 0, announcement: '', loading: false, errors: null },
      common: { currentUser: { username: 'testuser', email: 'test@example.com', token: 'test-token' } }
    });

    const props = {
      ...mockProps,
      articles: [mockArticle],
      articlesCount: 1,
      loading: false
    };

    ReactDOM.render(
      <Provider store={store}>
        <MemoryRouter>
          <ReadingList {...props} />
        </MemoryRouter>
      </Provider>,
      container
    );

    expect(container.textContent).toContain('1 saved article');
  });

  it('renders sign-in prompt when user is not signed in', () => {
    const props = { ...mockProps, currentUser: null, loading: false, articlesCount: 0 };

    ReactDOM.render(
      <MemoryRouter>
        <ReadingList {...props} />
      </MemoryRouter>,
      container
    );

    expect(container.textContent).toContain('sign in');
  });

  it('updates count line when article is removed (in-place removal)', () => {
    const store = createMockStore({
      articleList: { articles: [], articlesCount: 0, currentPage: 0, tagList: [] },
      readingList: { articles: [], articlesCount: 0, currentPage: 0, announcement: '', loading: false, errors: null },
      common: { currentUser: { username: 'testuser', email: 'test@example.com', token: 'test-token' } }
    });

    const onSetPage = jest.fn();
    const onRedirect = jest.fn();

    const props = {
      ...mockProps,
      articles: [
        { ...mockArticle, slug: 'article-1', title: 'Article 1' },
        { ...mockArticle, slug: 'article-2', title: 'Article 2' },
        { ...mockArticle, slug: 'article-3', title: 'Article 3' }
      ],
      articlesCount: 3,
      loading: false,
      onSetPage,
      onRedirect
    };

    ReactDOM.render(
      <Provider store={store}>
        <MemoryRouter>
          <ReadingList {...props} />
        </MemoryRouter>
      </Provider>,
      container
    );

    expect(container.textContent).toContain('3 saved articles');

    // Simulate removal: the component re-renders with updated props
    const updatedProps = {
      ...props,
      articles: [
        { ...mockArticle, slug: 'article-1', title: 'Article 1' },
        { ...mockArticle, slug: 'article-2', title: 'Article 2' }
      ],
      articlesCount: 2
    };

    ReactDOM.render(
      <Provider store={store}>
        <MemoryRouter>
          <ReadingList {...updatedProps} />
        </MemoryRouter>
      </Provider>,
      container
    );

    expect(container.textContent).toContain('2 saved articles');
    expect(container.textContent).not.toContain('Article 3');
  });
});

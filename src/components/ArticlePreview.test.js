import ArticlePreview from './ArticlePreview';
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import articleListReducer from '../reducers/articleList';
import { READING_LIST_ADDED, READING_LIST_REMOVED } from '../constants/actionTypes';

// Minimal mock store - no external dependencies needed
function createMockStore(preloadedState) {
  return {
    getState: () => preloadedState,
    dispatch: () => {},
    subscribe: () => () => {},
    replaceReducer: () => {}
  };
}

// Interactive mock store that simulates Redux dispatch through reducers
function createInteractiveMockStore(preloadedState) {
  let state = preloadedState;
  let listeners = [];

  return {
    getState: () => state,
    dispatch: (action) => {
      // Update articleList reducer state
      const newArticleList = articleListReducer(state.articleList, action);
      state = { ...state, articleList: newArticleList };

      // Notify listeners (like Redux does)
      listeners.forEach(fn => fn());
    },
    subscribe: (fn) => {
      listeners.push(fn);
      return () => {
        listeners = listeners.filter(f => f !== fn);
      };
    },
    replaceReducer: () => {}
  };
}

describe('ArticlePreview with SaveToggle', () => {
  const sampleArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test article',
    body: 'Test body',
    createdAt: '2021-01-01T00:00:00Z',
    tagList: ['test'],
    favoritesCount: 0,
    favorited: false,
    inReadingList: false,
    author: {
      username: 'testuser',
      bio: 'Test bio',
      image: '/images/test.jpg',
      following: false
    }
  };

  const savedArticle = {
    ...sampleArticle,
    inReadingList: true
  };

  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
    container = null;
  });

  it('renders SaveToggle for signed-in user with unsaved article', () => {
    const store = createMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      }
    });

    ReactDOM.render(
      <MemoryRouter>
        <Provider store={store}>
          <ArticlePreview article={sampleArticle} />
        </Provider>
      </MemoryRouter>,
      container
    );

    const saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(1);
    expect(saveButtons[0].textContent).toContain('Save');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('renders SaveToggle as Saved for signed-in user with saved article', () => {
    const store = createMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      }
    });

    ReactDOM.render(
      <MemoryRouter>
        <Provider store={store}>
          <ArticlePreview article={savedArticle} />
        </Provider>
      </MemoryRouter>,
      container
    );

    const saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(1);
    expect(saveButtons[0].textContent).toContain('Saved');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('renders no SaveToggle when currentUser is absent', () => {
    const store = createMockStore({
      common: {
        currentUser: null
      }
    });

    ReactDOM.render(
      <MemoryRouter>
        <Provider store={store}>
          <ArticlePreview article={sampleArticle} />
        </Provider>
      </MemoryRouter>,
      container
    );

    const saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(0);
  });

  it('keeps SaveToggle and heart button independent', () => {
    const store = createMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      }
    });

    // Article with inReadingList=true but favorited=false
    const article = { ...sampleArticle, inReadingList: true };

    ReactDOM.render(
      <MemoryRouter>
        <Provider store={store}>
          <ArticlePreview article={article} />
        </Provider>
      </MemoryRouter>,
      container
    );

    // SaveToggle should show "Saved" state
    const saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(1);
    expect(saveButtons[0].textContent).toContain('Saved');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('true');

    // Heart button should be independent — shows unfavorited state (not favorited)
    const heartButton = container.querySelector('button.ion-heart') ||
      container.querySelector('[class*="btn-outline-primary"]');
    expect(heartButton).toBeTruthy();
    // Heart button class should indicate it is NOT favorited (btn-outline-primary)
    expect(heartButton.className).toContain('btn-outline-primary');
  });

  it('toggle flips in place when dispatching READING_LIST_ADDED', () => {
    // Start with unsaved article in articleList state
    const store = createInteractiveMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      },
      articleList: {
        articles: [sampleArticle],
        articlesCount: 1,
        currentPage: 0
      }
    });

    // Create a wrapper that re-renders on store updates
    class Wrapper extends React.Component {
      constructor(props) {
        super(props);
        this.state = { article: props.article };
      }

      componentDidMount() {
        this.unsubscribe = this.props.store.subscribe(() => {
          this.setState({
            article: this.props.store.getState().articleList.articles[0]
          });
        });
      }

      componentWillUnmount() {
        this.unsubscribe();
      }

      render() {
        return (
          <MemoryRouter>
            <Provider store={this.props.store}>
              <ArticlePreview article={this.state.article} />
            </Provider>
          </MemoryRouter>
        );
      }
    }

    ReactDOM.render(<Wrapper store={store} article={sampleArticle} />, container);

    // Initially unsaved
    let saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(1);
    expect(saveButtons[0].textContent).toContain('Save');

    // Dispatch add action — reducer updates state, re-render happens
    store.dispatch({
      type: READING_LIST_ADDED,
      payload: { article: sampleArticle }
    });

    // After dispatch, article in articleList has inReadingList: true
    const updatedArticle = store.getState().articleList.articles[0];
    expect(updatedArticle.inReadingList).toBe(true);

    // Re-render with updated article
    ReactDOM.render(<Wrapper store={store} article={updatedArticle} />, container);

    // Should now show "Saved" state
    saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(1);
    expect(saveButtons[0].textContent).toContain('Saved');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('true');
  });
});
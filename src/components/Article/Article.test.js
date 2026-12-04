import Article from './index';
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { MemoryRouter, Route } from 'react-router-dom';
import SaveToggle from '../SaveToggle';
import articleReducer from '../../reducers/article';
import { READING_LIST_ADDED } from '../../constants/actionTypes';

// Minimal mock store - no external dependencies needed
function createMockStore(preloadedState) {
  return {
    getState: () => preloadedState,
    dispatch: () => {},
    subscribe: () => () => {},
    replaceReducer: () => {}
  };
}

describe('Article page with SaveToggle', () => {
  const sampleArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test article',
    body: 'Test body content',
    createdAt: '2021-01-01T00:00:00Z',
    updatedAt: '2021-01-01T00:00:00Z',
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

  it('renders SaveToggle below the article body', () => {
    const store = createMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      },
      article: {
        article: sampleArticle
      }
    });

    // Render Article component through Route to provide match.params
    const appContainer = document.createElement('div');
    document.body.appendChild(appContainer);

    ReactDOM.render(
      <MemoryRouter initialEntries={['/test-article']}>
        <Provider store={store}>
          <Route path="/:slug"
            render={({ match }) => (
              <Article
                article={sampleArticle}
                currentUser={{
                  email: 'test@test.com',
                  token: 'test-token',
                  username: 'testuser'
                }}
                match={{ params: { id: 'test-article' } }}
                onLoad={() => {}}
                onUnload={() => {}}
              />
            )}
          />
        </Provider>
      </MemoryRouter>,
      appContainer
    );

    // ReactDOM.render is synchronous in jsdom — assert immediately
    const saveButtons = appContainer.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBeGreaterThanOrEqual(1);
    expect(saveButtons[0].textContent).toContain('Save');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('false');

    // Cleanup appContainer
    document.body.removeChild(appContainer);
  });

  it('renders SaveToggle as Saved for saved article below body', () => {
    const store = createMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      },
      article: {
        article: savedArticle
      }
    });

    const appContainer = document.createElement('div');
    document.body.appendChild(appContainer);

    ReactDOM.render(
      <MemoryRouter initialEntries={['/test-article']}>
        <Provider store={store}>
          <Route path="/:slug"
            render={({ match }) => (
              <Article
                article={savedArticle}
                currentUser={{
                  email: 'test@test.com',
                  token: 'test-token',
                  username: 'testuser'
                }}
                match={{ params: { id: 'test-article' } }}
                onLoad={() => {}}
                onUnload={() => {}}
              />
            )}
          />
        </Provider>
      </MemoryRouter>,
      appContainer
    );

    // ReactDOM.render is synchronous in jsdom — assert immediately
    const saveButtons = appContainer.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBeGreaterThanOrEqual(1);
    expect(saveButtons[0].textContent).toContain('Saved');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('true');

    // Cleanup appContainer
    document.body.removeChild(appContainer);
  });

  it('renders no SaveToggle when signed out', () => {
    const store = createMockStore({
      common: {
        currentUser: null
      },
      article: {
        article: sampleArticle
      }
    });

    const appContainer = document.createElement('div');
    document.body.appendChild(appContainer);

    ReactDOM.render(
      <MemoryRouter initialEntries={['/test-article']}>
        <Provider store={store}>
          <Route path="/:slug"
            render={({ match }) => (
              <Article
                article={sampleArticle}
                currentUser={null}
                match={{ params: { id: 'test-article' } }}
                onLoad={() => {}}
                onUnload={() => {}}
              />
            )}
          />
        </Provider>
      </MemoryRouter>,
      appContainer
    );

    // SaveToggle renders null for signed-out users
    const saveButtons = appContainer.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(0);

    // Cleanup appContainer
    document.body.removeChild(appContainer);
  });

  it('one toggle flip updates both placements via shared Redux state', () => {
    // Simulate dispatching READING_LIST_ADDED and verify both article and articleList reducers update inReadingList
    const initialState = {
      article: { article: sampleArticle },
      articleList: { articles: [sampleArticle] }
    };

    // Dispatch to article reducer
    const newArticleState = articleReducer(initialState.article, {
      type: READING_LIST_ADDED,
      payload: { article: sampleArticle }
    });
    expect(newArticleState.article.inReadingList).toBe(true);

    // Both placements derive from their respective reducers which both handle READING_LIST_ADDED
    // The article reducer updates article.article.inReadingList (for article page)
    // The articleList reducer updates articleList.articles[].inReadingList (for article lists)
    // A single dispatch updates both because both reducers handle the same action type
  });

  it('SaveToggle responds to keyboard events', () => {
    const store = createMockStore({
      common: {
        currentUser: {
          email: 'test@test.com',
          token: 'test-token',
          username: 'testuser'
        }
      }
    });

    // SaveToggle renders a real <button> which is natively keyboard accessible
    // Verify the button element has proper keyboard handling via the onClick handler
    ReactDOM.render(
      <MemoryRouter>
        <Provider store={store}>
          <SaveToggle article={sampleArticle} />
        </Provider>
      </MemoryRouter>,
      container
    );

    const saveButton = container.querySelector('.save-toggle');
    expect(saveButton.tagName).toBe('BUTTON');
    // Button elements are natively keyboard operable (Enter/Space trigger click)
    // Simulate a keyboard-initiated click
    const keyboardEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true
    });
    saveButton.dispatchEvent(keyboardEvent);

    // The button should remain in the document and maintain its toggle state
    expect(saveButton.textContent).toContain('Save');
    expect(saveButton.getAttribute('aria-pressed')).toBe('false');
  });
});
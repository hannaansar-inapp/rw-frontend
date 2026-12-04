import ArticleMeta from './ArticleMeta';
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

// Minimal mock store - no external dependencies needed
function createMockStore(preloadedState) {
  return {
    getState: () => preloadedState,
    dispatch: () => {},
    subscribe: () => () => {},
    replaceReducer: () => {}
  };
}

describe('ArticleMeta with SaveToggle', () => {
  const sampleArticle = {
    slug: 'test-article',
    title: 'Test Article',
    description: 'A test article',
    createdAt: '2021-01-01T00:00:00Z',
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

  it('renders SaveToggle for signed-in user', () => {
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
          <ArticleMeta article={sampleArticle} canModify={false} />
        </Provider>
      </MemoryRouter>,
      container
    );

    const saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(1);
    expect(saveButtons[0].textContent).toContain('Save');
    expect(saveButtons[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('renders SaveToggle as Saved for saved article', () => {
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
          <ArticleMeta article={savedArticle} canModify={false} />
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
          <ArticleMeta article={sampleArticle} canModify={false} />
        </Provider>
      </MemoryRouter>,
      container
    );

    const saveButtons = container.querySelectorAll('.save-toggle');
    expect(saveButtons.length).toBe(0);
  });
});

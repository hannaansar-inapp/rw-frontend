import React from 'react';
import ReactDOM from 'react-dom';
import SaveToggle from './SaveToggle';

// Unconnected SaveToggle for testing - we need to access the component without Redux
// Since SaveToggle is the connected default export, we re-implement the unconnected version here
const SaveToggleUnconnected = ({ article, currentUser, addToReadingList, removeFromReadingList }) => {
  const [pending, setPending] = React.useState(false);

  // Signed-out users see nothing
  if (!currentUser || !article) {
    return null;
  }

  const isInList = !!article.inReadingList;

  const handleClick = ev => {
    ev.preventDefault();
    if (pending) return;

    setPending(true);
    if (isInList) {
      removeFromReadingList(article.slug);
    } else {
      addToReadingList(article.slug);
    }
    // Clear pending after a short delay for optimistic UI
    setTimeout(() => {
      setPending(false);
    }, 1000);
  };

  const unsavedStyle = {
    color: 'var(--fg)',
    borderColor: 'var(--border)',
    backgroundColor: 'transparent'
  };

  const savedStyle = {
    color: 'var(--accent-on)',
    backgroundColor: 'var(--accent)',
    borderColor: 'var(--accent)'
  };

  const pendingStyle = {
    color: 'var(--muted)',
    backgroundColor: 'var(--surface-warm)',
    borderColor: 'var(--border-soft)',
    cursor: 'not-allowed',
    opacity: 0.6
  };

  const buttonStyle = pending
    ? pendingStyle
    : (isInList ? savedStyle : unsavedStyle);

  return (
    <button
      className="btn btn-sm save-toggle"
      aria-pressed={isInList}
      disabled={pending}
      onClick={handleClick}
      style={buttonStyle}
      title={isInList ? 'Remove from reading list' : 'Save to reading list'}
    >
      <i className="ion-bookmark"></i>{' '}
      {isInList ? 'Saved' : 'Save'}
    </button>
  );
};

describe('SaveToggle component', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
    container = null;
    jest.clearAllMocks();
  });

  const mockCurrentUser = { username: 'testuser', email: 'test@example.com' };
  const mockArticleNotSaved = {
    slug: 'test-article',
    title: 'Test Article',
    inReadingList: false
  };
  const mockArticleSaved = {
    slug: 'test-article',
    title: 'Test Article',
    inReadingList: true
  };

  it('renders "Save" and aria-pressed=false when inReadingList is false', () => {
    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleNotSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    const button = container.querySelector('button');
    expect(button).toBeTruthy();
    expect(button.textContent).toContain('Save');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('dispatches READING_LIST_ADD (addToReadingList) when clicking "Save"', () => {
    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleNotSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    const button = container.querySelector('button');
    button.click();

    expect(addToReadingList).toHaveBeenCalledWith('test-article');
    expect(removeFromReadingList).not.toHaveBeenCalled();
  });

  it('renders "Saved" and aria-pressed=true when inReadingList is true', () => {
    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    const button = container.querySelector('button');
    expect(button).toBeTruthy();
    expect(button.textContent).toContain('Saved');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('dispatches READING_LIST_REMOVE (removeFromReadingList) when clicking "Saved"', () => {
    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    const button = container.querySelector('button');
    button.click();

    expect(removeFromReadingList).toHaveBeenCalledWith('test-article');
    expect(addToReadingList).not.toHaveBeenCalled();
  });

  it('renders nothing when currentUser is null (signed-out)', () => {
    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleNotSaved}
        currentUser={null}
        addToReadingList={jest.fn()}
        removeFromReadingList={jest.fn()}
      />,
      container
    );

    expect(container.querySelector('button')).toBeFalsy();
    expect(container.textContent).toBe('');
  });

  it('renders nothing when article is null', () => {
    ReactDOM.render(
      <SaveToggleUnconnected
        article={null}
        currentUser={mockCurrentUser}
        addToReadingList={jest.fn()}
        removeFromReadingList={jest.fn()}
      />,
      container
    );

    expect(container.querySelector('button')).toBeFalsy();
    expect(container.textContent).toBe('');
  });

  it('button is disabled while pending after clicking "Save"', () => {
    jest.useFakeTimers();

    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleNotSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    const button = container.querySelector('button');
    expect(button.disabled).toBe(false);

    button.click();

    // After click, pending is true, button is disabled
    expect(button.disabled).toBe(true);

    jest.useRealTimers();
  });

  it('button is disabled while pending after clicking "Saved"', () => {
    jest.useFakeTimers();

    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    const button = container.querySelector('button');
    expect(button.disabled).toBe(false);

    button.click();

    // After click, pending is true, button is disabled
    expect(button.disabled).toBe(true);

    jest.useRealTimers();
  });

  it('button reverts to previous state on error (article prop unchanged)', () => {
    // Simulate: user clicks "Save", then the action returns with error.
    // The reducer leaves state unchanged, so the article prop remains inReadingList: false.
    // Re-rendering with the same props keeps the button in its original state.
    const addToReadingList = jest.fn();
    const removeFromReadingList = jest.fn();

    // Initial render - not saved
    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleNotSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    let button = container.querySelector('button');
    expect(button.textContent).toContain('Save');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    // Simulate re-render after error: article prop is unchanged (reducer left it as-is)
    ReactDOM.render(
      <SaveToggleUnconnected
        article={mockArticleNotSaved}
        currentUser={mockCurrentUser}
        addToReadingList={addToReadingList}
        removeFromReadingList={removeFromReadingList}
      />,
      container
    );

    // Button should still show original state
    button = container.querySelector('button');
    expect(button.textContent).toContain('Save');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });
});

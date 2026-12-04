# Frontend Agent Rules

React 16 + Redux 3 + react-router 4 + superagent, built with Create React App (`react-scripts` 1.1.1). This is the `frontend` member of the Realworld workspace.

## Layout

- `src/components/` — page and presentational components. `App.js` holds routes; `Header.js` holds navigation.
- `src/reducers/` — one reducer per area, combined in `src/reducer.js`.
- `src/constants/actionTypes.js` — every action type is a named string constant.
- `src/agent.js` — all HTTP calls, grouped by resource.
- `src/middleware.js` — promise middleware dispatches the same action with `action.error = true` and the error body on failure.
- `src/design-system/conduit-tokens.css` — the design token contract. New styles use `var(--token)` only.

## Commands

- Install: `npm install`
- Run: `npm start` (port 4100)
- Build: `npm run build`
- Tests: `npm test`

## Conventions

1. Add action types to `constants/actionTypes.js`; never use string literals in dispatches or reducers.
2. Reducers that handle a promise-backed action must guard `action.error` and leave state unchanged on failure, surfacing the error through the existing error state.
3. Put HTTP calls in `agent.js`, not in components. Reuse the `limit(count, page)` helper for paging.
4. Connect components with `mapStateToProps` / `mapDispatchToProps`; follow the existing function-component + `connect` pattern.
5. Render controls only for signed-in users when the requirement says so (`state.common.currentUser`).
6. Use the design tokens for every new colour, font, radius, spacing and motion value. No colour literals outside `conduit-tokens.css`. Reuse existing Bootstrap-style class names where they already fit.
7. Accessibility: real `<button>` elements, `aria-pressed` for toggles, visible focus, keyboard operable, and a polite live-region announcement for state changes.
8. Keep the existing `//demo.productionready.io/main.css` link and the hardcoded `API_ROOT` unless a capability explicitly covers changing them.
9. Tests use the tooling that ships with `react-scripts`; confirm what runs before adding a test dependency. Do not upgrade the toolchain as part of a feature capability.

import '@testing-library/jest-dom'

beforeEach(() => {
  localStorage.clear()
  // useTaskFilters writes filter state to the URL. Reset it between tests so
  // filter state from one test doesn't bleed into the next via window.location.
  window.history.replaceState(null, '', '/')
})

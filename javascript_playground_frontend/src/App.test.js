import { render, screen } from '@testing-library/react';
import App from './App';

test('renders header title', () => {
  render(<App />);
  const titleElement = screen.getByText(/JavaScript Playground/i);
  expect(titleElement).toBeInTheDocument();
});

import { render, screen } from '@testing-library/react';
import App from './App';

describe('App component', () => {
  it('should render Hello, World!', () => {
    render(<App />);
    const heading = screen.getByRole('heading', {
      level: 1,
      name: /Hello, World!/i,
    });
    expect(heading).toBeInTheDocument();
  });
});

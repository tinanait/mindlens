import React from 'react';
import { render } from '@testing-library/react-native';
import { AppProvider } from '../../context/AppContext';
import HistoryScreen from '../HistoryScreen';

function renderWithProvider() {
  return render(
    <AppProvider>
      <HistoryScreen />
    </AppProvider>,
  );
}

describe('HistoryScreen', () => {
  it('renders empty state with placeholder text when no history', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('暂无拦截记录')).toBeTruthy();
    expect(getByText('一切安好 🙏')).toBeTruthy();
  });

  it('renders the shield emoji in empty state', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('🛡️')).toBeTruthy();
  });

  it('renders a FlatList', () => {
    const { UNSAFE_getByType } = renderWithProvider();
    const { FlatList } = require('react-native');
    expect(UNSAFE_getByType(FlatList)).toBeTruthy();
  });
});

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppProvider } from '../../context/AppContext';
import HomeScreen from '../HomeScreen';

function renderWithProvider() {
  return render(
    <AppProvider>
      <HomeScreen />
    </AppProvider>,
  );
}

describe('HomeScreen', () => {
  it('renders service status indicator with "服务未启用" when service is off', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('服务未启用')).toBeTruthy();
  });

  it('renders intercept count with value 0 initially', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('0')).toBeTruthy();
    expect(getByText('今日已拦截')).toBeTruthy();
  });

  it('renders empty quote placeholder when no quotes exist', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('暂无拦截记录，一切安好')).toBeTruthy();
  });

  it('toggles service status when button is pressed', () => {
    const { getByText } = renderWithProvider();

    // Initially: service not running
    expect(getByText('服务未启用')).toBeTruthy();

    // Press "开启守护"
    fireEvent.press(getByText('开启守护'));

    // Now: service should be running
    expect(getByText('守护服务运行中')).toBeTruthy();
    expect(getByText('停止守护')).toBeTruthy();

    // Press "停止守护"
    fireEvent.press(getByText('停止守护'));

    // Back to not running
    expect(getByText('服务未启用')).toBeTruthy();
    expect(getByText('开启守护')).toBeTruthy();
  });

  it('renders the section labels', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('最近金句')).toBeTruthy();
  });
});

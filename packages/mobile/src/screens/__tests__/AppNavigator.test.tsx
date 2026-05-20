import React from 'react';
import { render } from '@testing-library/react-native';
import { AppProvider } from '../../context/AppContext';
import AppNavigator from '../../navigation/AppNavigator';

// Mock react-native-screens to avoid native module issues
jest.mock('react-native-screens', () => {
  const RealComponent = jest.requireActual('react-native-screens');
  return {
    ...RealComponent,
    enableScreens: jest.fn(),
    ScreenContainer: ({ children }: { children: React.ReactNode }) => children,
    Screen: ({ children }: { children: React.ReactNode }) => children,
    NativeScreen: ({ children }: { children: React.ReactNode }) => children,
    NativeScreenContainer: ({ children }: { children: React.ReactNode }) => children,
    ScreenStack: ({ children }: { children: React.ReactNode }) => children,
  };
});

function renderNavigator() {
  return render(
    <AppProvider>
      <AppNavigator />
    </AppProvider>,
  );
}

describe('AppNavigator', () => {
  it('renders the home tab label "守护"', () => {
    const { getByText } = renderNavigator();
    expect(getByText('守护')).toBeTruthy();
  });

  it('renders the history tab label "记录"', () => {
    const { getByText } = renderNavigator();
    expect(getByText('记录')).toBeTruthy();
  });

  it('renders the settings tab label "设置"', () => {
    const { getByText } = renderNavigator();
    expect(getByText('设置')).toBeTruthy();
  });

  it('renders all 3 tab icons', () => {
    const { getAllByText } = renderNavigator();
    // Emojis may appear multiple times (tab bar + screen content)
    expect(getAllByText('🛡️').length).toBeGreaterThanOrEqual(1);
    expect(getAllByText('🕐').length).toBeGreaterThanOrEqual(1);
    expect(getAllByText('⚙️').length).toBeGreaterThanOrEqual(1);
  });

  it('shows the home screen by default', () => {
    const { getByText } = renderNavigator();
    expect(getByText('服务未启用')).toBeTruthy();
  });
});

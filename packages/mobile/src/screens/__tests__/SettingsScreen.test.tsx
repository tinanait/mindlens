import React from 'react';
import { render } from '@testing-library/react-native';
import { AppProvider } from '../../context/AppContext';
import SettingsScreen from '../SettingsScreen';

// Mock TeenGuardianNative
jest.mock('../../native/TeenGuardianNative', () => ({
  __esModule: true,
  default: {
    SERVICE_NAME: 'TeenGuardian',
    isAccessibilityEnabled: jest.fn().mockResolvedValue(false),
    openAccessibilitySettings: jest.fn().mockResolvedValue(true),
  },
}));

function renderWithProvider() {
  return render(
    <AppProvider>
      <SettingsScreen />
    </AppProvider>,
  );
}

describe('SettingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders sensitivity section title', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('内容检测敏感度')).toBeTruthy();
  });

  it('renders notification section title', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('通知设置')).toBeTruthy();
  });

  it('renders accessibility section title', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('无障碍服务')).toBeTruthy();
  });

  it('renders accessibility enable button', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('启用无障碍服务')).toBeTruthy();
  });

  it('renders default sensitivity value as 0.5 in the slider header', () => {
    const { getAllByText } = renderWithProvider();
    // "0.5" appears both in the header display and the "应用 (0.5)" button
    const matches = getAllByText('0.5');
    expect(matches.length).toBeGreaterThanOrEqual(1);
  });

  it('renders sensitivity label', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('标准')).toBeTruthy();
  });

  it('renders apply button with current value', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('应用 (0.5)')).toBeTruthy();
  });

  it('renders notification toggle description', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('当检测到负面内容时通知家长')).toBeTruthy();
  });

  it('renders sensitivity range labels', () => {
    const { getByText } = renderWithProvider();
    expect(getByText('0.0')).toBeTruthy();
    expect(getByText('1.0')).toBeTruthy();
  });
});

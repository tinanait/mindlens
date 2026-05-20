import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { InterceptOverlay } from '../InterceptOverlay';

const mockQuote = {
  text: '天生我材必有用',
  author: '李白',
};

const mockSummary = '检测到无价值感的认知扭曲';

describe('InterceptOverlay', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('1. visible=false renders null', () => {
    const onDismiss = jest.fn();
    const { toJSON } = render(
      <InterceptOverlay
        visible={false}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    expect(toJSON()).toBeNull();
  });

  it('2. visible=true renders overlay with "检测到负面内容" warning', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(
      <InterceptOverlay
        visible={true}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    expect(getByText('检测到负面内容')).toBeTruthy();
    expect(getByText('⚠️')).toBeTruthy();
  });

  it('3. visible=true renders summary text', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(
      <InterceptOverlay
        visible={true}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    expect(getByText(mockSummary)).toBeTruthy();
  });

  it('4. typewriter effect renders partial quote initially', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(
      <InterceptOverlay
        visible={true}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    act(() => {
      jest.advanceTimersByTime(50);
    });

    const partialQuote = getByText(/\u201C天\u201D/);
    expect(partialQuote).toBeTruthy();
  });

  it('5. dismiss button appears after typewriter completes', () => {
    const onDismiss = jest.fn();
    const { getByText, queryByText } = render(
      <InterceptOverlay
        visible={true}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    expect(queryByText('我明白了')).toBeNull();

    act(() => {
      jest.runAllTimers();
    });

    expect(getByText('我明白了')).toBeTruthy();
  });

  it('6. press dismiss calls onDismiss callback', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(
      <InterceptOverlay
        visible={true}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    act(() => {
      jest.runAllTimers();
    });

    fireEvent.press(getByText('我明白了'));

    act(() => {
      jest.runAllTimers();
    });

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('7. quote author displayed after typewriter completes', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(
      <InterceptOverlay
        visible={true}
        quote={mockQuote}
        summary={mockSummary}
        onDismiss={onDismiss}
      />
    );

    act(() => {
      jest.advanceTimersByTime(mockQuote.text.length * 50);
    });

    expect(getByText(`—— ${mockQuote.author}`)).toBeTruthy();
  });
});

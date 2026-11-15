import React from 'react';
import renderer, { act } from 'react-test-renderer';

import { RangeSlider } from './RangeSlider';

describe('RangeSlider', () => {
  it('renders formatted low and high values and positions fill bar', () => {
    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(
        <RangeSlider
          testID="budget"
          label="Budget"
          min={200000}
          max={450000}
          low={250000}
          high={400000}
        />,
      );
    });

    const lowText = tree.root.findByProps({ testID: 'budget-value-low' });
    const highText = tree.root.findByProps({ testID: 'budget-value-high' });

    expect(lowText.props.children).toBe('250 000 €');
    expect(highText.props.children).toBe('400 000 €');

    const fill = tree.root.findByProps({ testID: 'budget-fill' });
    // (250000 - 200000) / 250000 = 20%, (400000 - 200000) / 250000 = 80%, width = 60%
    expect(fill.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          left: '20%',
          width: '60%',
        }),
      ]),
    );
  });

  it('updates range via accessibility actions on low and high thumbs', () => {
    const onChange = jest.fn();
    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(
        <RangeSlider
          testID="budget"
          label="Budget"
          min={200000}
          max={500000}
          step={10000}
          low={250000}
          high={400000}
          onChange={onChange}
        />,
      );
    });

    const lowThumb = tree.root.findByProps({ testID: 'budget-thumb-low' });
    const highThumb = tree.root.findByProps({ testID: 'budget-thumb-high' });

    act(() => {
      lowThumb.props.onAccessibilityAction({
        nativeEvent: { actionName: 'increment' },
      });
    });
    expect(onChange).toHaveBeenCalledWith([260000, 400000]);

    act(() => {
      highThumb.props.onAccessibilityAction({
        nativeEvent: { actionName: 'decrement' },
      });
    });
    expect(onChange).toHaveBeenCalledWith([250000, 390000]);
  });
});

import React from 'react';
import renderer, { act } from 'react-test-renderer';

import { Stepper } from './Stepper';

describe('Stepper', () => {
  it('renders label and current value, increments and decrements within bounds', () => {
    const onChange = jest.fn();
    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(
        <Stepper
          testID="rooms-stepper"
          label="Nombre de pièces"
          value={3}
          min={1}
          max={5}
          onChange={onChange}
        />,
      );
    });

    const valueNode = tree.root.findByProps({ testID: 'rooms-stepper-value' });
    expect(valueNode.props.children).toBe(3);

    const incBtn = tree.root.findByProps({ testID: 'rooms-stepper-increment' });
    const decBtn = tree.root.findByProps({ testID: 'rooms-stepper-decrement' });

    act(() => {
      incBtn.props.onPress();
    });
    expect(onChange).toHaveBeenCalledWith(4);

    act(() => {
      decBtn.props.onPress();
    });
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('disables decrement button at min and increment button at max', () => {
    const onChange = jest.fn();
    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(
        <Stepper
          testID="min-stepper"
          value={1}
          min={1}
          max={2}
          onChange={onChange}
        />,
      );
    });

    const decBtn = tree.root.findByProps({ testID: 'min-stepper-decrement' });
    expect(decBtn.props.disabled).toBe(true);

    act(() => {
      tree.update(
        <Stepper
          testID="min-stepper"
          value={2}
          min={1}
          max={2}
          onChange={onChange}
        />,
      );
    });

    const incBtn = tree.root.findByProps({ testID: 'min-stepper-increment' });
    expect(incBtn.props.disabled).toBe(true);
  });
});

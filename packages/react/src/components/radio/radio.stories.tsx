import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';

import { Label } from '../label';
import * as Radio from './radio';

const meta = {
  title: 'Components/Radio',
  component: Radio.Group,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    disabled: {
      table: {
        defaultValue: { summary: 'false' },
      },
    },
    value: {
      control: 'inline-radio',
      options: ['all', 'only', 'none'],
    },
    inline: {
      control: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        type: { summary: 'boolean' },
      },
    },
  },
  args: {
    disabled: false,
    value: 'all',
    inline: false,
  },
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs();

    const options = [
      {
        value: 'all',
        label: 'All comments, mentions, and replies',
      },
      {
        value: 'only',
        label: 'Only mentions and replies',
      },
      {
        value: 'none',
        label: 'None',
      },
    ];

    return (
      <Radio.Group
        {...args}
        className="gap-3"
        value={value}
        onValueChange={(changed) => updateArgs({ value: changed })}
      >
        {options.map((option) => (
          <div
            key={option.value}
            className="flex items-center gap-2"
          >
            <Radio.GroupItem
              id={`radio-${option.value}`}
              value={option.value}
            />
            <Label htmlFor={`radio-${option.value}`}>{option.label}</Label>
          </div>
        ))}
      </Radio.Group>
    );
  },
} satisfies Meta<typeof Radio.Group>;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Inline: Story = {
  args: {
    inline: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const Buttons: Story = {
  render: function Render() {
    const [{ value }, updateArgs] = useArgs();

    return (
      <Radio.Group
        className="w-48 gap-2"
        value={value}
        onValueChange={(changed) => updateArgs({ value: changed })}
      >
        {['all', 'only', 'none'].map((option) => (
          <Radio.GroupItem
            key={option}
            value={option}
            variant="button"
          >
            {option === 'all' ? 'All' : option === 'only' ? 'Only' : 'None'}
          </Radio.GroupItem>
        ))}
        <Radio.GroupItem
          value="disabled"
          variant="button"
          disabled
        >
          Disabled
        </Radio.GroupItem>
      </Radio.Group>
    );
  },
};

export default meta;

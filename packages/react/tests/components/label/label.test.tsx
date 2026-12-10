import { describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser';

import { render } from 'vitest-browser-react';

import { Label } from '~/components/label/label';

describe('Label', () => {
  it('renders label text', async () => {
    await render(<Label htmlFor="name">Name</Label>);

    await expect.element(page.getByText('Name')).toBeVisible();
  });

  it('focuses the associated control on click', async () => {
    await render(
      <>
        <Label htmlFor="name">Name</Label>
        <input
          id="name"
          type="text"
        />
      </>,
    );

    await userEvent.click(page.getByText('Name'));

    await expect.element(page.getByRole('textbox')).toHaveFocus();
  });
});

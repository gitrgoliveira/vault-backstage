import { renderInTestApp } from '@backstage/frontend-test-utils';
import { TaskLogStream } from '@backstage/plugin-scaffolder-react/alpha';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';

// The scaffolder reads the task ID through react-router, while the app's
// routes come from react-router-dom. Different majors do not share state.
describe('scaffolder task log download', () => {
  it('names the file after the task in the URL', async () => {
    URL.createObjectURL = jest.fn(() => 'blob:test');
    URL.revokeObjectURL = jest.fn();
    // The log viewer renders nothing at jsdom's default size of zero.
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 800, 600));
    const downloads: string[] = [];
    jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function click(this: HTMLAnchorElement) {
        downloads.push(this.download);
      });

    renderInTestApp(
      <Routes>
        <Route
          path="/tasks/:taskId"
          element={<TaskLogStream logs={{ step: ['hello'] }} />}
        />
      </Routes>,
      { initialRouteEntries: ['/tasks/task-123'] },
    );

    await userEvent.click(
      await screen.findByRole('button', { name: /download/i }),
    );

    expect(downloads).toEqual(['task-123.log']);
  });
});

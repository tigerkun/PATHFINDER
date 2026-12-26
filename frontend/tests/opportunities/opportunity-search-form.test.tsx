import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OpportunitySearchForm } from '@/components/opportunities/opportunity-search-form';
import type { OpportunitySearchRequest } from '@/lib/api/opportunities';

const labels = {
  greenhouse: { label: 'Greenhouse board tokens', hint: 'Enter up to five board tokens.' },
  lever: { label: 'Lever sites', hint: 'Enter up to five Lever site handles.' },
  ashby: { label: 'Ashby boards', hint: 'Enter up to five Ashby board tokens.' },
  keywords: { label: 'Keywords', placeholder: 'Role, skill, or phrase' },
  location: { label: 'Location', placeholder: 'City, country, or remote' },
  searchButton: 'Search boards',
  searching: 'Searching public boards…',
  formError: 'Could not search boards',
};

const values = {
  greenhouseTokens: '',
  leverSites: '',
  ashbyBoards: '',
  query: '',
  location: '',
};

function renderForm(
  overrides: Partial<{
    values: typeof values;
    errors: {
      form?: string;
      greenhouse?: string;
      lever?: string;
      ashby?: string;
      keywords?: string;
      location?: string;
    };
    disabled: boolean;
  }> = {}
) {
  const onSearch = vi.fn();
  const onChangeGreenhouseTokens = vi.fn();
  const onChangeLeverSites = vi.fn();
  const onChangeAshbyBoards = vi.fn();
  const onChangeKeywords = vi.fn();
  const onChangeLocation = vi.fn();
  const props = {
    labels,
    values,
    disabled: false,
    onChangeGreenhouseTokens,
    onChangeLeverSites,
    onChangeAshbyBoards,
    onChangeKeywords,
    onChangeLocation,
    onSearch,
    ...overrides,
  };
  render(<OpportunitySearchForm {...props} />);
  return {
    onSearch,
    onChangeGreenhouseTokens,
    onChangeLeverSites,
    onChangeAshbyBoards,
    onChangeKeywords,
    onChangeLocation,
  };
}

describe('OpportunitySearchForm', () => {
  it('submits a normalized request for all three providers', () => {
    const { onSearch } = renderForm({
      values: {
        ...values,
        greenhouseTokens: 'stripe, linear',
        leverSites: 'acme',
        ashbyBoards: 'globex',
        query: 'engineer ',
        location: ' remote ',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: labels.searchButton }));
    expect(onSearch).toHaveBeenCalledWith({
      board_tokens: ['stripe', 'linear'],
      lever_sites: ['acme'],
      ashby_boards: ['globex'],
      query: 'engineer',
      location: 'remote',
    } as OpportunitySearchRequest);
  });

  it('omits empty query and location from the request', () => {
    const { onSearch } = renderForm({
      values: { ...values, greenhouseTokens: 'stripe' },
    });
    fireEvent.click(screen.getByRole('button', { name: labels.searchButton }));
    expect(onSearch).toHaveBeenCalledWith({
      board_tokens: ['stripe'],
      lever_sites: [],
      ashby_boards: [],
    } as OpportunitySearchRequest);
  });

  it('reports typed values back through change callbacks', () => {
    const { onChangeGreenhouseTokens, onChangeKeywords } = renderForm();
    fireEvent.input(screen.getByLabelText(labels.greenhouse.label), {
      target: { value: 'stripe, linear' },
    });
    fireEvent.input(screen.getByLabelText(labels.keywords.label), {
      target: { value: 'engineer' },
    });
    expect(onChangeGreenhouseTokens).toHaveBeenCalledWith('stripe, linear');
    expect(onChangeKeywords).toHaveBeenCalledWith('engineer');
  });

  it('disables every field and the submit button when searching', () => {
    renderForm({ disabled: true });
    expect(screen.getByRole('button', { name: labels.searching })).toBeDisabled();
    expect(screen.getByLabelText(labels.greenhouse.label)).toBeDisabled();
    expect(screen.getByLabelText(labels.keywords.label)).toBeDisabled();
    expect(screen.getByLabelText(labels.location.label)).toBeDisabled();
  });

  it('shows a form-level error alert', () => {
    renderForm({ errors: { form: 'Board tokens were rejected.' } });
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain(labels.formError);
    expect(alert.textContent).toContain('Board tokens were rejected.');
  });

  it('marks a field invalid and shows its error message', () => {
    renderForm({ errors: { keywords: 'Enter a keyword.' } });
    const input = screen.getByLabelText(labels.keywords.label);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Enter a keyword.')).toBeInTheDocument();
  });
});

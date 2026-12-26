import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoadmapCatalog } from '@/components/roadmaps/roadmap-catalog';
import { RoadmapTrack } from '@/components/roadmaps/roadmap-track';
import { catalog } from '@/lib/roadmaps/catalog';

const messages: Record<string, string> = {
  'common.back': 'Back',
  'roadmaps.title': 'Learning roadmaps',
  'roadmaps.subtitle': 'Starter tracks for early-career roles.',
  'roadmaps.chooseTrack': 'Choose a track',
  'roadmaps.openTrack': 'Open track',
  'roadmaps.topics': 'Topics',
  'roadmaps.milestone': 'Project milestone',
  'roadmaps.resources': 'Resources',
  'roadmaps.readOnlyNote': 'Not personalized; progress is not saved.',
  'roadmaps.progress': 'Progress',
  'roadmaps.progressSummary': '{completed} of {total} topics complete',
  'roadmaps.nextTopic': 'Next recommended topic',
  'roadmaps.allTopicsComplete': 'All topics complete. Build the project milestone next.',
  'roadmaps.markComplete': 'Mark complete',
  'roadmaps.markIncomplete': 'Mark incomplete',
  'roadmaps.projectComplete': 'Mark project complete',
  'roadmaps.projectIncomplete': 'Mark project incomplete',
  'roadmaps.careerLoop': 'Turn learning into a job-search loop',
  'roadmaps.careerLoopDescription': 'Build evidence and connect it to your job search.',
  'roadmaps.buildResume': 'Build or update resume',
  'roadmaps.findJobs': 'Find opportunities',
  'roadmaps.researchCompanies': 'Research companies',
  'roadmaps.trackApplications': 'Track applications',
  'roadmaps.frontend.title': 'Frontend developer',
  'roadmaps.backend.title': 'Backend developer',
  'roadmaps.dataAnalyst.title': 'Data analyst',
};

vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({
    t: (key: string, params?: Record<string, string | number>) => {
      let value = messages[key] ?? key;
      for (const [name, replacement] of Object.entries(params ?? {})) {
        value = value.replace(`{${name}}`, String(replacement));
      }
      return value;
    },
    locale: 'en',
  }),
}));

describe('RoadmapCatalog', () => {
  it('renders one card per track', () => {
    render(<RoadmapCatalog tracks={catalog.tracks} progressByTrack={{}} onSelect={vi.fn()} />);
    expect(screen.getByText('Frontend developer')).toBeInTheDocument();
    expect(screen.getByText('Backend developer')).toBeInTheDocument();
    expect(screen.getByText('Data analyst')).toBeInTheDocument();
  });

  it('calls onSelect with the clicked track id', () => {
    const onSelect = vi.fn();
    render(<RoadmapCatalog tracks={catalog.tracks} progressByTrack={{}} onSelect={onSelect} />);
    const buttons = screen.getAllByRole('button', { name: 'Open track' });
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button).toHaveAttribute('type', 'button');
    }
    fireEvent.click(buttons[0]);
    expect(onSelect).toHaveBeenCalledWith('frontend-developer');
  });
});

describe('RoadmapTrack', () => {
  const track = catalog.tracks[0];
  const progress = { completedNodeIds: [], projectComplete: false };
  const onToggleNode = vi.fn();
  const onToggleProject = vi.fn();

  function renderTrack() {
    return render(
      <RoadmapTrack
        track={track}
        progress={progress}
        onToggleNode={onToggleNode}
        onToggleProject={onToggleProject}
        onBack={vi.fn()}
      />
    );
  }

  it('renders track title, topics, and project milestone', () => {
    renderTrack();
    expect(screen.getByText('Frontend developer')).toBeInTheDocument();
    expect(screen.getByText('Topics')).toBeInTheDocument();
    expect(screen.getByText('Project milestone')).toBeInTheDocument();
    expect(screen.getByText(track.project.title)).toBeInTheDocument();
  });

  it('renders resource links that open in a new tab', () => {
    renderTrack();
    const links = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('https://'));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('announces prerequisite dependencies', () => {
    renderTrack();
    expect(screen.getAllByText(/Builds on:/).length).toBeGreaterThan(0);
  });

  it('calls onBack when Back is clicked', () => {
    const onBack = vi.fn();
    render(
      <RoadmapTrack
        track={track}
        progress={progress}
        onToggleNode={onToggleNode}
        onToggleProject={onToggleProject}
        onBack={onBack}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalled();
  });

  it('marks topics and the project complete', () => {
    renderTrack();
    fireEvent.click(screen.getAllByRole('button', { name: /^Mark complete:/ })[0]);
    expect(onToggleNode).toHaveBeenCalledWith(track.nodes[0].id);
    fireEvent.click(screen.getByRole('button', { name: 'Mark project complete' }));
    expect(onToggleProject).toHaveBeenCalled();
  });

  it('links learning to resume, jobs, company research, and application tracking', () => {
    renderTrack();
    expect(screen.getByRole('link', { name: 'Build or update resume' })).toHaveAttribute(
      'href',
      '/builder'
    );
    expect(screen.getByRole('link', { name: 'Find opportunities' })).toHaveAttribute(
      'href',
      '/opportunities'
    );
    expect(screen.getByRole('link', { name: 'Research companies' })).toHaveAttribute(
      'href',
      '/companies'
    );
    expect(screen.getByRole('link', { name: 'Track applications' })).toHaveAttribute(
      'href',
      '/tracker'
    );
  });
});

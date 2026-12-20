// Localize the map controls and category keys, preserving the original filter values.
export function english(root, fields) {
  if (fields) {
    const { menus, source, states, kind } = fields;
    Object.assign(kind, {
      detector: 'Detectors',
      concept: 'Concepts',
      lab: 'Labs',
      beam: 'Beams',
      network: 'Networks',
      auxiliary: 'Auxiliary',
    });
    Object.assign(source, {
      astrophysical: 'Astrophysical',
      atmospheric: 'Atmospheric',
      reactor: 'Reactor',
      accelerator: 'Accelerator',
      solar: 'Solar',
      geo: 'Geoneutrinos',
      supernova: 'Supernova',
      decay: 'Nuclear decay',
      'radioactive-source': 'Radioactive',
    });
    Object.assign(states, {
      running: 'Running',
      construction: 'Construction',
      planned: 'Planned',
      paused: 'Paused',
      unknown: 'Unverified',
      completed: 'Completed',
      cancelled: 'Cancelled',
    });
    Object.assign(menus[0], kind, { '': 'All types' });
    Object.assign(menus[1], source, { '': 'All topics', none: 'Other' });
    Object.assign(menus[2], states, { active: 'Ongoing', '': 'All stages' });
    return;
  }
  const labels = {
    bar: 'Map tools',
    filter: 'Topic',
    status: 'Stage',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    home: 'Recenter',
    spin: 'Rotate',
    grid: 'Grid',
    find: 'Search experiments and places',
    about: 'Sources and scope',
    fold: 'Hide details',
    'exit-fullscreen': 'Exit fullscreen',
    points: 'Drag or use arrow keys to rotate. Press Enter to search.',
    card: 'Experiment details',
    query: 'Search catalogue',
    dismiss: 'Close',
  };
  for (const [id, label] of Object.entries(labels))
    root.getElementById(id).setAttribute('aria-label', label);
  root.getElementById('query').placeholder = 'Experiment, place or technique';
  root.getElementById('clear').textContent = 'Reset';
}

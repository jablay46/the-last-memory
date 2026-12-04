// Memory fragments — 6 total, 2 per room. Tracked as foundM01–foundM06.
// Week 2 adds journal entries + audio recordings; Week 3 adds final VO.
export interface FragmentDef {
  id: 'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06';
  name: string;
  room: 'Entrance' | 'Living Room' | 'Bedroom';
  /** World position (x, y, z) of the fragment mesh. */
  position: [number, number, number];
  dialogueKey: string;
}

export const FRAGMENTS: FragmentDef[] = [
  { id: 'M01', name: 'Old Photograph', room: 'Entrance', position: [-9.5, 1.05, -3.6], dialogueKey: 'fragmentM01' },
  { id: 'M02', name: 'Torn Letter', room: 'Entrance', position: [-6.2, 0.06, 3.4], dialogueKey: 'fragmentM02' },
  { id: 'M03', name: 'Family Photograph', room: 'Living Room', position: [-1.5, 1.45, -4.7], dialogueKey: 'fragmentM03' },
  { id: 'M04', name: 'Cassette Tape', room: 'Living Room', position: [1.8, 0.82, -1.2], dialogueKey: 'fragmentM04' },
  { id: 'M05', name: "Child's Drawing", room: 'Bedroom', position: [8.2, 0.62, -2.8], dialogueKey: 'fragmentM05' },
  { id: 'M06', name: 'Final Letter', room: 'Bedroom', position: [10.6, 0.78, 3.6], dialogueKey: 'fragmentM06' },
];

export class FragmentTracker {
  private found = new Set<string>();

  markFound(id: string): boolean {
    if (this.found.has(id)) return false;
    this.found.add(id);
    return true;
  }

  isFound(id: string): boolean {
    return this.found.has(id);
  }

  get count(): number {
    return this.found.size;
  }

  get foundIds(): string[] {
    return [...this.found];
  }
}

export function createDocuments(): Map<string, string> {
  return new Map([
    [
      'plan.md',
      `Office move plan. The move to the second floor takes place in three phases.
Phase 1 is packing, from 2 March to 6 March, and Dana Reed is responsible.
Phase 2 is moving the furniture, from 9 March to 11 March, and Omar Haddad is responsible.
Phase 3 is setting up desks and network access, from 12 March to 13 March, and Lena Fischer is responsible.
Before the move everyone needs to label their boxes, empty their lockers and return borrowed keys.
The budget is 12,400 euros. The main risk is a late network installation, so a backup router is reserved.`,
    ],
    [
      'visitors.md',
      `Visitor rules. Visitors sign in at reception and wear a badge.
A host meets each visitor at reception and stays with them. Badges are returned before 18:00.`,
    ],
  ]);
}

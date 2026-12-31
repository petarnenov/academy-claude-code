export type ToolDefinition = {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required: string[];
  };
};

export const TOOLS: ToolDefinition[] = [
  {
    name: 'register_visitor',
    description:
      'Registers a visitor before they arrive, so reception can prepare a badge. Use it when a host asks to add a new visitor. Do not use it to change an existing registration. Returns the registration ID.',
    parameters: {
      type: 'object',
      properties: {
        visitor_name: { type: 'string', description: 'Full name of the visitor as shown on their photo ID.' },
        host_email: { type: 'string', description: 'Work email address of the employee who will meet the visitor.' },
        arrival_time: { type: 'string', description: 'Expected arrival in ISO 8601 format, for example 2027-03-15T10:30.' },
        needs_parking: { type: 'boolean', description: 'Whether to book a garage space for the visitor.' },
      },
      required: ['visitor_name', 'host_email', 'arrival_time'],
    },
  },
  {
    name: 'find_package',
    description:
      'Looks up packages waiting at the east reception desk. Use it when someone asks whether a specific package has arrived. Returns the courier, the arrival time and the last collection day for each match.',
    parameters: {
      type: 'object',
      properties: {
        recipient_name: { type: 'string', description: 'Full name of the person the package is addressed to.' },
        tracking_number: { type: 'string', description: 'Tracking number from the courier, if the person has one.' },
      },
      required: ['recipient_name'],
    },
  },
  {
    name: 'book_meeting_room',
    description:
      'Books a meeting room for a fixed period. Use it only after the person has given a date, a start time and a duration. Returns a booking ID, or the next free slot when the room is already taken.',
    parameters: {
      type: 'object',
      properties: {
        room: { type: 'string', enum: ['Birch', 'Maple', 'Oak'], description: 'Room to book. Birch seats 4, Maple seats 8 and Oak seats 20.' },
        start_time: { type: 'string', description: 'Start of the booking in ISO 8601 format, for example 2027-03-15T14:00.' },
        duration_minutes: { type: 'integer', description: 'Length of the booking in minutes, from 15 to 240.' },
        organizer_email: { type: 'string', description: 'Work email address of the person responsible for the booking.' },
      },
      required: ['room', 'start_time', 'duration_minutes', 'organizer_email'],
    },
  },
  {
    name: 'create_maintenance_request',
    description:
      'Creates a maintenance request for broken equipment, lighting, heating or doors. Use it when someone reports a problem that needs a technician. Returns the request number and the expected response time.',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string', description: 'Floor and room or area where the problem is, for example "3rd floor kitchen".' },
        problem: { type: 'string', description: 'Short description of what is broken and how it affects people.' },
        priority: { type: 'string', enum: ['normal', 'urgent'], description: 'Use urgent only for leaks, safety risks and doors that do not lock.' },
      },
      required: ['location', 'problem', 'priority'],
    },
  },
];

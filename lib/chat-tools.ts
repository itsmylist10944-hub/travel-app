/** Tool definitions for AI chat integration */

export type ToolType = 'select_destination' | 'add_expense' | 'pack_item' | 'add_itinerary' | 'book_hotel' | 'split_expense' | 'check_weather';

export interface ChatTool {
  name: string;
  description: string;
  icon: string;
  type: ToolType;
  fields: { key: string; label: string; type: string; options?: string[] }[];
}

export const CHAT_TOOLS: Record<ToolType, ChatTool> = {
  select_destination: {
    name: 'Select Destination',
    description: 'Choose a travel destination',
    icon: '📍',
    type: 'select_destination',
    fields: [
      { key: 'destination', label: 'Where?', type: 'select', options: ['Goa', 'Kerala', 'Kyoto', 'London', 'Paris'] },
      { key: 'dates', label: 'When?', type: 'date' },
      { key: 'people', label: 'How many?', type: 'number' },
    ],
  },
  add_expense: {
    name: 'Add Expense',
    description: 'Log a travel expense',
    icon: '💰',
    type: 'add_expense',
    fields: [
      { key: 'amount', label: 'Amount', type: 'number' },
      { key: 'category', label: 'Category', type: 'select', options: ['Food', 'Transport', 'Accommodation', 'Activities', 'Shopping'] },
      { key: 'description', label: 'What for?', type: 'text' },
    ],
  },
  pack_item: {
    name: 'Add to Packing List',
    description: 'Add item to packing',
    icon: '🎒',
    type: 'pack_item',
    fields: [
      { key: 'item', label: 'Item name', type: 'text' },
      { key: 'category', label: 'Category', type: 'select', options: ['Clothing', 'Toiletries', 'Electronics', 'Documents', 'Health'] },
      { key: 'bag', label: 'Bag', type: 'select', options: ['Main Bag', 'Day Bag', 'Carry-On'] },
    ],
  },
  add_itinerary: {
    name: 'Plan Activity',
    description: 'Add activity to itinerary',
    icon: '📅',
    type: 'add_itinerary',
    fields: [
      { key: 'activity', label: 'Activity', type: 'text' },
      { key: 'time', label: 'Time', type: 'time' },
      { key: 'day', label: 'Day', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'text' },
    ],
  },
  book_hotel: {
    name: 'Book Accommodation',
    description: 'Find and book a hotel',
    icon: '🏨',
    type: 'book_hotel',
    fields: [
      { key: 'hotel', label: 'Hotel name', type: 'text' },
      { key: 'nights', label: 'Number of nights', type: 'number' },
      { key: 'budget', label: 'Budget per night', type: 'number' },
    ],
  },
  split_expense: {
    name: 'Split Expense',
    description: 'Split a cost with friends',
    icon: '👥',
    type: 'split_expense',
    fields: [
      { key: 'amount', label: 'Total amount', type: 'number' },
      { key: 'people', label: 'Split with (names)', type: 'text' },
      { key: 'description', label: 'What is it?', type: 'text' },
    ],
  },
  check_weather: {
    name: 'Check Weather',
    description: 'Get weather forecast',
    icon: '🌤️',
    type: 'check_weather',
    fields: [
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'date', label: 'Date', type: 'date' },
    ],
  },
};

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'tool';
  content: string;
  tool?: {
    type: ToolType;
    status: 'pending' | 'executing' | 'done';
    result?: Record<string, any>;
  };
  timestamp: number;
}

export interface ChatState {
  messages: ChatMessage[];
  trip: {
    destination?: string;
    startDate?: string;
    endDate?: string;
    days?: number;
    people?: number;
    budget?: number;
  };
  expenses: Array<{ amount: number; category: string; description: string }>;
  packed: Array<{ item: string; category: string; bag: string }>;
  itinerary: Array<{ day: number; time: string; activity: string; notes: string }>;
}

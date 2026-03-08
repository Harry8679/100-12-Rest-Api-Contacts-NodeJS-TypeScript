export interface Address {
  street:  string;
  city:    string;
  country: string;
  zip:     string;
}

export interface Contact {
  id:        string;
  firstName: string;
  lastName:  string;
  email:     string;
  phone:     string;
  address:   Address | null;
  group:     ContactGroup;
  tags:      string[];
  favorite:  boolean;
  avatar:    string | null;
  notes:     string;
  createdAt: string;
  updatedAt: string;
}

export enum ContactGroup {
  FAMILY     = 'family',
  FRIENDS    = 'friends',
  WORK       = 'work',
  CLIENTS    = 'clients',
  OTHER      = 'other',
}

export type CreateContactDTO = Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateContactDTO = Partial<Omit<Contact, 'id' | 'createdAt'>>;

export interface ContactFilters {
  search?:   string;
  group?:    ContactGroup;
  tag?:      string;
  favorite?: boolean;
  city?:     string;
}

export interface PaginatedContacts {
  data:       Contact[];
  total:      number;
  page:       number;
  limit:      number;
  totalPages: number;
}

export interface ContactStats {
  total:      number;
  favorites:  number;
  byGroup:    Record<ContactGroup, number>;
}
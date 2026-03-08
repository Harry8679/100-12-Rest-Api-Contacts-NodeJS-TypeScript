import { v4 as uuidv4 }        from 'uuid';
import { ContactRepository }   from '../repositories/contact.repository';
import {
  Contact,
  CreateContactDTO,
  UpdateContactDTO,
  ContactFilters,
  ContactGroup,
  PaginatedContacts,
  ContactStats,
} from '../types/contact.types';

export class ContactService {
  private repo: ContactRepository;

  constructor() {
    this.repo = new ContactRepository();
  }

  async init(): Promise<void> {
    await this.repo.init();
  }

  // ─── READ ─────────────────────────────────────────

  async getContacts(
    filters: ContactFilters = {},
    page:    number = 1,
    limit:   number = 10,
    sortBy:  keyof Contact = 'firstName',
    order:   'asc' | 'desc' = 'asc'
  ): Promise<PaginatedContacts> {
    let contacts = await this.repo.findAll();

    // ─── Filtres ──────────────────────────────────
    if (filters.search) {
      const q = filters.search.toLowerCase();
      contacts = contacts.filter((c) =>
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q)  ||
        c.email.toLowerCase().includes(q)     ||
        c.phone.includes(q)
      );
    }

    if (filters.group)    contacts = contacts.filter((c) => c.group === filters.group);
    if (filters.tag)      contacts = contacts.filter((c) => c.tags.includes(filters.tag!));
    if (filters.favorite !== undefined)
      contacts = contacts.filter((c) => c.favorite === filters.favorite);
    if (filters.city)
      contacts = contacts.filter(
        (c) => c.address?.city.toLowerCase() === filters.city!.toLowerCase()
      );

    // ─── Tri ──────────────────────────────────────
    contacts.sort((a, b) => {
      const valA = String(a[sortBy] ?? '');
      const valB = String(b[sortBy] ?? '');
      return order === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    });

    // ─── Pagination ───────────────────────────────
    const total      = contacts.length;
    const totalPages = Math.ceil(total / limit);
    const data       = contacts.slice((page - 1) * limit, page * limit);

    return { data, total, page, limit, totalPages };
  }

  async getById(id: string): Promise<Contact | null> {
    return this.repo.findById(id);
  }

  // ─── CREATE ───────────────────────────────────────

  async createContact(dto: CreateContactDTO): Promise<Contact> {
    // Vérifie email unique
    const existing = await this.repo.findByEmail(dto.email);
    if (existing) throw new Error('EMAIL_DUPLICATE');

    const now: string = new Date().toISOString();
    const contact: Contact = {
      id: uuidv4(),
      ...dto,
      createdAt: now,
      updatedAt: now,
    };

    await this.repo.save(contact);
    return contact;
  }

  // ─── UPDATE ───────────────────────────────────────

  async updateContact(id: string, dto: UpdateContactDTO): Promise<Contact | null> {
    const contact = await this.repo.findById(id);
    if (!contact) return null;

    // Vérifie email unique si modifié
    if (dto.email && dto.email !== contact.email) {
      const existing = await this.repo.findByEmail(dto.email);
      if (existing) throw new Error('EMAIL_DUPLICATE');
    }

    const updated: Contact = {
      ...contact,
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    await this.repo.save(updated);
    return updated;
  }

  // ─── DELETE ───────────────────────────────────────

  async deleteContact(id: string): Promise<boolean> {
    return this.repo.delete(id);
  }

  // ─── ACTIONS ──────────────────────────────────────

  async toggleFavorite(id: string): Promise<Contact | null> {
    const contact = await this.repo.findById(id);
    if (!contact) return null;
    return this.updateContact(id, { favorite: !contact.favorite });
  }

  async addTag(id: string, tag: string): Promise<Contact | null> {
    const contact = await this.repo.findById(id);
    if (!contact) return null;
    if (contact.tags.includes(tag)) return contact;
    return this.updateContact(id, { tags: [...contact.tags, tag] });
  }

  async removeTag(id: string, tag: string): Promise<Contact | null> {
    const contact = await this.repo.findById(id);
    if (!contact) return null;
    return this.updateContact(id, {
      tags: contact.tags.filter((t) => t !== tag),
    });
  }

  // ─── STATS ────────────────────────────────────────

  async getStats(): Promise<ContactStats> {
    const contacts = await this.repo.findAll();

    const byGroup = Object.values(ContactGroup).reduce(
      (acc, g) => ({ ...acc, [g]: 0 }),
      {} as Record<ContactGroup, number>
    );

    contacts.forEach((c) => { byGroup[c.group]++; });

    return {
      total:     contacts.length,
      favorites: contacts.filter((c) => c.favorite).length,
      byGroup,
    };
  }
}
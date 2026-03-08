import * as fs      from 'fs/promises';
import * as path    from 'path';
import { Contact }  from '../types/contact.types';

export class ContactRepository {
  private filePath: string;

  constructor() {
    this.filePath = path.join(process.cwd(), 'data', 'contacts.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.join(process.cwd(), 'data'), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]', 'utf-8');
    }
  }

  async findAll(): Promise<Contact[]> {
    const content = await fs.readFile(this.filePath, 'utf-8');
    return JSON.parse(content) as Contact[];
  }

  async findById(id: string): Promise<Contact | null> {
    const contacts = await this.findAll();
    return contacts.find((c) => c.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Contact | null> {
    const contacts = await this.findAll();
    return contacts.find((c) => c.email === email) ?? null;
  }

  async save(contact: Contact): Promise<void> {
    const contacts = await this.findAll();
    const index    = contacts.findIndex((c) => c.id === contact.id);
    if (index === -1) contacts.push(contact);
    else contacts[index] = contact;
    await fs.writeFile(this.filePath, JSON.stringify(contacts, null, 2), 'utf-8');
  }

  async delete(id: string): Promise<boolean> {
    const contacts = await this.findAll();
    const updated  = contacts.filter((c) => c.id !== id);
    if (updated.length === contacts.length) return false;
    await fs.writeFile(this.filePath, JSON.stringify(updated, null, 2), 'utf-8');
    return true;
  }
}
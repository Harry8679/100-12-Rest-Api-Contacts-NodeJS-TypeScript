import { Request, Response, NextFunction } from 'express';
import { ContactService } from '../services/contact.service';
import { AppError }       from '../middlewares/error.middleware';
import { sendSuccess }    from '../utils/response';
import { ContactGroup }   from '../types/contact.types';

export class ContactController {
  private service: ContactService;

  constructor(service: ContactService) {
    this.service = service;
  }

  // GET /api/contacts
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        search, group, tag, favorite,
        city, page, limit, sortBy, order,
      } = req.query as Record<string, string>;

      const result = await this.service.getContacts(
        {
          search,
          group:    group as ContactGroup | undefined,
          tag,
          favorite: favorite !== undefined ? favorite === 'true' : undefined,
          city,
        },
        parseInt(page)  || 1,
        parseInt(limit) || 10,
        (sortBy as 'firstName' | 'lastName' | 'createdAt') || 'firstName',
        (order  as 'asc' | 'desc') || 'asc'
      );

      sendSuccess(res, result);
    } catch (err) { next(err); }
  };

  // GET /api/contacts/stats
  getStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.service.getStats();
      sendSuccess(res, stats);
    } catch (err) { next(err); }
  };

  // GET /api/contacts/:id
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const contact = await this.service.getById(String(req.params.id));
      if (!contact) throw new AppError('Contact introuvable', 404);
      sendSuccess(res, contact);
    } catch (err) { next(err); }
  };

  // POST /api/contacts
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const contact = await this.service.createContact(req.body);
      sendSuccess(res, contact, 201);
    } catch (err) { next(err); }
  };

  // PUT /api/contacts/:id
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const contact = await this.service.updateContact(String(req.params.id), req.body);
      if (!contact) throw new AppError('Contact introuvable', 404);
      sendSuccess(res, contact);
    } catch (err) { next(err); }
  };

  // DELETE /api/contacts/:id
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const deleted = await this.service.deleteContact(String(req.params.id));
      if (!deleted) throw new AppError('Contact introuvable', 404);
      sendSuccess(res, { message: 'Contact supprimé' });
    } catch (err) { next(err); }
  };

  // PATCH /api/contacts/:id/favorite
  toggleFavorite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const contact = await this.service.toggleFavorite(String(req.params.id));
      if (!contact) throw new AppError('Contact introuvable', 404);
      sendSuccess(res, contact);
    } catch (err) { next(err); }
  };

  // POST /api/contacts/:id/tags
  addTag = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tag } = req.body as { tag: string };
      if (!tag) throw new AppError('Tag requis', 400);
      const contact = await this.service.addTag(String(req.params.id), tag);
      if (!contact) throw new AppError('Contact introuvable', 404);
      sendSuccess(res, contact);
    } catch (err) { next(err); }
  };

  // DELETE /api/contacts/:id/tags/:tag
  removeTag = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const contact = await this.service.removeTag(
        String(req.params.id),
        String(req.params.tag)
      );
      if (!contact) throw new AppError('Contact introuvable', 404);
      sendSuccess(res, contact);
    } catch (err) { next(err); }
  };
}
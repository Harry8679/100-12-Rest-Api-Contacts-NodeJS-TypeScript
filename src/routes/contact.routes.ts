import { Router }             from 'express';
import { ContactController }  from '../controllers/contact.controller';
import { ContactService }     from '../services/contact.service';
import { validate }           from '../middlewares/validate.middleware';
import {
  CreateContactSchema,
  UpdateContactSchema,
} from '../schemas/contact.schema';

const router     = Router();
const service    = new ContactService();
const controller = new ContactController(service);

service.init();

// Stats — doit être AVANT /:id pour ne pas être interceptée
router.get('/stats',              controller.getStats);

// CRUD
router.get('/',                   controller.getAll);
router.get('/:id',                controller.getById);
router.post('/',                  validate(CreateContactSchema), controller.create);
router.put('/:id',                validate(UpdateContactSchema), controller.update);
router.delete('/:id',             controller.delete);

// Actions
router.patch('/:id/favorite',     controller.toggleFavorite);
router.post('/:id/tags',          controller.addTag);
router.delete('/:id/tags/:tag',   controller.removeTag);

export default router;
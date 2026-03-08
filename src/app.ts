import express, { Application } from 'express';
import { loggerMiddleware }     from './middlewares/logger.middleware';
import { errorMiddleware }      from './middlewares/error.middleware';
import contactRoutes            from './routes/contact.routes';

const createApp = (): Application => {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(loggerMiddleware);

  app.use('/api/contacts', contactRoutes);

  app.get('/', (_req, res) => {
    res.json({
      success:   true,
      message:   '📇 Contacts API v1.0',
      endpoints: {
        'GET    /api/contacts':                 'Liste les contacts',
        'GET    /api/contacts/stats':           'Statistiques',
        'GET    /api/contacts/:id':             'Un contact',
        'POST   /api/contacts':                 'Créer un contact',
        'PUT    /api/contacts/:id':             'Modifier un contact',
        'DELETE /api/contacts/:id':             'Supprimer un contact',
        'PATCH  /api/contacts/:id/favorite':    'Favoris toggle',
        'POST   /api/contacts/:id/tags':        'Ajouter un tag',
        'DELETE /api/contacts/:id/tags/:tag':   'Supprimer un tag',
      },
    });
  });

  app.use(errorMiddleware);
  return app;
};

export default createApp;
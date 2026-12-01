import { Router } from 'express';
const routes = Router();

routes.get('/health', (req, res) => {
    response.status(200).json({ status: 'ok' });
});

export default routes;
import { Router } from "express";
import * as laundryServiceController from './controller';
import { requireAdmin } from '../../lib/auth';

const router = Router();

// List all laundry service
router.get('/', async (req, res, next) => {
    try {
        laundryServiceController.getAllLaundryServicesHandler(req, res);
    } catch (error) {
        next(error);
    }
});

router.get('/categories', laundryServiceController.listCategories);

// Get new laundry service by id
router.get('/:id', async (req, res, next) => {
    try {
        await laundryServiceController.getLaundryById(req, res);
    } catch (error) {
        next(error);
    }
});

router.use(requireAdmin);

router.post('/categories', laundryServiceController.addCategory);

// Add new laundry service
router.post('/add', async (req, res, next) => {
    try {
        await laundryServiceController.addLaundryServiceHandler(req, res);
    } catch (error) {
        next(error);
    }
});

// Edit existing laundry service by id
router.put('/edit', async (req, res, next) => {
    try {
        await laundryServiceController.updateLaundryServiceHandler(req, res);
    } catch (error) {
        next(error);
    }
})

// Soft delete existing laundry service by id
router.delete('/delete/:id', async (req, res, next) => {
    try {
        await laundryServiceController.softDeleteLaundryServiceHandler(req, res);
    } catch (error) {
        next(error);
    }
})

export default router;
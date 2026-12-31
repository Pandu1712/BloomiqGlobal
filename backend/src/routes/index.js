import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import adminStaffRoutes from './adminStaff.routes.js';
import publicRoutes from './public.routes.js';
import adminCmsRoutes from './adminCms.routes.js';
import adminCatalogueRoutes from './adminCatalogue.routes.js';
import adminServicesRoutes from './adminServices.routes.js';
import adminCrmRoutes from './adminCrm.routes.js';
import adminPaymentsRoutes from './adminPayments.routes.js';
import bookingsRoutes from './bookings.routes.js';
import favouritesRoutes from './favourites.routes.js';
import paymentsRoutes from './payments.routes.js';
import notificationsRoutes from './notifications.routes.js';
import complianceRoutes from './compliance.routes.js';
import studentPortalRoutes from './studentPortal.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/admin/cms', adminCmsRoutes);
router.use('/admin/catalogue', adminCatalogueRoutes);
router.use('/admin/services', adminServicesRoutes);
router.use('/admin/crm', adminCrmRoutes);
router.use('/admin/payments', adminPaymentsRoutes);
router.use('/admin', adminStaffRoutes);
router.use('/student', studentPortalRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/compliance', complianceRoutes);
router.use('/payments', paymentsRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/favourites', favouritesRoutes);
router.use('/public', publicRoutes);

export default router;

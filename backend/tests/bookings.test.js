import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { BookingsModel } from '../src/models/bookings.model.js';
import { AdminServicesModel } from '../src/models/adminServices.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { pool } from '../src/config/db.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

describe('Phase 08 Consultancy Services & Bookings', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('lists available DB-backed appointment slots and validates coupons', async () => {
    vi.spyOn(BookingsModel, 'listAvailableSlots').mockResolvedValueOnce([
      {
        id: 1,
        slot_date: '2026-05-10',
        start_time: '10:00:00',
        end_time: '10:30:00',
        consultation_mode: 'online',
        max_bookings: 1,
        booked_count: 0
      }
    ]);

    const slotsRes = await request(app).get('/api/v1/bookings/slots?date=2026-05-10&mode=online');
    expect(slotsRes.status).toBe(200);
    expect(slotsRes.body.data.slots).toHaveLength(1);

    vi.spyOn(BookingsModel, 'validateCoupon').mockResolvedValueOnce({
      coupon: { code: 'WELCOME10' },
      discountAmount: 200,
      totalAmount: 1800
    });

    const couponRes = await request(app)
      .post('/api/v1/bookings/validate-coupon')
      .send({ code: 'WELCOME10', subtotal: 2000 });
    expect(couponRes.status).toBe(200);
    expect(couponRes.body.data.totalAmount).toBe(1800);
  });

  it('prevents double booking when slot is already full inside transaction', async () => {
    const mockConnection = {
      beginTransaction: vi.fn().mockResolvedValue(),
      commit: vi.fn().mockResolvedValue(),
      rollback: vi.fn().mockResolvedValue(),
      release: vi.fn(),
      query: vi.fn().mockResolvedValueOnce([
        [
          {
            id: 1,
            slot_date: '2026-05-10',
            start_time: '10:00:00',
            end_time: '10:30:00',
            consultation_mode: 'online',
            max_bookings: 1,
            booked_count: 1,
            is_active: true
          }
        ]
      ])
    };
    vi.spyOn(pool, 'getConnection').mockResolvedValueOnce(mockConnection);

    const res = await request(app)
      .post('/api/v1/bookings')
      .send({
        slot_id: 1,
        service_ids: [1],
        consultation_mode: 'online',
        customer_name: 'Rohan Verma',
        customer_email: 'rohan@example.com',
        customer_phone: '+919876543210'
      });

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('fully booked');
    expect(mockConnection.rollback).toHaveBeenCalledTimes(1);
    expect(mockConnection.commit).not.toHaveBeenCalled();
  });

  it('allows ADMIN to create consultancy services and appointment slots', async () => {
    const passwordHash = await hashPassword('AdminPass123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 2,
      email: 'admin@bloomiqglobal.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
      id: 2,
      email: 'admin@bloomiqglobal.com',
      status: 'active',
      roles: [ROLES.ADMIN],
      permissions: ['services.manage']
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 99,
      user_id: 2,
      jti: 'jti-99'
    });
    vi.spyOn(AdminServicesModel, 'createService').mockResolvedValueOnce({
      id: 5,
      title: 'SOP Review & Editing',
      price_amount: '1500.00'
    });
    vi.spyOn(AdminServicesModel, 'createSlot').mockResolvedValueOnce({
      id: 9,
      slot_date: '2026-05-12',
      start_time: '11:00:00'
    });

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/admin/login').send({
      email: 'admin@bloomiqglobal.com',
      password: 'AdminPass123'
    });
    const csrf = loginRes.body.data.csrfToken;

    const svcRes = await agent.post('/api/v1/admin/services').set('x-csrf-token', csrf).send({
      category_id: 5,
      title: 'SOP Review & Editing',
      slug: 'sop-review-editing',
      service_type: 'paid_consultation',
      price_amount: 1500
    });
    expect(svcRes.status).toBe(201);

    const slotRes = await agent
      .post('/api/v1/admin/services/slots')
      .set('x-csrf-token', csrf)
      .send({
        slot_date: '2026-05-12',
        start_time: '11:00',
        end_time: '11:30',
        consultation_mode: 'online',
        max_bookings: 1
      });
    expect(slotRes.status).toBe(201);
  });
});

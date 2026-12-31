import * as m001 from './001_auth_tables.js';
import * as m002 from './002_student_tables.js';
import * as m003 from './003_catalogue_tables.js';
import * as m004 from './004_services_tables.js';
import * as m005 from './005_crm_tables.js';
import * as m006 from './006_applications_tables.js';
import * as m007 from './007_financial_tables.js';
import * as m008 from './008_content_tables.js';
import * as m009 from './009_system_tables.js';
import * as m010 from './010_user_sessions_table.js';
import * as m011 from './011_catalogue_enhancements.js';
import * as m012 from './012_services_and_slots.js';
import * as m013 from './013_student_work_experience.js';
import * as m014 from './014_application_workflow.js';
import * as m015 from './015_razorpay_webhooks.js';

export const migrations = [
  m001,
  m002,
  m003,
  m004,
  m005,
  m006,
  m007,
  m008,
  m009,
  m010,
  m011,
  m012,
  m013,
  m014,
  m015
];

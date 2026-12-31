import { useQuery } from '@tanstack/react-query';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SeoHead } from '../../components/common/SeoHead';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { publicApi } from '../../services/publicApi';

const DEFAULT_CONTENT = {
  about: {
    title: 'About BloomIQ Global',
    subtitle:
      'Guiding students across India toward global higher education with transparency and care.',
    sections: [
      {
        heading: 'Our Mission',
        body: 'BloomIQ Global connects aspiring Indian students with verified international universities, structured counselling, and end-to-end application tracking.'
      },
      {
        heading: 'How We Work',
        body: 'Every recommendation is grounded in official university requirements, transparent fee structures, and dedicated counsellor support.'
      }
    ]
  },
  study_abroad: {
    title: 'Study Abroad Guide',
    subtitle: 'Understand intakes, eligibility, English proficiency tests, and visa timelines.',
    sections: [
      {
        heading: 'Planning Your Intake',
        body: 'Start shortlisting universities 8 to 12 months before your target intake so you have ample time for standardized tests, SOPs, LORs, and visa processing.'
      }
    ]
  },
  privacy_policy: {
    title: 'Privacy Policy',
    subtitle: 'How BloomIQ Global collects, stores, and protects student and visitor data.',
    sections: [
      {
        heading: 'Data Collection & Usage',
        body: 'We collect only the personal, academic, and contact information required to provide education counselling, university applications, and payment receipts.'
      }
    ]
  },
  terms_and_conditions: {
    title: 'Terms and Conditions',
    subtitle: 'Terms governing use of the BloomIQ Global platform and consultancy services.',
    sections: [
      {
        heading: 'Platform Usage',
        body: 'Admissions decisions and visa approvals rest solely with the respective universities and government authorities. BloomIQ Global provides guidance and application support.'
      }
    ]
  },
  refund_policy: {
    title: 'Refund Policy',
    subtitle: 'Clear guidelines on service package and paid consultation refunds.',
    sections: [
      {
        heading: 'Eligibility',
        body: 'Refund requests are reviewed against the milestone deliverables of your selected service package and processed back to the original payment method.'
      }
    ]
  },
  cancellation_policy: {
    title: 'Cancellation Policy',
    subtitle: 'Rescheduling and cancelling booked consultations or service orders.',
    sections: [
      {
        heading: 'Consultation Rescheduling',
        body: 'Booked consultations may be rescheduled or cancelled prior to the scheduled session window through your portal or by contacting our support desk.'
      }
    ]
  },
  service_delivery_policy: {
    title: 'Service Delivery Policy',
    subtitle: 'How BloomIQ Global delivers online, phone, and package consultancy services.',
    sections: [
      {
        heading: 'Delivery Timelines & Milestones',
        body: 'Booked consultations are delivered at the scheduled date and time slot via video, phone, or configured in-person mode. Package milestones are tracked transparently in your Student Portal.'
      }
    ]
  },
  cookie_policy: {
    title: 'Cookie Policy',
    subtitle: 'Information about cookies used on the BloomIQ Global platform.',
    sections: [
      {
        heading: 'Essential Authentication & Security Cookies',
        body: 'We use HttpOnly JWT cookies and double-submit CSRF cookies strictly for secure session management and protection against unauthorized requests.'
      }
    ]
  },
  data_handling_policy: {
    title: 'Data Handling & Retention Policy',
    subtitle:
      'Protection of passport, academic, and personal records in accordance with applicable Indian data protection standards.',
    sections: [
      {
        heading: 'Private Storage & Access Control',
        body: 'Passport copies, transcripts, and test reports are stored in private authenticated cloud storage with short-lived signed access URLs, accessible only to the student and authorized assigned staff.'
      },
      {
        heading: 'Retention & Correction Rights',
        body: 'Students may request correction, export, or deletion of their personal records from their Student Portal or by contacting our compliance desk.'
      }
    ]
  }
};

export function CmsContentPage({ pageKey, breadcrumbLabel }) {
  const { data: cmsContent, isLoading } = useQuery({
    queryKey: ['public-page', pageKey],
    queryFn: () => publicApi.getPageContent(pageKey)
  });

  const content = cmsContent ||
    DEFAULT_CONTENT[pageKey] || { title: breadcrumbLabel, sections: [] };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <SeoHead
        title={`${content.title} — BloomIQ Global`}
        description={content.subtitle || `${content.title} for BloomIQ Global`}
      />
      <Breadcrumbs
        items={[{ label: 'Home', to: '/' }, { label: breadcrumbLabel || content.title }]}
      />
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-navy">{content.title}</h1>
        {content.subtitle && <p className="text-base text-navy-muted">{content.subtitle}</p>}
      </div>

      {isLoading ? (
        <Card tone="white" className="space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </Card>
      ) : (
        <div className="space-y-4">
          {content.sections?.map((sec) => (
            <Card key={sec.heading} tone="white" className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy">{sec.heading}</h2>
              <p className="text-sm leading-relaxed text-navy-muted whitespace-pre-line">
                {sec.body}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

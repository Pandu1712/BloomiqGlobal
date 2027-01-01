import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField, Input, Select, Textarea } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCatalogueApi } from '../../services/adminCatalogueApi';
import { useAppStore } from '../../store/useAppStore';

export function AdminCataloguePage({ defaultTab = 'countries' }) {
  const [tab, setTab] = useState(defaultTab);
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const { data: countries = [], error: countriesError } = useQuery({
    queryKey: ['admin-catalogue-countries'],
    queryFn: adminCatalogueApi.listCountries,
    retry: false
  });

  const { data: universities = [] } = useQuery({
    queryKey: ['admin-catalogue-universities'],
    queryFn: adminCatalogueApi.listUniversities,
    retry: false
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['admin-catalogue-courses'],
    queryFn: adminCatalogueApi.listCourses,
    retry: false
  });

  const countryForm = useForm({
    defaultValues: { is_active: true, is_featured: true }
  });
  const universityForm = useForm({
    defaultValues: { is_active: true, is_featured: true }
  });
  const courseForm = useForm({
    defaultValues: { is_active: true, duration_months: 12 }
  });

  const createCountryMutation = useMutation({
    mutationFn: adminCatalogueApi.createCountry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-catalogue-countries'] });
      addToast({ title: 'Country added', type: 'success' });
      countryForm.reset();
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const createUniversityMutation = useMutation({
    mutationFn: adminCatalogueApi.createUniversity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-catalogue-universities'] });
      addToast({ title: 'University added', type: 'success' });
      universityForm.reset();
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const createCourseMutation = useMutation({
    mutationFn: adminCatalogueApi.createCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-catalogue-courses'] });
      addToast({ title: 'Course added', type: 'success' });
      courseForm.reset();
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const publishMutation = useMutation({
    mutationFn: ({ type, id, isActive }) => {
      if (type === 'countries') return adminCatalogueApi.publishCountry(id, isActive);
      if (type === 'universities') return adminCatalogueApi.publishUniversity(id, isActive);
      return adminCatalogueApi.publishCourse(id, isActive);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [`admin-catalogue-${vars.type}`] });
      addToast({ title: 'Publish status updated', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  if (countriesError) {
    return (
      <div className="space-y-4">
        <Breadcrumbs
          items={[{ label: 'Admin', to: '/admin' }, { label: 'Study Abroad Catalogue' }]}
        />
        <ErrorState title="Admin authentication required" message={countriesError.message} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[{ label: 'Admin', to: '/admin' }, { label: 'Study Abroad Catalogue' }]}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Catalogue Management</h1>
          <p className="text-sm text-navy-muted">
            Add verified countries, universities, courses, tuition, and source verification dates.
          </p>
        </div>
        <div className="flex gap-2">
          {['countries', 'universities', 'courses'].map((t) => (
            <Button
              key={t}
              size="sm"
              variant={tab === t ? 'primary' : 'outline'}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {tab === 'countries' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card tone="lavender" className="lg:col-span-5">
            <h2 className="font-display text-base font-bold text-navy mb-4">Add Country</h2>
            <form
              onSubmit={countryForm.handleSubmit((v) =>
                createCountryMutation.mutate({
                  ...v,
                  slug: String(v.slug || '').trim().toLowerCase().replace(/\s+/g, '-'),
                  iso_code: String(v.iso_code || '').trim().toUpperCase(),
                  currency_code: String(v.currency_code || '').trim().toUpperCase(),
                  is_active: Boolean(v.is_active),
                  is_featured: Boolean(v.is_featured)
                })
              )}
              className="space-y-3"
            >
              <FormField label="Country Name" required>
                <Input placeholder="United States of America" {...countryForm.register('name', { required: true })} />
              </FormField>
              <div className="grid grid-cols-3 gap-2">
                <FormField label="Slug" required>
                  <Input
                    placeholder="united-states"
                    {...countryForm.register('slug', { required: true })}
                  />
                </FormField>
                <FormField label="ISO (2)" required>
                  <Input
                    placeholder="US"
                    maxLength={2}
                    {...countryForm.register('iso_code', { required: true })}
                  />
                </FormField>
                <FormField label="Currency (3)" required>
                  <Input
                    placeholder="USD"
                    maxLength={3}
                    {...countryForm.register('currency_code', { required: true })}
                  />
                </FormField>
              </div>
              <FormField label="Information Source">
                <Input
                  placeholder="Official gov.uk / university portal"
                  {...countryForm.register('information_source')}
                />
              </FormField>
              <FormField label="Summary">
                <Textarea rows={2} {...countryForm.register('summary')} />
              </FormField>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-navy/20 text-purple-accent"
                    {...countryForm.register('is_active')}
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-navy/20 text-purple-accent"
                    {...countryForm.register('is_featured')}
                  />
                  <span>Featured on Home</span>
                </label>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createCountryMutation.isPending}
              >
                Save Country
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            {countries.length === 0 ? (
              <EmptyState
                title="No countries yet"
                description="Add your first verified study destination."
              />
            ) : (
              countries.map((c) => (
                <Card key={c.id} tone="white" className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-navy">
                      {c.name} ({c.iso_code})
                    </p>
                    <p className="text-xs text-navy-muted">
                      {c.information_source || 'No source recorded'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.is_featured && <Badge tone="lavender">Featured</Badge>}
                    <Badge tone={c.is_active ? 'mint' : 'peach'}>
                      {c.is_active ? 'Published' : 'Draft'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        publishMutation.mutate({
                          type: 'countries',
                          id: c.id,
                          isActive: !c.is_active
                        })
                      }
                    >
                      {c.is_active ? 'Unpublish' : 'Publish'}
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'universities' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card tone="lavender" className="lg:col-span-5">
            <h2 className="font-display text-base font-bold text-navy mb-4">Add University</h2>
            <form
              onSubmit={universityForm.handleSubmit((v) =>
                createUniversityMutation.mutate({
                  ...v,
                  slug: String(v.slug || '').trim().toLowerCase().replace(/\s+/g, '-'),
                  is_active: Boolean(v.is_active),
                  is_featured: Boolean(v.is_featured)
                })
              )}
              className="space-y-3"
            >
              <FormField label="Country" required>
                <Select {...universityForm.register('country_id', { required: true })}>
                  <option value="">Select country</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="University Name" required>
                <Input {...universityForm.register('name', { required: true })} />
              </FormField>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Slug" required>
                  <Input
                    placeholder="university-of-leeds"
                    {...universityForm.register('slug', { required: true })}
                  />
                </FormField>
                <FormField label="City">
                  <Input {...universityForm.register('city')} />
                </FormField>
              </div>
              <FormField label="Information Source">
                <Input
                  placeholder="Official university website"
                  {...universityForm.register('information_source')}
                />
              </FormField>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-navy/20 text-purple-accent"
                    {...universityForm.register('is_active')}
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-navy/20 text-purple-accent"
                    {...universityForm.register('is_featured')}
                  />
                  <span>Featured on Home</span>
                </label>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createUniversityMutation.isPending}
              >
                Save University
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            {universities.length === 0 ? (
              <EmptyState
                title="No universities yet"
                description="Add verified universities linked to a country."
              />
            ) : (
              universities.map((u) => (
                <Card key={u.id} tone="white" className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-navy">{u.name}</p>
                    <p className="text-xs text-navy-muted">{u.country_name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={u.is_active ? 'mint' : 'peach'}>
                      {u.is_active ? 'Published' : 'Draft'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        publishMutation.mutate({
                          type: 'universities',
                          id: u.id,
                          isActive: !u.is_active
                        })
                      }
                    >
                      {u.is_active ? 'Unpublish' : 'Publish'}
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card tone="lavender" className="lg:col-span-5">
            <h2 className="font-display text-base font-bold text-navy mb-4">Add Course</h2>
            <form
              onSubmit={courseForm.handleSubmit((v) =>
                createCourseMutation.mutate({
                  ...v,
                  slug: String(v.slug || '').trim().toLowerCase().replace(/\s+/g, '-'),
                  tuition_fee_currency: String(v.tuition_fee_currency || '').trim().toUpperCase(),
                  is_active: Boolean(v.is_active)
                })
              )}
              className="space-y-3"
            >
              <FormField label="University" required>
                <Select {...courseForm.register('university_id', { required: true })}>
                  <option value="">Select university</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Course Title" required>
                <Input {...courseForm.register('title', { required: true })} />
              </FormField>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Slug" required>
                  <Input
                    placeholder="msc-data-science"
                    {...courseForm.register('slug', { required: true })}
                  />
                </FormField>
                <FormField label="Degree Level" required>
                  <Select {...courseForm.register('degree_level', { required: true })}>
                    <option value="masters">Masters</option>
                    <option value="bachelors">Bachelors</option>
                    <option value="mba">MBA</option>
                    <option value="phd">PhD</option>
                  </Select>
                </FormField>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <FormField label="Discipline" required>
                  <Input
                    placeholder="Computer Science"
                    {...courseForm.register('discipline', { required: true })}
                  />
                </FormField>
                <FormField label="Months" required>
                  <Input
                    type="number"
                    defaultValue={12}
                    {...courseForm.register('duration_months', { required: true })}
                  />
                </FormField>
                <FormField label="Tuition" required>
                  <Input
                    type="number"
                    step="0.01"
                    {...courseForm.register('tuition_fee_amount', { required: true })}
                  />
                </FormField>
              </div>
              <FormField label="Currency (3)" required>
                <Input
                  placeholder="USD"
                  maxLength={3}
                  {...courseForm.register('tuition_fee_currency', { required: true })}
                />
              </FormField>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer pt-1">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-navy/20 text-purple-accent"
                  {...courseForm.register('is_active')}
                />
                <span>Published</span>
              </label>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createCourseMutation.isPending}
              >
                Save Course
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            {courses.length === 0 ? (
              <EmptyState
                title="No courses yet"
                description="Add verified courses linked to a university."
              />
            ) : (
              courses.map((co) => (
                <Card key={co.id} tone="white" className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-navy">{co.title}</p>
                    <p className="text-xs text-navy-muted">
                      {co.university_name} · {co.tuition_fee_currency} {co.tuition_fee_amount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={co.is_active ? 'mint' : 'peach'}>
                      {co.is_active ? 'Published' : 'Draft'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        publishMutation.mutate({
                          type: 'courses',
                          id: co.id,
                          isActive: !co.is_active
                        })
                      }
                    >
                      {co.is_active ? 'Unpublish' : 'Publish'}
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

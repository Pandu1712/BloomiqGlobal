import { Clock, GraduationCap } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export function CourseCard({ course, onSelect }) {
  if (!course) return null;

  return (
    <Card tone="lavender" className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="blue">{course.degree_level}</Badge>
          {course.duration_months && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-navy-muted">
              <Clock className="h-3.5 w-3.5" />
              {course.duration_months} months
            </span>
          )}
        </div>

        <div>
          <h3 className="font-display text-base font-bold text-navy">{course.title}</h3>
          {course.university_name && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-navy-muted">
              <GraduationCap className="h-3.5 w-3.5 text-purple-accent" />
              {course.university_name}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-lavender-border pt-3">
        <span className="text-sm font-bold text-navy">
          {course.tuition_fee_currency} {course.tuition_fee_amount}
        </span>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(course)}
            className="text-xs font-semibold text-purple-accent hover:text-purple-accent-hover cursor-pointer"
          >
            Course Details &rarr;
          </button>
        )}
      </div>
    </Card>
  );
}

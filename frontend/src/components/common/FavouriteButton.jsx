import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { Button } from '../ui/Button';
import { favouritesApi } from '../../services/publicApi';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';

export function FavouriteButton({ entityType, entityId }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const { data: favourites = [] } = useQuery({
    queryKey: ['student-favourites'],
    queryFn: favouritesApi.list,
    enabled: isAuthenticated
  });

  const isSaved = favourites.some(
    (f) => f.entity_type === entityType && Number(f.entity_id) === Number(entityId)
  );

  const toggleMutation = useMutation({
    mutationFn: () =>
      isSaved
        ? favouritesApi.remove(entityType, entityId)
        : favouritesApi.add(entityType, entityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-favourites'] });
      addToast({
        title: isSaved ? 'Removed' : 'Saved',
        message: isSaved ? 'Removed from favourites.' : 'Saved to your favourites.',
        type: 'success'
      });
    },
    onError: (err) => {
      addToast({ title: 'Could not update favourites', message: err.message, type: 'error' });
    }
  });

  const handleClick = () => {
    if (!isAuthenticated) {
      addToast({
        title: 'Sign in required',
        message: 'Log in to your student account to save favourites.',
        type: 'info'
      });
      return;
    }
    toggleMutation.mutate();
  };

  return (
    <Button
      type="button"
      variant={isSaved ? 'secondary' : 'outline'}
      size="sm"
      onClick={handleClick}
      disabled={toggleMutation.isPending}
    >
      <Heart className={`h-4 w-4 ${isSaved ? 'fill-purple-accent text-purple-accent' : ''}`} />
      {isSaved ? 'Saved' : 'Save Favourite'}
    </Button>
  );
}

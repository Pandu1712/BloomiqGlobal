import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnnouncementBar } from '../components/layout/AnnouncementBar';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ToastContainer } from '../components/ui/ToastContainer';
import { CookieConsentBanner } from '../components/common/CookieConsentBanner';
import { publicApi } from '../services/publicApi';

export function PublicLayout() {
  const { data: homeData } = useQuery({
    queryKey: ['public-home'],
    queryFn: publicApi.getHomeData,
    staleTime: 60 * 1000
  });

  const announcementBanner = homeData?.banners?.find((b) => b.placement === 'announcement');

  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <AnnouncementBar banner={announcementBanner} />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CookieConsentBanner />
      <ToastContainer />
    </div>
  );
}

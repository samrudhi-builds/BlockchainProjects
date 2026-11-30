import { lazy } from 'react';
import MainLayout from 'layout/MainLayout';
import Loadable from 'ui-component/Loadable';

const DashboardDefault = Loadable(lazy(() => import('views/dashboard')));
const Home = Loadable(lazy(() => import('views/home')));
const CreateCampaign = Loadable(lazy(() => import('views/create-campaigns')));
const CampaignDetails = Loadable(lazy(() => import('views/campaign-details')));

export default {
  path: '/',
  element: <MainLayout />,
  children: [
    { index: true, element: <Home /> },
    { path: 'dashboard/default', element: <DashboardDefault /> },
    { path: 'home', element: <Home /> },
    { path: 'create-campaigns', element: <CreateCampaign /> },
    { path: 'campaign-details/:id', element: <CampaignDetails /> }
  ]
};

import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import InventoryPage from '../pages/Inventory/InventoryPage';
import InventoryDetail from '../pages/Inventory/InventoryDetail';
import SuppliersPage from '../pages/Suppliers/SuppliersPage';
import SupplierDetail from '../pages/Suppliers/SupplierDetail';
import ChangeManagementPage from '../pages/ChangeManagement/ChangeManagementPage';
import ChangeDetail from '../pages/ChangeManagement/ChangeDetail';
import CommitteePage from '../pages/Committee/CommitteePage';
import CommitteeMeetingView from '../pages/Committee/CommitteeMeetingView';
import ServicesPage from '../pages/Services/ServicesPage';
import IncidentsPage from '../pages/Incidents/IncidentsPage';
import IncidentReportForm from '../pages/Incidents/IncidentReportForm';
import IncidentDetail from '../pages/Incidents/IncidentDetail';
import RequestsPage from '../pages/Requests/RequestsPage';
import RequestCatalog from '../pages/Requests/RequestCatalog';
import RequestForm from '../pages/Requests/RequestForm';
import RequestDetail from '../pages/Requests/RequestDetail';
import CategoryManagementPage from '../pages/Requests/CategoryManagementPage';
import ProjectsPage from '../pages/Projects/ProjectsPage';
import ProjectDetail from '../pages/Projects/ProjectDetail';
import SDLCPage from '../pages/SDLC/SDLCPage';
import SDLCItemDetail from '../pages/SDLC/SDLCItemDetail';
import FindingsPage from '../pages/Findings/FindingsPage';
import FindingDetail from '../pages/Findings/FindingDetail';
import ReleasesPage from '../pages/Releases/ReleasesPage';
import ReleaseDetail from '../pages/Releases/ReleaseDetail';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'envanter', element: <InventoryPage /> },
      { path: 'envanter/:id', element: <InventoryDetail /> },
      { path: 'tedarikciler', element: <SuppliersPage /> },
      { path: 'tedarikciler/:id', element: <SupplierDetail /> },
      { path: 'hizmetler', element: <ServicesPage /> },
      { path: 'degisiklik-yonetimi', element: <ChangeManagementPage /> },
      { path: 'degisiklik-yonetimi/:id', element: <ChangeDetail /> },
      { path: 'komite', element: <CommitteePage /> },
      { path: 'komite/:meetingId', element: <CommitteeMeetingView /> },
      // Olaylar & Problemler
      { path: 'olaylar', element: <IncidentsPage /> },
      { path: 'olaylar/bildir', element: <IncidentReportForm /> },
      { path: 'olaylar/:id', element: <IncidentDetail /> },
      // Talepler
      { path: 'talepler', element: <RequestsPage /> },
      { path: 'talepler/katalog', element: <RequestCatalog /> },
      { path: 'talepler/yeni', element: <RequestForm /> },
      { path: 'talepler/:id', element: <RequestDetail /> },
      { path: 'talepler/kategoriler', element: <CategoryManagementPage /> },
      // Projeler
      { path: 'projeler', element: <ProjectsPage /> },
      { path: 'projeler/:id', element: <ProjectDetail /> },
      // SDLC
      { path: 'sdlc', element: <SDLCPage /> },
      { path: 'sdlc/:id', element: <SDLCItemDetail /> },
      // Bulgular
      { path: 'bulgular', element: <FindingsPage /> },
      { path: 'bulgular/:id', element: <FindingDetail /> },
      // Sürüm Yönetimi
      { path: 'surum-yonetimi', element: <ReleasesPage /> },
      { path: 'surum-yonetimi/:id', element: <ReleaseDetail /> },
    ],
  },
]);

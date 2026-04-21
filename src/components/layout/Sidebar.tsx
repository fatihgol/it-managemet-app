import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import BusinessIcon from '@mui/icons-material/Business';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import GroupsIcon from '@mui/icons-material/Groups';
import BuildIcon from '@mui/icons-material/Build';
import BugReportIcon from '@mui/icons-material/BugReport';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CodeIcon from '@mui/icons-material/Code';
import FindInPageIcon from '@mui/icons-material/FindInPage';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { useNavigate, useLocation } from 'react-router-dom';

const DRAWER_WIDTH = 240;

const navItems = [
  { label: 'Ana Sayfa', path: '/', icon: <DashboardIcon /> },
  { label: 'Envanter', path: '/envanter', icon: <InventoryIcon /> },
  { label: 'Tedarikçiler', path: '/tedarikciler', icon: <BusinessIcon /> },
  { label: 'Hizmet Yönetimi', path: '/hizmetler', icon: <BuildIcon /> },
  { label: 'Değişiklik Yönetimi', path: '/degisiklik-yonetimi', icon: <ChangeCircleIcon /> },
  { label: 'Komite', path: '/komite', icon: <GroupsIcon /> },
  { label: 'Olaylar & Problemler', path: '/olaylar', icon: <BugReportIcon /> },
  { label: 'Talepler', path: '/talepler', icon: <SupportAgentIcon /> },
  { label: 'Proje Yönetimi', path: '/projeler', icon: <AccountTreeIcon /> },
  { label: 'SDLC', path: '/sdlc', icon: <CodeIcon /> },
  { label: 'Sürüm Yönetimi', path: '/surum-yonetimi', icon: <RocketLaunchIcon /> },
  { label: 'Bulgular', path: '/bulgular', icon: <FindInPageIcon /> },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const DrawerContent = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <Toolbar sx={{ px: 2, py: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, lineHeight: 1.2 }}>
            IT Yönetim
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.7rem' }}>
            ITSM & SDLC Platformu
          </Typography>
        </Box>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)' }} />
      <List sx={{ px: 1, py: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            onClick={() => navigate(item.path)}
            selected={isActive(item.path)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: 'rgba(255,255,255,0.8)',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.12)',
                color: '#fff',
              },
              '&.Mui-selected': {
                backgroundColor: 'rgba(255,255,255,0.18)',
                color: '#fff',
                borderLeft: '3px solid #E87722',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.22)' },
              },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive(item.path) ? 700 : 400 }}
            />
          </ListItemButton>
        ))}
      </List>
    </>
  );
};

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  return (
    <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
        }}
      >
        <DrawerContent />
      </Drawer>
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
        }}
        open
      >
        <DrawerContent />
      </Drawer>
    </Box>
  );
}

export { DRAWER_WIDTH };

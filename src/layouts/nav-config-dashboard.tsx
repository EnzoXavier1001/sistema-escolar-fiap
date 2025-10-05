import {
  SchoolOutlined,
  MenuBookOutlined,
  DashboardOutlined,
  AssignmentOutlined,
  NotificationsOutlined,
} from '@mui/icons-material';

export type NavItem = {
  title: string;
  path: string;
  icon: React.ReactNode;
  info?: React.ReactNode;
};

export const navData: NavItem[] = [
  {
    title: 'Dashboard',
    path: '/',
    icon: <DashboardOutlined />,
  },
  {
    title: 'Estudantes',
    path: '/students',
    icon: <SchoolOutlined />,
  },
  {
    title: 'Cursos',
    path: '/courses',
    icon: <MenuBookOutlined />,
  },
  {
    title: 'Matrículas',
    path: '/enrollments',
    icon: <AssignmentOutlined />,
  },
  {
    title: 'Lista de envios',
    path: '/pushes',
    icon: <NotificationsOutlined />,
  },
];
